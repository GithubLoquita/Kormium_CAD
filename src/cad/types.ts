import type * as THREE from 'three';

export type Vec3 = [number, number, number];

export type FeatureType =
  | 'box'
  | 'cylinder'
  | 'sphere'
  | 'cone'
  | 'torus'
  | 'wedge'
  | 'extrude'
  | 'imported';

export type SketchShapeKind = 'rectangle' | 'circle' | 'polygon';

export interface SketchEntity2D {
  id: string;
  kind: SketchShapeKind;
  name: string;
  /** Center X in sketch plane (mm) */
  cx: number;
  /** Center Y in sketch plane (mm) */
  cy: number;
  /** Width for rectangle (mm) */
  width?: number;
  /** Height for rectangle (mm) */
  height?: number;
  /** Radius for circle or polygon circumradius (mm) */
  radius?: number;
  /** Number of sides for polygon */
  sides?: number;
  /** Optional custom vertices for freeform/polyline closed loops */
  points?: [number, number][];
  /** If true, treated as an inner cutout hole when extruding */
  isHole?: boolean;
  /** Simple 2D sketch constraints metadata */
  constraints?: SketchConstraint2D[];
}

export type SketchConstraintType =
  | 'horizontal'
  | 'vertical'
  | 'equal'
  | 'fixed'
  | 'dimension';

export interface SketchConstraint2D {
  id: string;
  type: SketchConstraintType;
  targetEntityId: string;
  label: string;
  value?: number;
}

export type SketchPlane = 'XZ' | 'XY' | 'YZ';

export interface CadSketchData {
  plane: SketchPlane;
  entities: SketchEntity2D[];
  depth: number;
  bevelEnabled: boolean;
  bevelSize: number;
  centered: boolean;
}

export interface BoxParams {
  width: number;
  height: number;
  depth: number;
  bevel?: number;
}

export interface CylinderParams {
  radiusTop: number;
  radiusBottom: number;
  height: number;
  segments: number;
}

export interface SphereParams {
  radius: number;
  widthSegments: number;
  heightSegments: number;
}

export interface ConeParams {
  radius: number;
  height: number;
  segments: number;
}

export interface TorusParams {
  majorRadius: number;
  tubeRadius: number;
  radialSegments: number;
  tubularSegments: number;
}

export interface WedgeParams {
  width: number;
  height: number;
  depth: number;
}

export interface ImportedMeshData {
  format: 'stl' | 'obj';
  sourceFileName: string;
  /** Serialized flat vertex positions (mm) for local .kcad round-tripping */
  positions: number[];
  /** Optional flat normals */
  normals?: number[];
}

export type FeatureParams =
  | BoxParams
  | CylinderParams
  | SphereParams
  | ConeParams
  | TorusParams
  | WedgeParams
  | CadSketchData
  | ImportedMeshData;

export interface CadMaterialSpec {
  id: string;
  name: string;
  category: 'metal' | 'polymer' | 'finish' | 'optical';
  /** Physical density in g/cm^3 for mass calculation */
  densityGcm3: number;
  color: string;
  metalness: number;
  roughness: number;
  opacity?: number;
  clearcoat?: number;
  notes?: string;
}

export interface GeometryStats {
  boundingBox: {
    min: Vec3;
    max: Vec3;
    size: Vec3;
  };
  /** Approximate enclosed volume in mm^3 */
  volumeMm3: number;
  /** Volume converted to cm^3 */
  volumeCm3: number;
  /** Surface area in mm^2 */
  surfaceAreaMm2: number;
  /** Estimated mass in grams using material density */
  massGrams: number;
  triangleCount: number;
  vertexCount: number;
  isWatertightApprox: boolean;
}

export type ValidityState = 'valid' | 'warning' | 'error';
export type RecomputeStatus = 'clean' | 'dirty' | 'recomputed' | 'failed';

export interface CadFeature {
  id: string;
  name: string;
  type: FeatureType;
  parentBodyId: string;
  params: FeatureParams;
  position: Vec3;
  /** Euler rotation in degrees [rx, ry, rz] */
  rotation: Vec3;
  materialId: string;
  /** Optional color override (hex string) */
  color: string;
  visible: boolean;
  suppressed: boolean;
  locked: boolean;
  dependsOn: string[];
  validity: ValidityState;
  recomputeStatus: RecomputeStatus;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CadBody {
  id: string;
  name: string;
  visible: boolean;
  expanded: boolean;
}

export interface CameraConfig {
  projection: 'perspective' | 'orthographic';
  position: Vec3;
  target: Vec3;
  orthoZoom: number;
}

export interface CadDocument {
  schemaVersion: '0.1.0';
  id: string;
  name: string;
  description: string;
  units: 'mm' | 'cm' | 'm' | 'in';
  bodies: CadBody[];
  features: CadFeature[];
  camera: CameraConfig;
  createdAt: string;
  updatedAt: string;
  author: string;
  revision: string;
  thumbnailDataUrl?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  description: string;
  featureCount: number;
  updatedAt: string;
  createdAt: string;
  revision: string;
  thumbnailDataUrl?: string;
}

export interface KernelCapabilities {
  engineId: 'preview-three-demo' | 'occt-wasm' | 'occt-remote-api';
  displayName: string;
  version: string;
  isExactBrep: boolean;
  supportsStepExchange: boolean;
  supportsIgesExchange: boolean;
  supportsStlExchange: boolean;
  supportsObjExchange: boolean;
  supportsGltfExchange: boolean;
  supportsExactBooleans: boolean;
  supportsFilletChamfer: boolean;
  statusLabel: string;
  disclaimer: string;
}

export interface KernelGeometryResult {
  featureId: string;
  geometry: THREE.BufferGeometry;
  stats: GeometryStats;
  warnings: string[];
}

export interface ValidationIssue {
  id: string;
  featureId?: string;
  featureName?: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
}

export type DisplayMode = 'shaded-edges' | 'shaded' | 'wireframe' | 'xray';
export type GizmoMode = 'none' | 'translate' | 'rotate';
export type WorkspaceView = 'editor' | 'drawing' | 'projects';
export type CameraPreset = 'iso' | 'front' | 'top' | 'right' | 'back' | 'left' | 'bottom';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'success';
  source: string;
  message: string;
}

export interface CadKernelAdapter {
  getCapabilities(): KernelCapabilities;
  buildFeatureGeometry(feature: CadFeature): KernelGeometryResult;
  computeGeometryStats(geometry: THREE.BufferGeometry, materialDensityGcm3: number): GeometryStats;
  validateFeatureParams(feature: CadFeature): ValidationIssue[];
}
