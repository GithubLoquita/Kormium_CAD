import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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

interface HeroViewport3DProps {
  theme: 'dark' | 'light';
}

/**
 * Interactive 3D mechanical showcase built with Three.js.
 * Renders a precision flanged shaft coupling assembly with orange anodized accents,
 * dark engineering workspace grid, XYZ axes triad, and RoomEnvironment PBR lighting.
 */
export const HeroViewport3D: React.FC<HeroViewport3DProps> = ({ theme }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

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
        alpha: false,
      });
    } catch {
      setFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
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
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const bgColor = theme === 'dark' ? '#13151a' : '#e8ecf1';
    scene.background = new THREE.Color(bgColor);
    scene.fog = new THREE.Fog(bgColor, 18, 52);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 200);
    camera.position.set(8.2, 5.4, 9.2);

    // 3-point engineering studio lighting
    const hemi = new THREE.HemisphereLight('#dce8ff', '#1e2128', 0.9);
    scene.add(hemi);

    const key = new THREE.DirectionalLight('#fff5e8', 1.85);
    key.position.set(10, 14, 9);
    key.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.left = -8;
      key.shadow.camera.right = 8;
      key.shadow.camera.top = 8;
      key.shadow.camera.bottom = -8;
      key.shadow.bias = -0.0005;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight('#ff8c24', 0.95);
    rim.position.set(-9, 6, -8);
    scene.add(rim);

    // Subtle ground grid + XYZ axes
    const grid = new THREE.GridHelper(
      28,
      28,
      theme === 'dark' ? '#363b45' : '#9ca3af',
      theme === 'dark' ? '#20232b' : '#cbd5e1',
    );
    grid.position.y = -0.02;
    scene.add(grid);

    const axes = new THREE.Group();
    const axisLine = (to: THREE.Vector3, col: string) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.02, 0), to]),
        new THREE.LineBasicMaterial({ color: col }),
      );
    axes.add(axisLine(new THREE.Vector3(5.5, 0.02, 0), '#ef4444'));
    axes.add(axisLine(new THREE.Vector3(0, 4.5, 0), '#22c55e'));
    axes.add(axisLine(new THREE.Vector3(0, 0.02, 5.5), '#3b82f6'));
    scene.add(axes);

    // Composite 10-part Precision Mechanical Flanged Coupling Assembly
    const assembly = new THREE.Group();

    const matTitanium = new THREE.MeshPhysicalMaterial({
      color: '#343942',
      metalness: 0.85,
      roughness: 0.34,
    });
    const matSteel = new THREE.MeshPhysicalMaterial({
      color: '#b9c0c8',
      metalness: 0.94,
      roughness: 0.2,
    });
    const matOrange = new THREE.MeshPhysicalMaterial({
      color: '#ff6a00',
      metalness: 0.58,
      roughness: 0.28,
      clearcoat: 0.45,
    });
    const matBrass = new THREE.MeshPhysicalMaterial({
      color: '#c9a24b',
      metalness: 0.9,
      roughness: 0.26,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: '#0d0f14',
      transparent: true,
      opacity: 0.55,
    });

    const addPart = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number, addEdges = true) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.y = y;
      m.castShadow = !isSoftwareGl;
      m.receiveShadow = !isSoftwareGl;
      if (addEdges) {
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 26), edgeMat);
        m.add(edges);
      }
      assembly.add(m);
      return m;
    };

    // 1. Machined base mounting plate with beveled corners
    const baseShape = new THREE.Shape();
    const bw = 2.6;
    const bd = 2.6;
    const r = 0.55;
    baseShape.moveTo(-bw + r, -bd);
    baseShape.lineTo(bw - r, -bd);
    baseShape.quadraticCurveTo(bw, -bd, bw, -bd + r);
    baseShape.lineTo(bw, bd - r);
    baseShape.quadraticCurveTo(bw, bd, bw - r, bd);
    baseShape.lineTo(-bw + r, bd);
    baseShape.quadraticCurveTo(-bw, bd, -bw, bd - r);
    baseShape.lineTo(-bw, -bd + r);
    baseShape.quadraticCurveTo(-bw, -bd, -bw + r, -bd);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.08,
      bevelSegments: 2,
    });
    baseGeo.rotateX(-Math.PI / 2);
    addPart(baseGeo, matTitanium, 0.08);

    // 2. Stepped circular flange pedestal
    addPart(new THREE.CylinderGeometry(2.1, 2.25, 0.48, 48), matSteel, 0.8);

    // 3. Lower orange anodized retaining ring
    addPart(new THREE.CylinderGeometry(1.78, 1.84, 0.3, 48), matOrange, 1.19);

    // 4. Central bearing housing barrel
    addPart(new THREE.CylinderGeometry(1.48, 1.62, 1.55, 48), matTitanium, 2.11);

    // 5. Upper chamfered flange collar
    addPart(new THREE.CylinderGeometry(1.72, 1.66, 0.28, 48), matSteel, 3.0);

    // 6. Brass thrust bushing sleeve
    addPart(new THREE.CylinderGeometry(1.08, 1.08, 0.42, 48), matBrass, 3.35);

    // 7. Central stepped precision shaft
    addPart(new THREE.CylinderGeometry(0.68, 0.68, 1.25, 48), matSteel, 3.9);

    // 8. Orange anodized torus seal accent
    const seal = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.075, 16, 64), matOrange);
    seal.rotation.x = Math.PI / 2;
    seal.position.y = 2.65;
    assembly.add(seal);

    // 9. Six radial socket-head fasteners around flange bolt circle
    const boltGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.28, 12);
    const pinGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.36, 16);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const bx = Math.cos(ang) * 1.92;
      const bz = Math.sin(ang) * 1.92;
      const bolt = new THREE.Mesh(boltGeo, i % 2 === 0 ? matSteel : matOrange);
      bolt.position.set(bx, 1.16, bz);
      assembly.add(bolt);
    }

    // 10. Four corner base anchor studs
    const corners: [number, number][] = [
      [-1.9, -1.9],
      [1.9, -1.9],
      [-1.9, 1.9],
      [1.9, 1.9],
    ];
    for (const [cx, cz] of corners) {
      const pin = new THREE.Mesh(pinGeo, matSteel);
      pin.position.set(cx, 0.72, cz);
      assembly.add(pin);
    }

    scene.add(assembly);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.75, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.5;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI / 2.05;
    controls.update();

    let userInteracting = false;
    controls.addEventListener('start', () => {
      userInteracting = true;
    });
    controls.addEventListener('end', () => {
      userInteracting = false;
    });

    // Animation loop paced properly for software WebGL
    let frameId = 0;
    let lastTime = performance.now();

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
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (isDisposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!userInteracting) {
        assembly.rotation.y += dt * 0.28;
      }
      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    const ro = new ResizeObserver(() => {
      if (!container || isDisposed) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    });
    ro.observe(container);

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      controls.dispose();
      envTarget.dispose();
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
        if ((obj as THREE.LineSegments).isLineSegments) {
          (obj as THREE.LineSegments).geometry.dispose();
        }
      });
      matTitanium.dispose();
      matSteel.dispose();
      matOrange.dispose();
      matBrass.dispose();
      edgeMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [theme]);

  if (fallback) {
    return (
      <div className="k-panel k-border flex h-full w-full items-center justify-center rounded-lg border p-6">
        <img
          src="/src/assets/images/cad_part_machined_housing_1798059913545.jpg"
          alt="KRONIUM CAD machined bearing housing preview"
          referrerPolicy="no-referrer"
          className="h-full w-full rounded object-cover"
        />
      </div>
    );
  }

  return (
    <div className="k-border relative h-full w-full overflow-hidden rounded-lg border bg-[#13151a]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute top-3 left-3 flex items-center gap-2 rounded border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-mono-num text-[#f4f4f5]">
        <span>Interactive 3D Preview</span>
        <span className="opacity-40">·</span>
        <span className="text-[#ff8c24]">Drag to Orbit</span>
      </div>
      <div className="pointer-events-none absolute right-3 bottom-3 rounded border border-white/10 bg-black/55 px-2.5 py-1 text-[10px] font-mono-num text-[#a1a1aa]">
        X / Y / Z · mm
      </div>
    </div>
  );
};
