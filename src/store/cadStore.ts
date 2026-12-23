import { create } from 'zustand';
import type {
  CadDocument,
  CadFeature,
  CadSketchData,
  CameraPreset,
  DisplayMode,
  FeatureParams,
  FeatureType,
  GeometryStats,
  GizmoMode,
  ImportedMeshData,
  LogEntry,
  ProjectSummary,
  ValidationIssue,
  Vec3,
  WorkspaceView,
} from '../cad/types';
import { getActiveKernel } from '../cad/kernelAdapter';
import { getMaterialById } from '../cad/materials';
import {
  createBlankDocument,
  createId,
  createStarterDocument,
  validateDocument,
} from '../cad/parametricEngine';
import {
  deleteProjectFromLocal,
  exportDocumentGltf,
  exportDocumentObj,
  exportDocumentStl,
  getLastActiveProjectId,
  listSavedProjects,
  loadProjectFromLocal,
  parseImportedMeshFile,
  parseKcad,
  sanitizeFilename,
  saveProjectToLocal,
  serializeKcad,
  triggerDownload,
} from '../cad/projectFormat';

const MAX_HISTORY = 50;

function makeTimestamp(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function makeLog(level: LogEntry['level'], source: string, message: string): LogEntry {
  return {
    id: createId('log'),
    timestamp: makeTimestamp(),
    level,
    source,
    message,
  };
}

function cloneDoc(doc: CadDocument): CadDocument {
  return JSON.parse(JSON.stringify(doc)) as CadDocument;
}

function computeStatsMap(doc: CadDocument): Record<string, GeometryStats> {
  const kernel = getActiveKernel();
  const map: Record<string, GeometryStats> = {};
  for (const feature of doc.features) {
    try {
      const result = kernel.buildFeatureGeometry(feature);
      map[feature.id] = result.stats;
      result.geometry.dispose();
    } catch {
      // Leave absent on failure; validation reports the error.
    }
  }
  return map;
}

function defaultFeatureParams(type: FeatureType): { params: FeatureParams; yOffset: number; label: string; materialId: string; color: string } {
  switch (type) {
    case 'box':
      return {
        params: { width: 40, height: 30, depth: 40, bevel: 0 },
        yOffset: 15,
        label: 'Box',
        materialId: 'al-6061',
        color: '#8f9cab',
      };
    case 'cylinder':
      return {
        params: { radiusTop: 16, radiusBottom: 16, height: 42, segments: 48 },
        yOffset: 21,
        label: 'Cylinder',
        materialId: 'steel-304',
        color: '#b8c0c8',
      };
    case 'sphere':
      return {
        params: { radius: 20, widthSegments: 48, heightSegments: 32 },
        yOffset: 20,
        label: 'Sphere',
        materialId: 'anodized-teal',
        color: '#0e9f8e',
      };
    case 'cone':
      return {
        params: { radius: 18, height: 40, segments: 48 },
        yOffset: 20,
        label: 'Cone',
        materialId: 'brass-c360',
        color: '#c9a24b',
      };
    case 'torus':
      return {
        params: { majorRadius: 22, tubeRadius: 6, radialSegments: 24, tubularSegments: 64 },
        yOffset: 6,
        label: 'Torus',
        materialId: 'anodized-blue',
        color: '#3165c4',
      };
    case 'wedge':
      return {
        params: { width: 38, height: 30, depth: 28 },
        yOffset: 15,
        label: 'Wedge',
        materialId: 'titanium-gr5',
        color: '#889098',
      };
    default:
      return {
        params: { width: 30, height: 30, depth: 30, bevel: 0 },
        yOffset: 15,
        label: 'Solid',
        materialId: 'al-6061',
        color: '#8f9cab',
      };
  }
}

function loadInitialDocument(): { doc: CadDocument; projects: ProjectSummary[] } {
  const existing = listSavedProjects();
  const lastId = getLastActiveProjectId();
  if (lastId) {
    const loaded = loadProjectFromLocal(lastId);
    if (loaded) {
      return { doc: loaded, projects: existing };
    }
  }
  const starter = createStarterDocument();
  const projects = saveProjectToLocal(starter);
  return { doc: starter, projects };
}

export interface CadStoreState {
  doc: CadDocument;
  past: CadDocument[];
  future: CadDocument[];
  savedProjects: ProjectSummary[];
  dirty: boolean;
  selectedFeatureId: string | null;
  hoveredFeatureId: string | null;
  featureStats: Record<string, GeometryStats>;
  validationIssues: ValidationIssue[];

  // Viewport & UI state
  theme: 'dark' | 'light';
  workspaceView: WorkspaceView;
  displayMode: DisplayMode;
  gizmoMode: GizmoMode;
  showGrid: boolean;
  showAxes: boolean;
  showDatumPlanes: boolean;
  showEdges: boolean;
  cameraProjection: 'perspective' | 'orthographic';
  cameraRequest: { preset: CameraPreset | 'fit-all'; nonce: number } | null;

  // Layout & panels
  leftTab: 'model' | 'history' | 'browser';
  bottomTab: 'console' | 'geometry' | 'validation';
  bottomCollapsed: boolean;
  isSketcherOpen: boolean;
  isSettingsOpen: boolean;
  isKernelModalOpen: boolean;

  logs: LogEntry[];

  // Actions
  log: (level: LogEntry['level'], source: string, message: string) => void;
  clearLogs: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  toggleTheme: () => void;
  setWorkspaceView: (view: WorkspaceView) => void;
  setLeftTab: (tab: 'model' | 'history' | 'browser') => void;
  setBottomTab: (tab: 'console' | 'geometry' | 'validation') => void;
  toggleBottomCollapsed: () => void;
  setDisplayMode: (mode: DisplayMode) => void;
  setGizmoMode: (mode: GizmoMode) => void;
  setShowGrid: (show: boolean) => void;
  setShowAxes: (show: boolean) => void;
  setShowDatumPlanes: (show: boolean) => void;
  setShowEdges: (show: boolean) => void;
  setCameraProjection: (proj: 'perspective' | 'orthographic') => void;
  requestCameraPreset: (preset: CameraPreset | 'fit-all') => void;
  setSketcherOpen: (open: boolean) => void;
  setSettingsOpen: (open: boolean) => void;
  setKernelModalOpen: (open: boolean) => void;

  // Selection & tree
  selectFeature: (id: string | null) => void;
  setHoveredFeature: (id: string | null) => void;
  toggleBodyExpanded: (bodyId: string) => void;
  toggleBodyVisible: (bodyId: string) => void;
  addBody: (name?: string) => void;

  // Modeling operations
  addPrimitive: (type: Exclude<FeatureType, 'extrude' | 'imported'>) => void;
  addExtrudeFeature: (name: string, sketch: CadSketchData) => void;
  updateFeature: (id: string, patch: Partial<CadFeature>, recordHistory?: boolean) => void;
  updateFeatureParams: (id: string, paramsPatch: Record<string, unknown>, recordHistory?: boolean) => void;
  commitTransform: (id: string, position: Vec3, rotation: Vec3) => void;
  deleteFeature: (id: string) => void;
  duplicateFeature: (id: string) => void;
  groundFeatureToFloor: (id: string) => void;
  centerFeatureOnOrigin: (id: string) => void;
  toggleFeatureVisibility: (id: string) => void;
  toggleFeatureSuppressed: (id: string) => void;
  toggleFeatureLocked: (id: string) => void;
  setFeatureMaterial: (id: string, materialId: string) => void;
  recomputeAll: () => void;

  // Document & project management
  updateDocumentMeta: (patch: Partial<Pick<CadDocument, 'name' | 'description' | 'units' | 'author' | 'revision'>>) => void;
  newBlankProject: (name?: string) => void;
  loadStarterProject: () => void;
  saveCurrentProject: () => void;
  openLocalProject: (projectId: string) => void;
  deleteLocalProject: (projectId: string) => void;
  downloadKcadFile: () => void;
  importFile: (file: File) => Promise<void>;
  exportStl: (binary?: boolean) => void;
  exportObj: () => void;
  exportGltf: () => Promise<void>;

  // History
  undo: () => void;
  redo: () => void;
}

const initial = loadInitialDocument();
const initialKernel = getActiveKernel().getCapabilities();
const initialStats = computeStatsMap(initial.doc);
const initialValidation = validateDocument(initial.doc);

export const useCadStore = create<CadStoreState>((set, get) => {
  const pushHistoryAndApply = (mutator: (draft: CadDocument) => void, logMsg?: string) => {
    const state = get();
    const snapshot = cloneDoc(state.doc);
    const next = cloneDoc(state.doc);
    mutator(next);
    next.updatedAt = new Date().toISOString();

    const nextStats = computeStatsMap(next);
    const nextIssues = validateDocument(next);
    const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), snapshot];

    set({
      doc: next,
      past: nextPast,
      future: [],
      dirty: true,
      featureStats: nextStats,
      validationIssues: nextIssues,
      logs: logMsg ? [...state.logs.slice(-199), makeLog('info', 'Model', logMsg)] : state.logs,
    });
  };

  return {
    doc: initial.doc,
    past: [],
    future: [],
    savedProjects: initial.projects,
    dirty: false,
    selectedFeatureId: initial.doc.features[1]?.id ?? initial.doc.features[0]?.id ?? null,
    hoveredFeatureId: null,
    featureStats: initialStats,
    validationIssues: initialValidation,

    theme: 'dark',
    workspaceView: 'editor',
    displayMode: 'shaded-edges',
    gizmoMode: 'translate',
    showGrid: true,
    showAxes: true,
    showDatumPlanes: false,
    showEdges: true,
    cameraProjection: initial.doc.camera.projection ?? 'perspective',
    cameraRequest: null,

    leftTab: 'model',
    bottomTab: 'console',
    bottomCollapsed: false,
    isSketcherOpen: false,
    isSettingsOpen: false,
    isKernelModalOpen: false,

    logs: [
      makeLog('info', 'Kernel', `${initialKernel.displayName} initialized (${initialKernel.version}).`),
      makeLog('warn', 'Kernel', 'Running temporary preview mesh kernel. OCCT WebAssembly is not linked in v0.1.'),
      makeLog('success', 'Project', `Loaded "${initial.doc.name}" (${initial.doc.features.length} features).`),
    ],

    log: (level, source, message) =>
      set((s) => ({ logs: [...s.logs.slice(-199), makeLog(level, source, message)] })),

    clearLogs: () => set({ logs: [] }),

    setTheme: (theme) => {
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', theme === 'dark');
      }
      set({ theme });
    },

    toggleTheme: () => {
      const next = get().theme === 'dark' ? 'light' : 'dark';
      get().setTheme(next);
    },

    setWorkspaceView: (workspaceView) => set({ workspaceView }),
    setLeftTab: (leftTab) => set({ leftTab }),
    setBottomTab: (bottomTab) => set({ bottomTab, bottomCollapsed: false }),
    toggleBottomCollapsed: () => set((s) => ({ bottomCollapsed: !s.bottomCollapsed })),
    setDisplayMode: (displayMode) => set({ displayMode }),
    setGizmoMode: (gizmoMode) => set({ gizmoMode }),
    setShowGrid: (showGrid) => set({ showGrid }),
    setShowAxes: (showAxes) => set({ showAxes }),
    setShowDatumPlanes: (showDatumPlanes) => set({ showDatumPlanes }),
    setShowEdges: (showEdges) => set({ showEdges }),

    setCameraProjection: (cameraProjection) =>
      set((s) => ({
        cameraProjection,
        doc: { ...s.doc, camera: { ...s.doc.camera, projection: cameraProjection } },
      })),

    requestCameraPreset: (preset) =>
      set((s) => ({
        cameraRequest: { preset, nonce: (s.cameraRequest?.nonce ?? 0) + 1 },
      })),

    setSketcherOpen: (isSketcherOpen) => set({ isSketcherOpen }),
    setSettingsOpen: (isSettingsOpen) => set({ isSettingsOpen }),
    setKernelModalOpen: (isKernelModalOpen) => set({ isKernelModalOpen }),

    selectFeature: (selectedFeatureId) => set({ selectedFeatureId }),
    setHoveredFeature: (hoveredFeatureId) => set({ hoveredFeatureId }),

    toggleBodyExpanded: (bodyId) =>
      set((s) => ({
        doc: {
          ...s.doc,
          bodies: s.doc.bodies.map((b) => (b.id === bodyId ? { ...b, expanded: !b.expanded } : b)),
        },
      })),

    toggleBodyVisible: (bodyId) =>
      pushHistoryAndApply((draft) => {
        const body = draft.bodies.find((b) => b.id === bodyId);
        if (body) body.visible = !body.visible;
      }),

    addBody: (name) =>
      pushHistoryAndApply((draft) => {
        const idx = draft.bodies.length + 1;
        draft.bodies.push({
          id: createId('body'),
          name: name ?? `Body${String(idx).padStart(3, '0')}`,
          visible: true,
          expanded: true,
        });
      }, 'Created new part body.'),

    addPrimitive: (type) => {
      const state = get();
      const targetBodyId = state.doc.bodies[0]?.id ?? 'body_main';
      const count = state.doc.features.filter((f) => f.type === type).length + 1;
      const spec = defaultFeatureParams(type);
      const id = createId(type);
      const offsetX = ((state.doc.features.length % 4) - 1.5) * 28;
      const offsetZ = Math.floor(state.doc.features.length / 4) * 28;
      const now = new Date().toISOString();

      const newFeature: CadFeature = {
        id,
        name: `${spec.label}${String(count).padStart(3, '0')}`,
        type,
        parentBodyId: targetBodyId,
        params: spec.params,
        position: [Math.round(offsetX), spec.yOffset, Math.round(offsetZ)],
        rotation: [0, 0, 0],
        materialId: spec.materialId,
        color: spec.color,
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: [],
        validity: 'valid',
        recomputeStatus: 'recomputed',
        createdAt: now,
        updatedAt: now,
      };

      pushHistoryAndApply((draft) => {
        if (!draft.bodies.some((b) => b.id === targetBodyId)) {
          draft.bodies.push({ id: targetBodyId, name: 'Body001', visible: true, expanded: true });
        }
        draft.features.push(newFeature);
      }, `Added ${newFeature.name} (preview ${type} solid).`);

      set({ selectedFeatureId: id });
    },

    addExtrudeFeature: (name, sketch) => {
      const state = get();
      const targetBodyId = state.doc.bodies[0]?.id ?? 'body_main';
      const id = createId('extrude');
      const now = new Date().toISOString();
      const feature: CadFeature = {
        id,
        name: name.trim() || `Extrude${String(state.doc.features.filter((f) => f.type === 'extrude').length + 1).padStart(3, '0')}`,
        type: 'extrude',
        parentBodyId: targetBodyId,
        params: sketch,
        position: [0, sketch.centered ? sketch.depth / 2 : 0, 0],
        rotation: [0, 0, 0],
        materialId: 'anodized-teal',
        color: '#0e9f8e',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: [],
        validity: 'valid',
        recomputeStatus: 'recomputed',
        createdAt: now,
        updatedAt: now,
      };

      pushHistoryAndApply((draft) => {
        draft.features.push(feature);
      }, `Extruded 2D sketch "${feature.name}" (${sketch.depth} mm on ${sketch.plane} plane).`);

      set({ selectedFeatureId: id, isSketcherOpen: false });
    },

    updateFeature: (id, patch, recordHistory = true) => {
      if (recordHistory) {
        pushHistoryAndApply((draft) => {
          const f = draft.features.find((item) => item.id === id);
          if (f) {
            Object.assign(f, patch);
            f.updatedAt = new Date().toISOString();
            f.recomputeStatus = 'recomputed';
          }
        });
      } else {
        const state = get();
        const next = cloneDoc(state.doc);
        const f = next.features.find((item) => item.id === id);
        if (!f) return;
        Object.assign(f, patch);
        f.updatedAt = new Date().toISOString();
        set({
          doc: next,
          dirty: true,
          featureStats: computeStatsMap(next),
          validationIssues: validateDocument(next),
        });
      }
    },

    updateFeatureParams: (id, paramsPatch, recordHistory = true) => {
      if (recordHistory) {
        pushHistoryAndApply((draft) => {
          const f = draft.features.find((item) => item.id === id);
          if (f) {
            f.params = { ...(f.params as unknown as Record<string, unknown>), ...paramsPatch } as unknown as FeatureParams;
            f.updatedAt = new Date().toISOString();
            f.recomputeStatus = 'recomputed';
          }
        });
      } else {
        const state = get();
        const next = cloneDoc(state.doc);
        const f = next.features.find((item) => item.id === id);
        if (!f) return;
        f.params = { ...(f.params as unknown as Record<string, unknown>), ...paramsPatch } as unknown as FeatureParams;
        f.updatedAt = new Date().toISOString();
        set({
          doc: next,
          dirty: true,
          featureStats: computeStatsMap(next),
          validationIssues: validateDocument(next),
        });
      }
    },

    commitTransform: (id, position, rotation) => {
      const round2 = (n: number) => Math.round(n * 100) / 100;
      const pos: Vec3 = [round2(position[0]), round2(position[1]), round2(position[2])];
      const rot: Vec3 = [round2(rotation[0]), round2(rotation[1]), round2(rotation[2])];
      pushHistoryAndApply((draft) => {
        const f = draft.features.find((item) => item.id === id);
        if (f && !f.locked) {
          f.position = pos;
          f.rotation = rot;
          f.updatedAt = new Date().toISOString();
        }
      });
    },

    deleteFeature: (id) => {
      const target = get().doc.features.find((f) => f.id === id);
      if (!target) return;
      pushHistoryAndApply((draft) => {
        draft.features = draft.features.filter((f) => f.id !== id);
        for (const f of draft.features) {
          f.dependsOn = f.dependsOn.filter((dep) => dep !== id);
        }
      }, `Deleted feature "${target.name}".`);
      set((s) => ({
        selectedFeatureId: s.selectedFeatureId === id ? s.doc.features[0]?.id ?? null : s.selectedFeatureId,
      }));
    },

    duplicateFeature: (id) => {
      const src = get().doc.features.find((f) => f.id === id);
      if (!src) return;
      const copyId = createId(src.type);
      const now = new Date().toISOString();
      const copy: CadFeature = {
        ...(JSON.parse(JSON.stringify(src)) as CadFeature),
        id: copyId,
        name: `${src.name}_Copy`,
        position: [src.position[0] + 24, src.position[1], src.position[2] + 24],
        locked: false,
        createdAt: now,
        updatedAt: now,
      };
      pushHistoryAndApply((draft) => {
        draft.features.push(copy);
      }, `Duplicated "${src.name}" as "${copy.name}".`);
      set({ selectedFeatureId: copyId });
    },

    groundFeatureToFloor: (id) => {
      const state = get();
      const f = state.doc.features.find((item) => item.id === id);
      const stats = state.featureStats[id];
      if (!f || !stats) return;
      const minYLocal = stats.boundingBox.min[1];
      const nextY = Math.round(-minYLocal * 100) / 100;
      pushHistoryAndApply((draft) => {
        const item = draft.features.find((x) => x.id === id);
        if (item) item.position = [item.position[0], nextY, item.position[2]];
      }, `Grounded "${f.name}" to Y = 0 mm plane.`);
    },

    centerFeatureOnOrigin: (id) => {
      const f = get().doc.features.find((item) => item.id === id);
      if (!f) return;
      pushHistoryAndApply((draft) => {
        const item = draft.features.find((x) => x.id === id);
        if (item) item.position = [0, item.position[1], 0];
      }, `Centered "${f.name}" on X=0, Z=0.`);
    },

    toggleFeatureVisibility: (id) =>
      pushHistoryAndApply((draft) => {
        const f = draft.features.find((item) => item.id === id);
        if (f) f.visible = !f.visible;
      }),

    toggleFeatureSuppressed: (id) => {
      const target = get().doc.features.find((item) => item.id === id);
      if (!target) return;
      pushHistoryAndApply((draft) => {
        const f = draft.features.find((item) => item.id === id);
        if (f) f.suppressed = !f.suppressed;
      }, `${target.suppressed ? 'Unsuppressed' : 'Suppressed'} feature "${target.name}".`);
    },

    toggleFeatureLocked: (id) =>
      pushHistoryAndApply((draft) => {
        const f = draft.features.find((item) => item.id === id);
        if (f) f.locked = !f.locked;
      }),

    setFeatureMaterial: (id, materialId) => {
      const mat = getMaterialById(materialId);
      pushHistoryAndApply((draft) => {
        const f = draft.features.find((item) => item.id === id);
        if (f) {
          f.materialId = mat.id;
          f.color = mat.color;
        }
      }, `Assigned material "${mat.name}" (${mat.densityGcm3} g/cm³).`);
    },

    recomputeAll: () => {
      const state = get();
      const nextStats = computeStatsMap(state.doc);
      const nextIssues = validateDocument(state.doc);
      set({
        featureStats: nextStats,
        validationIssues: nextIssues,
        logs: [
          ...state.logs.slice(-199),
          makeLog(
            nextIssues.some((i) => i.severity === 'error') ? 'warn' : 'success',
            'Recompute',
            `Recomputed ${state.doc.features.length} feature(s). Issues: ${nextIssues.length}.`,
          ),
        ],
      });
    },

    updateDocumentMeta: (patch) =>
      set((s) => ({
        doc: { ...s.doc, ...patch, updatedAt: new Date().toISOString() },
        dirty: true,
      })),

    newBlankProject: (name) => {
      const doc = createBlankDocument(name ?? 'Untitled Part');
      const projects = saveProjectToLocal(doc);
      set((s) => ({
        doc,
        past: [],
        future: [],
        savedProjects: projects,
        dirty: false,
        selectedFeatureId: null,
        featureStats: {},
        validationIssues: [],
        workspaceView: 'editor',
        logs: [...s.logs.slice(-199), makeLog('success', 'Project', `Created new project "${doc.name}".`)],
      }));
      get().requestCameraPreset('iso');
    },

    loadStarterProject: () => {
      const doc = createStarterDocument();
      const projects = saveProjectToLocal(doc);
      set((s) => ({
        doc,
        past: [],
        future: [],
        savedProjects: projects,
        dirty: false,
        selectedFeatureId: doc.features[1]?.id ?? null,
        featureStats: computeStatsMap(doc),
        validationIssues: validateDocument(doc),
        workspaceView: 'editor',
        logs: [...s.logs.slice(-199), makeLog('success', 'Project', `Loaded starter assembly "${doc.name}".`)],
      }));
      get().requestCameraPreset('iso');
    },

    saveCurrentProject: () => {
      const doc = get().doc;
      const projects = saveProjectToLocal(doc);
      set((s) => ({
        savedProjects: projects,
        dirty: false,
        logs: [...s.logs.slice(-199), makeLog('success', 'Save', `Saved "${doc.name}" to local workspace storage.`)],
      }));
    },

    openLocalProject: (projectId) => {
      const loaded = loadProjectFromLocal(projectId);
      if (!loaded) {
        get().log('error', 'Project', `Could not load project ${projectId} from local storage.`);
        return;
      }
      set((s) => ({
        doc: loaded,
        past: [],
        future: [],
        dirty: false,
        selectedFeatureId: loaded.features[0]?.id ?? null,
        featureStats: computeStatsMap(loaded),
        validationIssues: validateDocument(loaded),
        cameraProjection: loaded.camera.projection ?? 'perspective',
        workspaceView: 'editor',
        logs: [...s.logs.slice(-199), makeLog('success', 'Project', `Opened "${loaded.name}".`)],
      }));
      get().requestCameraPreset('fit-all');
    },

    deleteLocalProject: (projectId) => {
      const nextList = deleteProjectFromLocal(projectId);
      set((s) => ({
        savedProjects: nextList,
        logs: [...s.logs.slice(-199), makeLog('info', 'Project', `Removed project from local browser storage.`)],
      }));
    },

    downloadKcadFile: () => {
      const doc = get().doc;
      const json = serializeKcad(doc);
      triggerDownload(new Blob([json], { type: 'application/json' }), `${sanitizeFilename(doc.name)}.kcad`);
      get().saveCurrentProject();
      get().log('success', 'Export', `Downloaded native project "${sanitizeFilename(doc.name)}.kcad".`);
    },

    importFile: async (file) => {
      const ext = file.name.split('.').pop()?.toLowerCase();
      try {
        if (ext === 'kcad' || ext === 'json') {
          const text = await file.text();
          const parsed = parseKcad(text);
          const projects = saveProjectToLocal(parsed);
          set((s) => ({
            doc: parsed,
            past: [],
            future: [],
            savedProjects: projects,
            dirty: false,
            selectedFeatureId: parsed.features[0]?.id ?? null,
            featureStats: computeStatsMap(parsed),
            validationIssues: validateDocument(parsed),
            workspaceView: 'editor',
            logs: [...s.logs.slice(-199), makeLog('success', 'Import', `Opened native project "${parsed.name}" (${parsed.features.length} features).`)],
          }));
          get().requestCameraPreset('fit-all');
          return;
        }

        if (ext === 'step' || ext === 'stp' || ext === 'iges' || ext === 'igs') {
          get().log(
            'warn',
            'Import',
            `Exact ${ext.toUpperCase()} import requires the OCCT WebAssembly kernel or backend CAD service (not loaded in v0.1 preview).`,
          );
          return;
        }

        const meshData: ImportedMeshData = await parseImportedMeshFile(file);
        const targetBodyId = get().doc.bodies[0]?.id ?? 'body_main';
        const id = createId('imported');
        const now = new Date().toISOString();
        const feature: CadFeature = {
          id,
          name: file.name.replace(/\.[^.]+$/, ''),
          type: 'imported',
          parentBodyId: targetBodyId,
          params: meshData,
          position: [0, 20, 0],
          rotation: [0, 0, 0],
          materialId: 'al-6061',
          color: '#9aa5b4',
          visible: true,
          suppressed: false,
          locked: false,
          dependsOn: [],
          validity: 'valid',
          recomputeStatus: 'recomputed',
          createdAt: now,
          updatedAt: now,
        };
        pushHistoryAndApply((draft) => {
          draft.features.push(feature);
        }, `Imported ${meshData.format.toUpperCase()} mesh "${file.name}" (${Math.floor(meshData.positions.length / 9)} triangles).`);
        set({ selectedFeatureId: id, workspaceView: 'editor' });
        get().requestCameraPreset('fit-all');
      } catch (err) {
        get().log('error', 'Import', err instanceof Error ? err.message : 'Failed to import file.');
      }
    },

    exportStl: (binary = true) => {
      try {
        exportDocumentStl(get().doc, binary);
        get().log('success', 'Export', `Exported ${binary ? 'binary' : 'ASCII'} STL mesh.`);
      } catch (err) {
        get().log('error', 'Export', err instanceof Error ? err.message : 'STL export failed.');
      }
    },

    exportObj: () => {
      try {
        exportDocumentObj(get().doc);
        get().log('success', 'Export', 'Exported Wavefront OBJ mesh.');
      } catch (err) {
        get().log('error', 'Export', err instanceof Error ? err.message : 'OBJ export failed.');
      }
    },

    exportGltf: async () => {
      try {
        await exportDocumentGltf(get().doc);
        get().log('success', 'Export', 'Exported GLTF 2.0 scene.');
      } catch (err) {
        get().log('error', 'Export', err instanceof Error ? err.message : 'GLTF export failed.');
      }
    },

    undo: () => {
      const state = get();
      if (state.past.length === 0) return;
      const previous = state.past[state.past.length - 1];
      const nextPast = state.past.slice(0, -1);
      const nextFuture = [cloneDoc(state.doc), ...state.future.slice(0, MAX_HISTORY - 1)];
      set({
        doc: previous,
        past: nextPast,
        future: nextFuture,
        dirty: true,
        featureStats: computeStatsMap(previous),
        validationIssues: validateDocument(previous),
        logs: [...state.logs.slice(-199), makeLog('info', 'History', 'Undid last command.')],
      });
    },

    redo: () => {
      const state = get();
      if (state.future.length === 0) return;
      const nextDoc = state.future[0];
      const nextFuture = state.future.slice(1);
      const nextPast = [...state.past.slice(-(MAX_HISTORY - 1)), cloneDoc(state.doc)];
      set({
        doc: nextDoc,
        past: nextPast,
        future: nextFuture,
        dirty: true,
        featureStats: computeStatsMap(nextDoc),
        validationIssues: validateDocument(nextDoc),
        logs: [...state.logs.slice(-199), makeLog('info', 'History', 'Redid command.')],
      });
    },
  };
});
