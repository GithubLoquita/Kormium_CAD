import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import type { CadDocument, ImportedMeshData, ProjectSummary } from './types';
import { getActiveKernel } from './kernelAdapter';
import { getMaterialById } from './materials';

const STORAGE_PREFIX = 'kronium_cad_doc_v1_';
const INDEX_KEY = 'kronium_cad_index_v1';
const ACTIVE_KEY = 'kronium_cad_active_v1';

export function serializeKcad(doc: CadDocument): string {
  const payload: CadDocument = {
    ...doc,
    schemaVersion: '0.1.0',
    updatedAt: new Date().toISOString(),
  };
  return JSON.stringify(payload, null, 2);
}

export function parseKcad(raw: string): CadDocument {
  const data = JSON.parse(raw) as Partial<CadDocument>;
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid .kcad file: root JSON must be an object.');
  }
  if (!data.name || !Array.isArray(data.features) || !Array.isArray(data.bodies)) {
    throw new Error('Invalid .kcad file: missing required name, bodies, or features arrays.');
  }
  return {
    schemaVersion: '0.1.0',
    id: data.id ?? `proj_${Date.now().toString(36)}`,
    name: String(data.name),
    description: String(data.description ?? ''),
    units: data.units ?? 'mm',
    bodies: data.bodies,
    features: data.features,
    camera: data.camera ?? {
      projection: 'perspective',
      position: [150, 115, 160],
      target: [0, 25, 0],
      orthoZoom: 2,
    },
    createdAt: data.createdAt ?? new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    author: data.author ?? 'Mechanical Engineer',
    revision: data.revision ?? 'A',
    thumbnailDataUrl: data.thumbnailDataUrl,
  };
}

export function listSavedProjects(): ProjectSummary[] {
  try {
    const raw = localStorage.getItem(INDEX_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as ProjectSummary[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveProjectToLocal(doc: CadDocument): ProjectSummary[] {
  const updatedDoc: CadDocument = {
    ...doc,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_PREFIX + updatedDoc.id, JSON.stringify(updatedDoc));
  localStorage.setItem(ACTIVE_KEY, updatedDoc.id);

  const summary: ProjectSummary = {
    id: updatedDoc.id,
    name: updatedDoc.name,
    description: updatedDoc.description,
    featureCount: updatedDoc.features.length,
    updatedAt: updatedDoc.updatedAt,
    createdAt: updatedDoc.createdAt,
    revision: updatedDoc.revision,
    thumbnailDataUrl: updatedDoc.thumbnailDataUrl,
  };

  const existing = listSavedProjects().filter((p) => p.id !== updatedDoc.id);
  const next = [summary, ...existing];
  localStorage.setItem(INDEX_KEY, JSON.stringify(next));
  return next;
}

export function loadProjectFromLocal(projectId: string): CadDocument | null {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + projectId);
    if (!raw) return null;
    localStorage.setItem(ACTIVE_KEY, projectId);
    return parseKcad(raw);
  } catch {
    return null;
  }
}

export function getLastActiveProjectId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function deleteProjectFromLocal(projectId: string): ProjectSummary[] {
  try {
    localStorage.removeItem(STORAGE_PREFIX + projectId);
    const next = listSavedProjects().filter((p) => p.id !== projectId);
    localStorage.setItem(INDEX_KEY, JSON.stringify(next));
    if (localStorage.getItem(ACTIVE_KEY) === projectId) {
      localStorage.removeItem(ACTIVE_KEY);
    }
    return next;
  } catch {
    return listSavedProjects();
  }
}

export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '') || 'kronium-part';
}

function buildExportGroup(doc: CadDocument): THREE.Group {
  const kernel = getActiveKernel();
  const group = new THREE.Group();
  group.name = doc.name;

  for (const feature of doc.features) {
    if (!feature.visible || feature.suppressed) continue;
    const body = doc.bodies.find((b) => b.id === feature.parentBodyId);
    if (body && !body.visible) continue;

    const result = kernel.buildFeatureGeometry(feature);
    const matSpec = getMaterialById(feature.materialId);
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(feature.color || matSpec.color),
      metalness: matSpec.metalness,
      roughness: matSpec.roughness,
    });
    const mesh = new THREE.Mesh(result.geometry, material);
    mesh.name = feature.name;
    mesh.position.set(feature.position[0], feature.position[1], feature.position[2]);
    mesh.rotation.set(
      THREE.MathUtils.degToRad(feature.rotation[0]),
      THREE.MathUtils.degToRad(feature.rotation[1]),
      THREE.MathUtils.degToRad(feature.rotation[2]),
    );
    mesh.updateMatrixWorld(true);
    group.add(mesh);
  }
  return group;
}

function disposeGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.geometry.dispose();
      if (Array.isArray(mesh.material)) mesh.material.forEach((m) => m.dispose());
      else mesh.material.dispose();
    }
  });
}

export function exportDocumentStl(doc: CadDocument, binary = true): void {
  const group = buildExportGroup(doc);
  try {
    const exporter = new STLExporter();
    const out = exporter.parse(group, { binary });
    const blob =
      out instanceof DataView
        ? new Blob([out.buffer as ArrayBuffer], { type: 'application/octet-stream' })
        : new Blob([out], { type: 'text/plain;charset=utf-8' });
    triggerDownload(blob, `${sanitizeFilename(doc.name)}.stl`);
  } finally {
    disposeGroup(group);
  }
}

export function exportDocumentObj(doc: CadDocument): void {
  const group = buildExportGroup(doc);
  try {
    const exporter = new OBJExporter();
    const text = exporter.parse(group);
    triggerDownload(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${sanitizeFilename(doc.name)}.obj`);
  } finally {
    disposeGroup(group);
  }
}

export function exportDocumentGltf(doc: CadDocument): Promise<void> {
  const group = buildExportGroup(doc);
  return new Promise((resolve, reject) => {
    const exporter = new GLTFExporter();
    exporter.parse(
      group,
      (gltf) => {
        try {
          const json = JSON.stringify(gltf, null, 2);
          triggerDownload(new Blob([json], { type: 'model/gltf+json' }), `${sanitizeFilename(doc.name)}.gltf`);
          resolve();
        } finally {
          disposeGroup(group);
        }
      },
      (err) => {
        disposeGroup(group);
        reject(err instanceof Error ? err : new Error('GLTF export failed.'));
      },
      { binary: false },
    );
  });
}

export async function parseImportedMeshFile(file: File): Promise<ImportedMeshData> {
  const ext = file.name.split('.').pop()?.toLowerCase();
  if (ext === 'stl') {
    const buf = await file.arrayBuffer();
    const loader = new STLLoader();
    const geom = loader.parse(buf);
    geom.computeVertexNormals();
    geom.center();
    const pos = geom.getAttribute('position');
    const norm = geom.getAttribute('normal');
    const data: ImportedMeshData = {
      format: 'stl',
      sourceFileName: file.name,
      positions: Array.from(pos.array as Float32Array),
      normals: norm ? Array.from(norm.array as Float32Array) : undefined,
    };
    geom.dispose();
    return data;
  }

  if (ext === 'obj') {
    const text = await file.text();
    const loader = new OBJLoader();
    const group = loader.parse(text);
    const allPos: number[] = [];
    const allNorm: number[] = [];
    group.updateMatrixWorld(true);
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const g = mesh.geometry.clone();
        g.applyMatrix4(mesh.matrixWorld);
        const nonIdx = g.index ? g.toNonIndexed() : g;
        nonIdx.computeVertexNormals();
        const p = nonIdx.getAttribute('position');
        const n = nonIdx.getAttribute('normal');
        if (p) {
          for (let i = 0; i < p.array.length; i++) allPos.push(p.array[i]);
        }
        if (n) {
          for (let i = 0; i < n.array.length; i++) allNorm.push(n.array[i]);
        }
        if (nonIdx !== g) nonIdx.dispose();
        g.dispose();
      }
    });
    if (allPos.length < 9) {
      throw new Error('OBJ file contains no renderable triangle geometry.');
    }
    return {
      format: 'obj',
      sourceFileName: file.name,
      positions: allPos,
      normals: allNorm.length === allPos.length ? allNorm : undefined,
    };
  }

  throw new Error(`Unsupported mesh extension ".${ext ?? ''}". Supported in v0.1: .kcad, .stl, .obj`);
}
