import * as THREE from 'three';
import { getMaterialById } from './materials';
import type {
  BoxParams,
  CadFeature,
  CadKernelAdapter,
  CadSketchData,
  ConeParams,
  CylinderParams,
  GeometryStats,
  ImportedMeshData,
  KernelCapabilities,
  KernelGeometryResult,
  SketchEntity2D,
  SphereParams,
  TorusParams,
  ValidationIssue,
  WedgeParams,
} from './types';

function createRoundedBoxShape(width: number, depth: number, bevel: number): THREE.Shape {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(Math.max(bevel, 0), hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();

  if (r <= 0.001) {
    shape.moveTo(-hw, -hd);
    shape.lineTo(hw, -hd);
    shape.lineTo(hw, hd);
    shape.lineTo(-hw, hd);
    shape.closePath();
    return shape;
  }

  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function buildSketchPath(entity: SketchEntity2D): THREE.Path | THREE.Shape {
  const target = entity.isHole ? new THREE.Path() : new THREE.Shape();
  const { cx, cy } = entity;

  if (entity.kind === 'rectangle') {
    const hw = Math.max(entity.width ?? 20, 0.5) / 2;
    const hh = Math.max(entity.height ?? 20, 0.5) / 2;
    target.moveTo(cx - hw, cy - hh);
    target.lineTo(cx + hw, cy - hh);
    target.lineTo(cx + hw, cy + hh);
    target.lineTo(cx - hw, cy + hh);
    target.closePath();
  } else if (entity.kind === 'circle') {
    const r = Math.max(entity.radius ?? 10, 0.5);
    target.absarc(cx, cy, r, 0, Math.PI * 2, entity.isHole ? true : false);
  } else if (entity.kind === 'polygon') {
    if (entity.points && entity.points.length >= 3) {
      target.moveTo(entity.points[0][0], entity.points[0][1]);
      for (let i = 1; i < entity.points.length; i++) {
        target.lineTo(entity.points[i][0], entity.points[i][1]);
      }
      target.closePath();
    } else {
      const sides = Math.max(3, Math.round(entity.sides ?? 6));
      const r = Math.max(entity.radius ?? 15, 0.5);
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2;
        const px = cx + Math.cos(angle) * r;
        const py = cy + Math.sin(angle) * r;
        if (i === 0) target.moveTo(px, py);
        else target.lineTo(px, py);
      }
      target.closePath();
    }
  }
  return target;
}

const _v0 = new THREE.Vector3();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _cross = new THREE.Vector3();
const _edge1 = new THREE.Vector3();
const _edge2 = new THREE.Vector3();

/**
 * PreviewThreeKernelAdapter
 *
 * Temporary mesh-based geometry kernel used in KRONIUM CAD v0.1 while
 * Open CASCADE Technology (OCCT) WebAssembly / backend service is integrated.
 * All operations are clearly identified as non-B-Rep preview geometry.
 */
export class PreviewThreeKernelAdapter implements CadKernelAdapter {
  getCapabilities(): KernelCapabilities {
    return {
      engineId: 'preview-three-demo',
      displayName: 'Demo Geometry Kernel (Three.js Preview)',
      version: '0.1.0-preview',
      isExactBrep: false,
      supportsStepExchange: false,
      supportsIgesExchange: false,
      supportsStlExchange: true,
      supportsObjExchange: true,
      supportsGltfExchange: true,
      supportsExactBooleans: false,
      supportsFilletChamfer: false,
      statusLabel: 'Preview Mesh Kernel — OCCT WASM not linked',
      disclaimer:
        'Temporary demonstration geometry powered by Three.js BufferGeometry. Mesh approximations are used for volume, mass, and STL/OBJ/GLTF export. Exact B-Rep solids and STEP/IGES require the planned OCCT WebAssembly or FastAPI CAD service.',
    };
  }

  validateFeatureParams(feature: CadFeature): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const base = { featureId: feature.id, featureName: feature.name };

    if (feature.type === 'box') {
      const p = feature.params as BoxParams;
      if (p.width <= 0 || p.height <= 0 || p.depth <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-dim`,
          severity: 'error',
          message: 'Box width, height, and depth must be greater than 0 mm.',
        });
      }
      if ((p.bevel ?? 0) > Math.min(p.width, p.depth) * 0.45) {
        issues.push({
          ...base,
          id: `${feature.id}-bevel`,
          severity: 'warning',
          message: 'Edge chamfer/radius exceeds safe limit and is clamped in preview geometry.',
        });
      }
    } else if (feature.type === 'cylinder') {
      const p = feature.params as CylinderParams;
      if (p.height <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-height`,
          severity: 'error',
          message: 'Cylinder height must be greater than 0 mm.',
        });
      }
      if (p.radiusTop < 0 || p.radiusBottom < 0 || (p.radiusTop === 0 && p.radiusBottom === 0)) {
        issues.push({
          ...base,
          id: `${feature.id}-radius`,
          severity: 'error',
          message: 'At least one cylinder radius must be greater than 0 mm.',
        });
      }
    } else if (feature.type === 'sphere') {
      const p = feature.params as SphereParams;
      if (p.radius <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-radius`,
          severity: 'error',
          message: 'Sphere radius must be greater than 0 mm.',
        });
      }
    } else if (feature.type === 'cone') {
      const p = feature.params as ConeParams;
      if (p.radius <= 0 || p.height <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-dim`,
          severity: 'error',
          message: 'Cone radius and height must be greater than 0 mm.',
        });
      }
    } else if (feature.type === 'torus') {
      const p = feature.params as TorusParams;
      if (p.majorRadius <= 0 || p.tubeRadius <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-dim`,
          severity: 'error',
          message: 'Torus major and tube radii must be greater than 0 mm.',
        });
      }
      if (p.tubeRadius >= p.majorRadius) {
        issues.push({
          ...base,
          id: `${feature.id}-self`,
          severity: 'warning',
          message: 'Tube radius equals or exceeds major radius (self-intersecting torus).',
        });
      }
    } else if (feature.type === 'wedge') {
      const p = feature.params as WedgeParams;
      if (p.width <= 0 || p.height <= 0 || p.depth <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-dim`,
          severity: 'error',
          message: 'Wedge width, height, and depth must be greater than 0 mm.',
        });
      }
    } else if (feature.type === 'extrude') {
      const p = feature.params as CadSketchData;
      const solids = p.entities.filter((e) => !e.isHole);
      if (solids.length === 0) {
        issues.push({
          ...base,
          id: `${feature.id}-sketch`,
          severity: 'error',
          message: 'Sketch extrusion requires at least one closed outer contour.',
        });
      }
      if (p.depth <= 0) {
        issues.push({
          ...base,
          id: `${feature.id}-depth`,
          severity: 'error',
          message: 'Extrusion depth must be greater than 0 mm.',
        });
      }
    } else if (feature.type === 'imported') {
      const p = feature.params as ImportedMeshData;
      if (!p.positions || p.positions.length < 9) {
        issues.push({
          ...base,
          id: `${feature.id}-mesh`,
          severity: 'error',
          message: 'Imported mesh contains fewer than 1 triangle.',
        });
      }
    }

    return issues;
  }

  buildFeatureGeometry(feature: CadFeature): KernelGeometryResult {
    const warnings: string[] = [];
    let geometry: THREE.BufferGeometry;

    switch (feature.type) {
      case 'box': {
        const p = feature.params as BoxParams;
        const w = Math.max(p.width, 0.5);
        const h = Math.max(p.height, 0.5);
        const d = Math.max(p.depth, 0.5);
        const bevel = Math.max(p.bevel ?? 0, 0);
        if (bevel > 0.05) {
          const bClamped = Math.min(bevel, Math.min(w, d) * 0.4, h * 0.4);
          const shape = createRoundedBoxShape(w, d, bClamped);
          geometry = new THREE.ExtrudeGeometry(shape, {
            depth: Math.max(h - bClamped * 0.6, 0.2),
            bevelEnabled: true,
            bevelThickness: Math.min(bClamped * 0.3, h * 0.2),
            bevelSize: Math.min(bClamped * 0.25, Math.min(w, d) * 0.1),
            bevelSegments: 2,
            curveSegments: 8,
          });
          geometry.rotateX(-Math.PI / 2);
          geometry.center();
        } else {
          geometry = new THREE.BoxGeometry(w, h, d);
        }
        break;
      }
      case 'cylinder': {
        const p = feature.params as CylinderParams;
        const rt = Math.max(p.radiusTop, 0);
        const rb = Math.max(p.radiusBottom, 0);
        const h = Math.max(p.height, 0.5);
        const seg = Math.max(8, Math.min(128, Math.round(p.segments || 48)));
        geometry = new THREE.CylinderGeometry(rt, rb, h, seg, 1);
        break;
      }
      case 'sphere': {
        const p = feature.params as SphereParams;
        const r = Math.max(p.radius, 0.5);
        const ws = Math.max(12, Math.min(96, Math.round(p.widthSegments || 48)));
        const hs = Math.max(8, Math.min(64, Math.round(p.heightSegments || 32)));
        geometry = new THREE.SphereGeometry(r, ws, hs);
        break;
      }
      case 'cone': {
        const p = feature.params as ConeParams;
        const r = Math.max(p.radius, 0.5);
        const h = Math.max(p.height, 0.5);
        const seg = Math.max(8, Math.min(128, Math.round(p.segments || 48)));
        geometry = new THREE.ConeGeometry(r, h, seg, 1);
        break;
      }
      case 'torus': {
        const p = feature.params as TorusParams;
        const major = Math.max(p.majorRadius, 1);
        const tube = Math.max(p.tubeRadius, 0.2);
        const rs = Math.max(8, Math.min(64, Math.round(p.radialSegments || 24)));
        const ts = Math.max(12, Math.min(128, Math.round(p.tubularSegments || 64)));
        geometry = new THREE.TorusGeometry(major, tube, rs, ts);
        geometry.rotateX(Math.PI / 2);
        break;
      }
      case 'wedge': {
        const p = feature.params as WedgeParams;
        const w = Math.max(p.width, 0.5);
        const h = Math.max(p.height, 0.5);
        const d = Math.max(p.depth, 0.5);
        const shape = new THREE.Shape();
        shape.moveTo(-w / 2, -h / 2);
        shape.lineTo(w / 2, -h / 2);
        shape.lineTo(-w / 2, h / 2);
        shape.closePath();
        geometry = new THREE.ExtrudeGeometry(shape, {
          depth: d,
          bevelEnabled: false,
        });
        geometry.translate(0, 0, -d / 2);
        break;
      }
      case 'extrude': {
        const p = feature.params as CadSketchData;
        const outerEntities = p.entities.filter((e) => !e.isHole);
        const holeEntities = p.entities.filter((e) => e.isHole);
        const depth = Math.max(p.depth, 0.5);

        if (outerEntities.length === 0) {
          warnings.push('No closed outer profile found; substituting placeholder prism.');
          geometry = new THREE.BoxGeometry(20, depth, 20);
        } else {
          const primary = buildSketchPath(outerEntities[0]) as THREE.Shape;
          for (const hole of holeEntities) {
            primary.holes.push(buildSketchPath(hole) as THREE.Path);
          }
          const shapes: THREE.Shape[] = [primary];
          for (let i = 1; i < outerEntities.length; i++) {
            shapes.push(buildSketchPath(outerEntities[i]) as THREE.Shape);
          }
          const bevelThickness = p.bevelEnabled ? Math.min(Math.max(p.bevelSize, 0.2), depth * 0.25) : 0;
          geometry = new THREE.ExtrudeGeometry(shapes, {
            depth,
            bevelEnabled: p.bevelEnabled && bevelThickness > 0.05,
            bevelThickness,
            bevelSize: bevelThickness,
            bevelSegments: 2,
            curveSegments: 32,
          });
          if (p.centered) {
            geometry.translate(0, 0, -depth / 2);
          }
          if (p.plane === 'XZ') {
            geometry.rotateX(-Math.PI / 2);
          } else if (p.plane === 'YZ') {
            geometry.rotateY(Math.PI / 2);
          }
        }
        break;
      }
      case 'imported': {
        const p = feature.params as ImportedMeshData;
        geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(p.positions, 3));
        if (p.normals && p.normals.length === p.positions.length) {
          geometry.setAttribute('normal', new THREE.Float32BufferAttribute(p.normals, 3));
        } else {
          geometry.computeVertexNormals();
        }
        geometry.computeBoundingBox();
        break;
      }
      default: {
        geometry = new THREE.BoxGeometry(10, 10, 10);
        warnings.push(`Unsupported feature type fallback: ${String(feature.type)}`);
      }
    }

    if (!geometry.getAttribute('normal')) {
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingBox();
    geometry.computeBoundingSphere();

    const mat = getMaterialById(feature.materialId);
    const stats = this.computeGeometryStats(geometry, mat.densityGcm3);

    return {
      featureId: feature.id,
      geometry,
      stats,
      warnings,
    };
  }

  computeGeometryStats(geometry: THREE.BufferGeometry, materialDensityGcm3: number): GeometryStats {
    geometry.computeBoundingBox();
    const bb = geometry.boundingBox ?? new THREE.Box3(new THREE.Vector3(), new THREE.Vector3());
    const size = new THREE.Vector3();
    bb.getSize(size);

    const pos = geometry.getAttribute('position');
    const idx = geometry.getIndex();
    const vertexCount = pos ? pos.count : 0;
    const triangleCount = idx ? Math.floor(idx.count / 3) : Math.floor(vertexCount / 3);

    let signedVol = 0;
    let surfaceArea = 0;

    if (pos) {
      for (let t = 0; t < triangleCount; t++) {
        const i0 = idx ? idx.getX(t * 3) : t * 3;
        const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;

        _v0.fromBufferAttribute(pos, i0);
        _v1.fromBufferAttribute(pos, i1);
        _v2.fromBufferAttribute(pos, i2);

        _cross.crossVectors(_v1, _v2);
        signedVol += _v0.dot(_cross) / 6;

        _edge1.subVectors(_v1, _v0);
        _edge2.subVectors(_v2, _v0);
        _cross.crossVectors(_edge1, _edge2);
        surfaceArea += _cross.length() * 0.5;
      }
    }

    const volumeMm3 = Math.abs(signedVol);
    const volumeCm3 = volumeMm3 / 1000;
    const massGrams = volumeCm3 * materialDensityGcm3;

    return {
      boundingBox: {
        min: [bb.min.x, bb.min.y, bb.min.z],
        max: [bb.max.x, bb.max.y, bb.max.z],
        size: [size.x, size.y, size.z],
      },
      volumeMm3,
      volumeCm3,
      surfaceAreaMm2: surfaceArea,
      massGrams,
      triangleCount,
      vertexCount,
      isWatertightApprox: volumeMm3 > 0.001,
    };
  }
}

let _activeKernel: CadKernelAdapter = new PreviewThreeKernelAdapter();

export function getActiveKernel(): CadKernelAdapter {
  return _activeKernel;
}

export function setActiveKernel(adapter: CadKernelAdapter): void {
  _activeKernel = adapter;
}
