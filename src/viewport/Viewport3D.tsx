import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  Axis3d,
  BoxSelect,
  Grid3x3,
  Layers,
  Maximize2,
  Move,
  RotateCw,
  MousePointer2,
  Info,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { getActiveKernel } from '../cad/kernelAdapter';
import { getMaterialById } from '../cad/materials';
import type { CameraPreset, DisplayMode, GizmoMode } from '../cad/types';

// Module-level reusable math helpers (zero GC in render/transition loops)
const _tmpBox = new THREE.Box3();
const _tmpSize = new THREE.Vector3();
const _tmpCenter = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface MeshBundle {
  mesh: THREE.Mesh;
  edges: THREE.LineSegments;
  signature: string;
}

export const Viewport3D: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [cursorInfo, setCursorInfo] = useState<string>('0.0, 0.0, 0.0');

  // Store selectors
  const doc = useCadStore((s) => s.doc);
  const selectedFeatureId = useCadStore((s) => s.selectedFeatureId);
  const hoveredFeatureId = useCadStore((s) => s.hoveredFeatureId);
  const theme = useCadStore((s) => s.theme);
  const displayMode = useCadStore((s) => s.displayMode);
  const gizmoMode = useCadStore((s) => s.gizmoMode);
  const showGrid = useCadStore((s) => s.showGrid);
  const showAxes = useCadStore((s) => s.showAxes);
  const showDatumPlanes = useCadStore((s) => s.showDatumPlanes);
  const showEdges = useCadStore((s) => s.showEdges);
  const cameraProjection = useCadStore((s) => s.cameraProjection);
  const cameraRequest = useCadStore((s) => s.cameraRequest);

  const selectFeature = useCadStore((s) => s.selectFeature);
  const setHoveredFeature = useCadStore((s) => s.setHoveredFeature);
  const commitTransform = useCadStore((s) => s.commitTransform);
  const setDisplayMode = useCadStore((s) => s.setDisplayMode);
  const setGizmoMode = useCadStore((s) => s.setGizmoMode);
  const setShowGrid = useCadStore((s) => s.setShowGrid);
  const setShowAxes = useCadStore((s) => s.setShowAxes);
  const setShowDatumPlanes = useCadStore((s) => s.setShowDatumPlanes);
  const setShowEdges = useCadStore((s) => s.setShowEdges);
  const setCameraProjection = useCadStore((s) => s.setCameraProjection);
  const requestCameraPreset = useCadStore((s) => s.requestCameraPreset);
  const setKernelModalOpen = useCadStore((s) => s.setKernelModalOpen);

  // Refs for imperative Three.js lifecycle
  const engineRef = useRef<{
    scene: THREE.Scene;
    renderer: THREE.WebGLRenderer;
    perspCam: THREE.PerspectiveCamera;
    orthoCam: THREE.OrthographicCamera;
    activeCam: THREE.PerspectiveCamera | THREE.OrthographicCamera;
    controls: OrbitControls;
    transformControls: TransformControls;
    modelGroup: THREE.Group;
    gridGroup: THREE.Group;
    axesGroup: THREE.Group;
    datumGroup: THREE.Group;
    shadowPlane: THREE.Mesh;
    meshes: Map<string, MeshBundle>;
    isSoftwareGl: boolean;
    requestRender: () => void;
    transitionActive: boolean;
    targetCamPos: THREE.Vector3;
    targetLookAt: THREE.Vector3;
    targetOrthoZoom: number;
    draggingGizmo: boolean;
    lastTransitionTime: number;
  } | null>(null);

  const callbacksRef = useRef({
    selectFeature,
    setHoveredFeature,
    commitTransform,
  });
  callbacksRef.current = { selectFeature, setHoveredFeature, commitTransform };

  // One-time Three.js scene initialization
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let isDisposed = false;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError('WebGL is unavailable in this browser context.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError('WebGL rendering context was lost. Restoring...');
    };
    const onContextRestored = () => {
      setWebglError(null);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#121720');
    scene.fog = new THREE.Fog('#121720', 480, 1400);

    // Procedural studio environment map for crisp metallic reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Cameras
    const aspect = width / height;
    const perspCam = new THREE.PerspectiveCamera(40, aspect, 0.5, 4000);
    perspCam.position.set(155, 118, 170);

    const frustum = 180;
    const orthoCam = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.5,
      4000,
    );
    orthoCam.position.copy(perspCam.position);

    // 3-point studio engineering lighting rig
    const hemi = new THREE.HemisphereLight('#c8dcf8', '#1e2430', 0.85);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff6e8', 1.65);
    keyLight.position.set(180, 260, 150);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 20;
      keyLight.shadow.camera.far = 900;
      const s = 180;
      keyLight.shadow.camera.left = -s;
      keyLight.shadow.camera.right = s;
      keyLight.shadow.camera.top = s;
      keyLight.shadow.camera.bottom = -s;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.04;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#8ec5fc', 0.75);
    rimLight.position.set(-180, 140, -160);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#cbd5e1', 0.35);
    fillLight.position.set(-100, -40, 160);
    scene.add(fillLight);

    // Matte shadow-receiving ground plane
    const shadowPlaneGeo = new THREE.PlaneGeometry(1600, 1600);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.28 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.15;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Adaptive dual-scale millimeter grid
    const gridGroup = new THREE.Group();
    const majorGrid = new THREE.GridHelper(600, 30, '#3b4a62', '#263040');
    majorGrid.position.y = -0.05;
    const minorGrid = new THREE.GridHelper(600, 120, '#232c3a', '#1b222e');
    minorGrid.position.y = -0.08;
    gridGroup.add(minorGrid);
    gridGroup.add(majorGrid);
    scene.add(gridGroup);

    // World XYZ axes triad
    const axesGroup = new THREE.Group();
    const buildAxisLine = (end: THREE.Vector3, color: string) => {
      const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.05, 0), end]);
      const mat = new THREE.LineBasicMaterial({ color, depthTest: true });
      return new THREE.Line(geo, mat);
    };
    axesGroup.add(buildAxisLine(new THREE.Vector3(120, 0.05, 0), '#ef4444')); // X red
    axesGroup.add(buildAxisLine(new THREE.Vector3(0, 120, 0), '#22c55e')); // Y green
    axesGroup.add(buildAxisLine(new THREE.Vector3(0, 0.05, 120), '#3b82f6')); // Z blue
    const originDot = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#00c2a8' }),
    );
    axesGroup.add(originDot);
    scene.add(axesGroup);

    // Optional reference datum planes (XY, XZ, YZ)
    const datumGroup = new THREE.Group();
    datumGroup.visible = false;
    const createDatumPlane = (color: string, rx: number, ry: number) => {
      const g = new THREE.PlaneGeometry(140, 140);
      const m = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.08,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const plane = new THREE.Mesh(g, m);
      plane.rotation.set(rx, ry, 0);
      const border = new THREE.LineSegments(
        new THREE.EdgesGeometry(g),
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 }),
      );
      border.rotation.set(rx, ry, 0);
      const grp = new THREE.Group();
      grp.add(plane, border);
      return grp;
    };
    datumGroup.add(createDatumPlane('#3b82f6', 0, 0)); // XY
    datumGroup.add(createDatumPlane('#22c55e', Math.PI / 2, 0)); // XZ
    datumGroup.add(createDatumPlane('#ef4444', 0, Math.PI / 2)); // YZ
    scene.add(datumGroup);

    // Model container
    const modelGroup = new THREE.Group();
    modelGroup.name = 'KroniumModelGroup';
    scene.add(modelGroup);

    // OrbitControls
    const controls = new OrbitControls(perspCam, renderer.domElement);
    controls.target.set(0, 32, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.minDistance = 10;
    controls.maxDistance = 1400;
    controls.update();

    // TransformControls
    const transformControls = new TransformControls(perspCam, renderer.domElement);
    transformControls.setSize(0.72);
    transformControls.setSpace('world');
    const tcHelper = transformControls.getHelper();
    scene.add(tcHelper);

    // On-demand coalesced render scheduler (software WebGL safe)
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const requestRender = () => {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;

        const eng = engineRef.current;
        if (eng && eng.transitionActive) {
          const now = performance.now();
          const dt = Math.min((now - eng.lastTransitionTime) / 1000, 0.05);
          eng.lastTransitionTime = now;

          if (eng.isSoftwareGl) {
            eng.activeCam.position.copy(eng.targetCamPos);
            eng.controls.target.copy(eng.targetLookAt);
            if (eng.activeCam instanceof THREE.OrthographicCamera) {
              eng.activeCam.zoom = eng.targetOrthoZoom;
              eng.activeCam.updateProjectionMatrix();
            }
            eng.transitionActive = false;
          } else {
            const lambda = 9;
            eng.activeCam.position.x = THREE.MathUtils.damp(eng.activeCam.position.x, eng.targetCamPos.x, lambda, dt);
            eng.activeCam.position.y = THREE.MathUtils.damp(eng.activeCam.position.y, eng.targetCamPos.y, lambda, dt);
            eng.activeCam.position.z = THREE.MathUtils.damp(eng.activeCam.position.z, eng.targetCamPos.z, lambda, dt);
            eng.controls.target.x = THREE.MathUtils.damp(eng.controls.target.x, eng.targetLookAt.x, lambda, dt);
            eng.controls.target.y = THREE.MathUtils.damp(eng.controls.target.y, eng.targetLookAt.y, lambda, dt);
            eng.controls.target.z = THREE.MathUtils.damp(eng.controls.target.z, eng.targetLookAt.z, lambda, dt);
            if (eng.activeCam instanceof THREE.OrthographicCamera) {
              eng.activeCam.zoom = THREE.MathUtils.damp(eng.activeCam.zoom, eng.targetOrthoZoom, lambda, dt);
              eng.activeCam.updateProjectionMatrix();
            }
            if (
              eng.activeCam.position.distanceTo(eng.targetCamPos) < 0.25 &&
              eng.controls.target.distanceTo(eng.targetLookAt) < 0.25
            ) {
              eng.activeCam.position.copy(eng.targetCamPos);
              eng.controls.target.copy(eng.targetLookAt);
              eng.transitionActive = false;
            } else {
              renderDirty = true;
            }
          }
        }

        const didChange = controls.update();
        if (didChange && controls.enableDamping && !isSoftwareGl) {
          renderDirty = true;
        }

        const activeCam = eng ? eng.activeCam : perspCam;
        renderer.render(scene, activeCam);

        const done = () => {
          renderBusy = false;
          if (renderDirty && !isDisposed) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const eng = {
      scene,
      renderer,
      perspCam,
      orthoCam,
      activeCam: perspCam as THREE.PerspectiveCamera | THREE.OrthographicCamera,
      controls,
      transformControls,
      modelGroup,
      gridGroup,
      axesGroup,
      datumGroup,
      shadowPlane,
      meshes: new Map<string, MeshBundle>(),
      isSoftwareGl,
      requestRender,
      transitionActive: false,
      targetCamPos: perspCam.position.clone(),
      targetLookAt: controls.target.clone(),
      targetOrthoZoom: 1.5,
      draggingGizmo: false,
      lastTransitionTime: performance.now(),
    };
    engineRef.current = eng;

    controls.addEventListener('change', requestRender);
    controls.addEventListener('start', () => {
      eng.transitionActive = false;
    });

    transformControls.addEventListener('dragging-changed', (ev) => {
      const isDragging = Boolean((ev as unknown as { value: boolean }).value);
      eng.draggingGizmo = isDragging;
      controls.enabled = !isDragging;
      if (!isDragging && transformControls.object) {
        const obj = transformControls.object;
        const fid = obj.userData.featureId as string | undefined;
        if (fid) {
          callbacksRef.current.commitTransform(
            fid,
            [obj.position.x, obj.position.y, obj.position.z],
            [
              THREE.MathUtils.radToDeg(obj.rotation.x),
              THREE.MathUtils.radToDeg(obj.rotation.y),
              THREE.MathUtils.radToDeg(obj.rotation.z),
            ],
          );
        }
      }
      requestRender();
    });
    transformControls.addEventListener('objectChange', requestRender);

    // Raycasting selection & throttled hover readout
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverTs = 0;

    const getPickables = (): THREE.Object3D[] => {
      const list: THREE.Object3D[] = [];
      eng.meshes.forEach((b) => {
        if (b.mesh.visible) list.push(b.mesh);
      });
      return list;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button !== 0 || eng.draggingGizmo) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (dx * dx + dy * dy > 25) return; // Was an orbit drag, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, eng.activeCam);
      const hits = _raycaster.intersectObjects(getPickables(), false);
      if (hits.length > 0) {
        const fid = hits[0].object.userData.featureId as string | undefined;
        callbacksRef.current.selectFeature(fid ?? null);
      } else {
        callbacksRef.current.selectFeature(null);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (eng.draggingGizmo) return;
      const now = performance.now();
      if (now - lastHoverTs < 60) return;
      lastHoverTs = now;

      const rect = renderer.domElement.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, eng.activeCam);
      const hits = _raycaster.intersectObjects(getPickables(), false);
      if (hits.length > 0) {
        const pt = hits[0].point;
        setCursorInfo(`${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}, ${pt.z.toFixed(1)}`);
        const fid = hits[0].object.userData.featureId as string | undefined;
        callbacksRef.current.setHoveredFeature(fid ?? null);
        renderer.domElement.style.cursor = 'pointer';
      } else {
        callbacksRef.current.setHoveredFeature(null);
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);

    // ResizeObserver for crisp panel resizing
    const handleResize = () => {
      if (!container || isDisposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const a = w / h;
      perspCam.aspect = a;
      perspCam.updateProjectionMatrix();

      const f = 180;
      orthoCam.left = (-f * a) / 2;
      orthoCam.right = (f * a) / 2;
      orthoCam.top = f / 2;
      orthoCam.bottom = -f / 2;
      orthoCam.updateProjectionMatrix();

      renderer.setSize(w, h, false);
      requestRender();
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    if (!isSoftwareGl) {
      renderer.compile(scene, perspCam);
    }
    requestRender();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      transformControls.detach();
      transformControls.dispose();
      controls.dispose();

      eng.meshes.forEach((b) => {
        b.mesh.geometry.dispose();
        (b.mesh.material as THREE.Material).dispose();
        b.edges.geometry.dispose();
        (b.edges.material as THREE.Material).dispose();
      });
      eng.meshes.clear();

      envTarget.dispose();
      shadowPlaneGeo.dispose();
      shadowPlaneMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      engineRef.current = null;
    };
  }, []);

  // Theme sync for viewport background, fog & grid colors
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const bgHex = theme === 'dark' ? '#121720' : '#dfe6ee';
    eng.scene.background = new THREE.Color(bgHex);
    eng.scene.fog = new THREE.Fog(bgHex, 480, 1400);
    (eng.shadowPlane.material as THREE.ShadowMaterial).opacity = theme === 'dark' ? 0.34 : 0.16;

    // Rebuild grid helper with matching theme tones
    while (eng.gridGroup.children.length > 0) {
      const child = eng.gridGroup.children[0] as THREE.GridHelper;
      child.geometry.dispose();
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else child.material.dispose();
      eng.gridGroup.remove(child);
    }
    const major = new THREE.GridHelper(
      600,
      30,
      theme === 'dark' ? '#3d4c63' : '#94a3b8',
      theme === 'dark' ? '#253042' : '#c3cedb',
    );
    major.position.y = -0.04;
    const minor = new THREE.GridHelper(
      600,
      120,
      theme === 'dark' ? '#212a39' : '#cfd8e3',
      theme === 'dark' ? '#19202c' : '#d5dee8',
    );
    minor.position.y = -0.07;
    eng.gridGroup.add(minor, major);
    eng.requestRender();
  }, [theme]);

  // Helper visibility toggles
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.gridGroup.visible = showGrid;
    eng.axesGroup.visible = showAxes;
    eng.datumGroup.visible = showDatumPlanes;
    eng.requestRender();
  }, [showGrid, showAxes, showDatumPlanes]);

  // Sync camera projection (Perspective vs Orthographic)
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const prev = eng.activeCam;
    const next = cameraProjection === 'orthographic' ? eng.orthoCam : eng.perspCam;
    if (prev !== next) {
      next.position.copy(prev.position);
      next.quaternion.copy(prev.quaternion);
      if (next instanceof THREE.OrthographicCamera) {
        const dist = prev.position.distanceTo(eng.controls.target);
        next.zoom = THREE.MathUtils.clamp(180 / Math.max(dist, 20), 0.25, 8);
        next.updateProjectionMatrix();
      }
      eng.activeCam = next;
      eng.controls.object = next;
      eng.transformControls.camera = next;
      eng.controls.update();
      eng.requestRender();
    }
  }, [cameraProjection]);

  // Sync document geometry to Three.js scene
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const kernel = getActiveKernel();
    const validIds = new Set(doc.features.map((f) => f.id));

    // Remove deleted features
    eng.meshes.forEach((bundle, id) => {
      if (!validIds.has(id)) {
        if (eng.transformControls.object === bundle.mesh) {
          eng.transformControls.detach();
        }
        eng.modelGroup.remove(bundle.mesh);
        bundle.mesh.geometry.dispose();
        (bundle.mesh.material as THREE.Material).dispose();
        bundle.edges.geometry.dispose();
        (bundle.edges.material as THREE.Material).dispose();
        eng.meshes.delete(id);
      }
    });

    // Add or update features
    for (const feature of doc.features) {
      const body = doc.bodies.find((b) => b.id === feature.parentBodyId);
      const isVisible = feature.visible && !feature.suppressed && (body ? body.visible : true);
      const geomSig = `${feature.type}:${JSON.stringify(feature.params)}`;
      const existing = eng.meshes.get(feature.id);
      const matSpec = getMaterialById(feature.materialId);
      const isSelected = feature.id === selectedFeatureId;
      const isHovered = feature.id === hoveredFeatureId && !isSelected;

      let bundle = existing;
      if (!bundle || bundle.signature !== geomSig) {
        if (bundle) {
          if (eng.transformControls.object === bundle.mesh) {
            eng.transformControls.detach();
          }
          eng.modelGroup.remove(bundle.mesh);
          bundle.mesh.geometry.dispose();
          (bundle.mesh.material as THREE.Material).dispose();
          bundle.edges.geometry.dispose();
          (bundle.edges.material as THREE.Material).dispose();
        }

        const built = kernel.buildFeatureGeometry(feature);
        const mat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(feature.color || matSpec.color),
          metalness: matSpec.metalness,
          roughness: matSpec.roughness,
          clearcoat: matSpec.clearcoat ?? 0,
          transparent: false,
          opacity: 1,
        });
        const mesh = new THREE.Mesh(built.geometry, mat);
        mesh.castShadow = !eng.isSoftwareGl;
        mesh.receiveShadow = !eng.isSoftwareGl;
        mesh.userData.featureId = feature.id;

        const edgesGeo = new THREE.EdgesGeometry(built.geometry, 24);
        const edgesMat = new THREE.LineBasicMaterial({
          color: '#0f172a',
          transparent: true,
          opacity: 0.45,
        });
        const edges = new THREE.LineSegments(edgesGeo, edgesMat);
        edges.raycast = () => {}; // Prevent lines from intercepting face clicks
        mesh.add(edges);

        eng.modelGroup.add(mesh);
        bundle = { mesh, edges, signature: geomSig };
        eng.meshes.set(feature.id, bundle);
      }

      // Sync transform (unless user is actively dragging gizmo on this mesh)
      if (!(eng.draggingGizmo && eng.transformControls.object === bundle.mesh)) {
        bundle.mesh.position.set(feature.position[0], feature.position[1], feature.position[2]);
        bundle.mesh.rotation.set(
          THREE.MathUtils.degToRad(feature.rotation[0]),
          THREE.MathUtils.degToRad(feature.rotation[1]),
          THREE.MathUtils.degToRad(feature.rotation[2]),
        );
      }
      bundle.mesh.visible = isVisible;

      // Sync material & display mode
      const mat = bundle.mesh.material as THREE.MeshPhysicalMaterial;
      mat.color.set(feature.color || matSpec.color);
      mat.metalness = displayMode === 'xray' ? 0.15 : matSpec.metalness;
      mat.roughness = displayMode === 'xray' ? 0.4 : matSpec.roughness;
      mat.clearcoat = displayMode === 'xray' ? 0 : matSpec.clearcoat ?? 0;
      mat.wireframe = displayMode === 'wireframe';

      const baseOpacity = matSpec.opacity ?? 1;
      if (displayMode === 'xray') {
        mat.transparent = true;
        mat.opacity = isSelected ? 0.55 : 0.28;
        mat.depthWrite = false;
      } else if (baseOpacity < 0.99) {
        mat.transparent = true;
        mat.opacity = baseOpacity;
        mat.depthWrite = false;
      } else {
        mat.transparent = false;
        mat.opacity = 1;
        mat.depthWrite = true;
      }

      if (isSelected) {
        mat.emissive.set('#1e40af');
        mat.emissiveIntensity = 0.22;
      } else if (isHovered) {
        mat.emissive.set('#0e7490');
        mat.emissiveIntensity = 0.14;
      } else {
        mat.emissive.set('#000000');
        mat.emissiveIntensity = 0;
      }

      // Sync CAD edge creases
      const edgeMat = bundle.edges.material as THREE.LineBasicMaterial;
      bundle.edges.visible = showEdges && (displayMode === 'shaded-edges' || displayMode === 'xray' || isSelected || isHovered);
      if (isSelected) {
        edgeMat.color.set('#00c2a8');
        edgeMat.opacity = 0.95;
      } else if (isHovered) {
        edgeMat.color.set('#60a5fa');
        edgeMat.opacity = 0.8;
      } else {
        edgeMat.color.set(theme === 'dark' ? '#0b1018' : '#1e293b');
        edgeMat.opacity = displayMode === 'xray' ? 0.55 : 0.42;
      }
    }

    // Sync TransformControls attachment
    const selFeature = selectedFeatureId ? doc.features.find((f) => f.id === selectedFeatureId) : null;
    const selBundle = selectedFeatureId ? eng.meshes.get(selectedFeatureId) : null;
    if (gizmoMode !== 'none' && selBundle && selFeature && selBundle.mesh.visible && !selFeature.locked) {
      eng.transformControls.setMode(gizmoMode);
      if (eng.transformControls.object !== selBundle.mesh) {
        eng.transformControls.attach(selBundle.mesh);
      }
    } else {
      eng.transformControls.detach();
    }

    eng.requestRender();
  }, [doc, selectedFeatureId, hoveredFeatureId, displayMode, gizmoMode, showEdges, theme]);

  // Smooth camera preset & Fit All transitions
  useEffect(() => {
    const eng = engineRef.current;
    if (!eng || !cameraRequest) return;

    _tmpBox.makeEmpty();
    eng.meshes.forEach((bundle) => {
      if (bundle.mesh.visible) {
        bundle.mesh.updateMatrixWorld(true);
        _tmpBox.expandByObject(bundle.mesh);
      }
    });

    if (_tmpBox.isEmpty()) {
      _tmpCenter.set(0, 20, 0);
      _tmpSize.set(120, 80, 120);
    } else {
      _tmpBox.getCenter(_tmpCenter);
      _tmpBox.getSize(_tmpSize);
    }

    const radius = Math.max(_tmpSize.length() * 0.5, 40);
    const dist = radius * 2.45;
    const preset: CameraPreset | 'fit-all' = cameraRequest.preset;

    if (preset === 'fit-all') {
      const dir = eng.activeCam.position.clone().sub(eng.controls.target);
      if (dir.lengthSq() < 0.001) dir.set(1, 0.75, 1);
      dir.normalize();
      _targetPos.copy(_tmpCenter).addScaledVector(dir, dist);
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'iso') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(dist * 0.65, dist * 0.5, dist * 0.72));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'front') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(0, 0, dist));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'back') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(0, 0, -dist));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'top') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(0, dist, 0.01));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'bottom') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(0, -dist, 0.01));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'right') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(dist, 0, 0));
      _targetLook.copy(_tmpCenter);
    } else if (preset === 'left') {
      _targetPos.copy(_tmpCenter).add(new THREE.Vector3(-dist, 0, 0));
      _targetLook.copy(_tmpCenter);
    }

    eng.targetCamPos.copy(_targetPos);
    eng.targetLookAt.copy(_targetLook);
    eng.targetOrthoZoom = THREE.MathUtils.clamp(160 / Math.max(radius * 1.4, 20), 0.25, 8);
    eng.lastTransitionTime = performance.now();
    eng.transitionActive = true;
    eng.requestRender();
  }, [cameraRequest]);

  const panelSurface =
    theme === 'dark'
      ? 'bg-[#181d25]/92 border-[#2c3646] text-[#f1f5f9]'
      : 'bg-[#f8fafc]/92 border-[#cbd5e1] text-[#0f172a]';

  const displayModes: { id: DisplayMode; label: string }[] = [
    { id: 'shaded-edges', label: 'Edges' },
    { id: 'shaded', label: 'Shaded' },
    { id: 'wireframe', label: 'Wire' },
    { id: 'xray', label: 'X-Ray' },
  ];

  const gizmoModes: { id: GizmoMode; label: string; icon: React.ReactNode }[] = [
    { id: 'none', label: 'Select', icon: <MousePointer2 className="h-3.5 w-3.5" /> },
    { id: 'translate', label: 'Move', icon: <Move className="h-3.5 w-3.5" /> },
    { id: 'rotate', label: 'Rotate', icon: <RotateCw className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="relative h-full w-full overflow-hidden select-none">
      {/* Dedicated isolated WebGL mount — zero React siblings inside */}
      <div ref={mountRef} className="h-full w-full" />

      {webglError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#121720] p-6 text-center">
          <div className="max-w-md border border-[#2c3646] bg-[#181d25] p-6">
            <h3 className="text-sm font-semibold text-[#f1f5f9]">Viewport Unavailable</h3>
            <p className="mt-2 text-xs text-[#94a3b8]">{webglError}</p>
          </div>
        </div>
      )}

      {/* Top-Left: Honest Kernel Adapter Notice */}
      <div className="pointer-events-auto absolute top-3 left-3 z-10 flex items-center gap-2">
        <button
          onClick={() => setKernelModalOpen(true)}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-medium transition-colors ${panelSurface} hover:border-[#3b82f6]`}
          title="Inspect CAD geometry kernel architecture and OCCT roadmap"
        >
          <Info className="h-3.5 w-3.5 text-[#00c2a8]" />
          <span className="whitespace-nowrap">Preview Kernel (Three.js Mesh)</span>
        </button>
      </div>

      {/* Top-Right: Compact View Orientation & Projection Controls */}
      <div className="pointer-events-auto absolute top-3 right-3 z-10 flex flex-col items-end gap-1.5">
        <div className={`flex items-center gap-0.5 rounded border p-0.5 ${panelSurface}`}>
          {(
            [
              ['iso', 'ISO'],
              ['front', 'F'],
              ['top', 'T'],
              ['right', 'R'],
              ['left', 'L'],
              ['back', 'B'],
            ] as [CameraPreset, string][]
          ).map(([preset, lbl]) => (
            <button
              key={preset}
              onClick={() => requestCameraPreset(preset)}
              className="rounded px-2 py-1 text-[11px] font-semibold tracking-wide transition-colors hover:bg-[#3b82f6]/20 hover:text-[#3b82f6]"
              title={`Switch to ${preset.toUpperCase()} view`}
            >
              {lbl}
            </button>
          ))}
          <div className="mx-0.5 h-3.5 w-px bg-current opacity-15" />
          <button
            onClick={() => requestCameraPreset('fit-all')}
            className="flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors hover:bg-[#3b82f6]/20 hover:text-[#3b82f6]"
            title="Fit all visible geometry (F)"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Fit</span>
          </button>
        </div>

        <div className={`flex items-center gap-0.5 rounded border p-0.5 ${panelSurface}`}>
          <button
            onClick={() => setCameraProjection('perspective')}
            className={`rounded px-2 py-0.5 text-[10px] font-medium transition-colors ${
              cameraProjection === 'perspective'
                ? 'bg-[#3b82f6] text-white'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Persp
          </button>
          <button
            onClick={() => setCameraProjection('orthographic')}
            className={`rounded px-2 py-0.5 text-[10px] font-medium transition-colors ${
              cameraProjection === 'orthographic'
                ? 'bg-[#3b82f6] text-white'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            Ortho
          </button>
        </div>
      </div>

      {/* Bottom-Left: Gizmo & Display Mode Bar */}
      <div className="pointer-events-auto absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-1.5">
        <div className={`flex items-center gap-0.5 rounded border p-0.5 ${panelSurface}`}>
          {gizmoModes.map((m) => (
            <button
              key={m.id}
              onClick={() => setGizmoMode(m.id)}
              className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                gizmoMode === m.id ? 'bg-[#3b82f6] text-white' : 'opacity-75 hover:opacity-100'
              }`}
              title={`${m.label} tool`}
            >
              {m.icon}
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          ))}
        </div>

        <div className={`flex items-center gap-0.5 rounded border p-0.5 ${panelSurface}`}>
          {displayModes.map((dm) => (
            <button
              key={dm.id}
              onClick={() => setDisplayMode(dm.id)}
              className={`rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                displayMode === dm.id
                  ? 'bg-[#00c2a8]/20 text-[#00c2a8] dark:text-[#2dd4bf]'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {dm.label}
            </button>
          ))}
        </div>

        <div className={`flex items-center gap-0.5 rounded border p-0.5 ${panelSurface}`}>
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`rounded p-1.5 transition-colors ${showGrid ? 'text-[#3b82f6]' : 'opacity-50 hover:opacity-100'}`}
            title="Toggle Grid"
          >
            <Grid3x3 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setShowAxes(!showAxes)}
            className={`rounded p-1.5 transition-colors ${showAxes ? 'text-[#3b82f6]' : 'opacity-50 hover:opacity-100'}`}
            title="Toggle XYZ Axes"
          >
            <Axis3d className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setShowDatumPlanes(!showDatumPlanes)}
            className={`rounded p-1.5 transition-colors ${showDatumPlanes ? 'text-[#00c2a8]' : 'opacity-50 hover:opacity-100'}`}
            title="Toggle Reference Datum Planes (XY / XZ / YZ)"
          >
            <Layers className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setShowEdges(!showEdges)}
            className={`rounded p-1.5 transition-colors ${showEdges ? 'text-[#3b82f6]' : 'opacity-50 hover:opacity-100'}`}
            title="Toggle Solid Crease Edges"
          >
            <BoxSelect className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom-Right: Live Coordinate & Units Readout */}
      <div
        className={`pointer-events-none absolute right-3 bottom-3 z-10 hidden items-center gap-2 rounded border px-2.5 py-1 text-[10px] font-mono-num sm:flex ${panelSurface}`}
      >
        <span className="opacity-60">XYZ</span>
        <span>{cursorInfo}</span>
        <span className="opacity-30">·</span>
        <span className="opacity-80">{doc.units}</span>
      </div>
    </div>
  );
};
