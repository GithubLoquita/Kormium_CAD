import type { CadDocument, CadFeature, ValidationIssue } from './types';
import { getActiveKernel } from './kernelAdapter';

/**
 * Computes a topological recompute order for parametric features based on `dependsOn`.
 * Reports cyclic dependencies without crashing the workspace.
 */
export function computeTopologicalOrder(features: CadFeature[]): {
  order: CadFeature[];
  cycles: string[];
} {
  const byId = new Map<string, CadFeature>();
  for (const f of features) byId.set(f.id, f);

  const visited = new Set<string>();
  const visiting = new Set<string>();
  const order: CadFeature[] = [];
  const cycles: string[] = [];

  const visit = (feature: CadFeature) => {
    if (visited.has(feature.id)) return;
    if (visiting.has(feature.id)) {
      cycles.push(feature.name);
      return;
    }
    visiting.add(feature.id);
    for (const depId of feature.dependsOn) {
      const dep = byId.get(depId);
      if (dep) visit(dep);
    }
    visiting.delete(feature.id);
    visited.add(feature.id);
    order.push(feature);
  };

  for (const f of features) {
    visit(f);
  }

  return { order, cycles };
}

export function validateDocument(doc: CadDocument): ValidationIssue[] {
  const kernel = getActiveKernel();
  const issues: ValidationIssue[] = [];
  const { cycles } = computeTopologicalOrder(doc.features);

  for (const name of cycles) {
    issues.push({
      id: `cycle-${name}`,
      severity: 'error',
      message: `Circular dependency detected involving feature "${name}".`,
    });
  }

  const featureIds = new Set(doc.features.map((f) => f.id));
  for (const feature of doc.features) {
    if (feature.suppressed) continue;
    for (const depId of feature.dependsOn) {
      if (!featureIds.has(depId)) {
        issues.push({
          id: `missing-dep-${feature.id}-${depId}`,
          featureId: feature.id,
          featureName: feature.name,
          severity: 'warning',
          message: `Missing upstream dependency reference (${depId}).`,
        });
      }
    }
    issues.push(...kernel.validateFeatureParams(feature));
  }

  return issues;
}

export function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}_${Date.now().toString(36).slice(-4)}`;
}

export function createBlankDocument(name = 'Untitled Part'): CadDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: '0.1.0',
    id: createId('proj'),
    name,
    description: 'Blank parametric part document',
    units: 'mm',
    bodies: [
      {
        id: 'body_main',
        name: 'Body001',
        visible: true,
        expanded: true,
      },
    ],
    features: [],
    camera: {
      projection: 'perspective',
      position: [135, 105, 145],
      target: [0, 20, 0],
      orthoZoom: 2.2,
    },
    createdAt: now,
    updatedAt: now,
    author: 'Mechanical Engineer',
    revision: 'A',
  };
}

/**
 * Creates a realistic starter mechanical assembly made strictly from editable
 * parametric primitives and a 2D sketch extrusion so every item in the model
 * tree can be inspected, modified, suppressed, duplicated, deleted, or exported.
 */
export function createStarterDocument(): CadDocument {
  const now = new Date().toISOString();
  return {
    schemaVersion: '0.1.0',
    id: 'proj_starter_bracket',
    name: 'Flanged Bearing Bracket',
    description: 'Starter mechanical assembly built from editable KRONIUM CAD v0.1 features',
    units: 'mm',
    bodies: [
      {
        id: 'body_main',
        name: 'Housing Body',
        visible: true,
        expanded: true,
      },
      {
        id: 'body_hardware',
        name: 'Shaft & Seal',
        visible: true,
        expanded: true,
      },
    ],
    features: [
      {
        id: 'feat_base_plate',
        name: 'BasePlate001',
        type: 'box',
        parentBodyId: 'body_main',
        params: { width: 140, height: 14, depth: 96, bevel: 6 },
        position: [0, 7, 0],
        rotation: [0, 0, 0],
        materialId: 'al-6061',
        color: '#8f9cab',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: [],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_vertical_web',
        name: 'FlangeWeb001',
        type: 'extrude',
        parentBodyId: 'body_main',
        params: {
          plane: 'XY',
          depth: 18,
          centered: true,
          bevelEnabled: true,
          bevelSize: 1.2,
          entities: [
            {
              id: 'sk_outer_flange',
              kind: 'rectangle',
              name: 'OuterProfile',
              cx: 0,
              cy: 0,
              width: 84,
              height: 68,
            },
            {
              id: 'sk_bore_hole',
              kind: 'circle',
              name: 'MainBore',
              cx: 0,
              cy: 4,
              radius: 19,
              isHole: true,
            },
          ],
        },
        position: [0, 48, 0],
        rotation: [0, 0, 0],
        materialId: 'anodized-blue',
        color: '#3165c4',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_gusset_left',
        name: 'RibGusset_L',
        type: 'wedge',
        parentBodyId: 'body_main',
        params: { width: 28, height: 48, depth: 12 },
        position: [-56, 38, 0],
        rotation: [0, 180, 0],
        materialId: 'al-6061',
        color: '#7c8999',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate', 'feat_vertical_web'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_gusset_right',
        name: 'RibGusset_R',
        type: 'wedge',
        parentBodyId: 'body_main',
        params: { width: 28, height: 48, depth: 12 },
        position: [56, 38, 0],
        rotation: [0, 0, 0],
        materialId: 'al-6061',
        color: '#7c8999',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate', 'feat_vertical_web'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_shaft_collar',
        name: 'BearingCollar001',
        type: 'cylinder',
        parentBodyId: 'body_hardware',
        params: { radiusTop: 18, radiusBottom: 18, height: 64, segments: 56 },
        position: [0, 52, 0],
        rotation: [90, 0, 0],
        materialId: 'brass-c360',
        color: '#c9a24b',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_vertical_web'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_oring_seal',
        name: 'ORingSeal001',
        type: 'torus',
        parentBodyId: 'body_hardware',
        params: { majorRadius: 21, tubeRadius: 3.2, radialSegments: 24, tubularSegments: 64 },
        position: [0, 52, 16],
        rotation: [90, 0, 0],
        materialId: 'nitrile-rubber',
        color: '#1e242b',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_shaft_collar'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_bolt_fl',
        name: 'AnchorBoss_FL',
        type: 'cylinder',
        parentBodyId: 'body_hardware',
        params: { radiusTop: 6.5, radiusBottom: 6.5, height: 10, segments: 32 },
        position: [-54, 19, 32],
        rotation: [0, 0, 0],
        materialId: 'steel-304',
        color: '#c4cbd4',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_bolt_fr',
        name: 'AnchorBoss_FR',
        type: 'cylinder',
        parentBodyId: 'body_hardware',
        params: { radiusTop: 6.5, radiusBottom: 6.5, height: 10, segments: 32 },
        position: [54, 19, 32],
        rotation: [0, 0, 0],
        materialId: 'steel-304',
        color: '#c4cbd4',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_bolt_rl',
        name: 'AnchorBoss_RL',
        type: 'cylinder',
        parentBodyId: 'body_hardware',
        params: { radiusTop: 6.5, radiusBottom: 6.5, height: 10, segments: 32 },
        position: [-54, 19, -32],
        rotation: [0, 0, 0],
        materialId: 'steel-304',
        color: '#c4cbd4',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'feat_bolt_rr',
        name: 'AnchorBoss_RR',
        type: 'cylinder',
        parentBodyId: 'body_hardware',
        params: { radiusTop: 6.5, radiusBottom: 6.5, height: 10, segments: 32 },
        position: [54, 19, -32],
        rotation: [0, 0, 0],
        materialId: 'steel-304',
        color: '#c4cbd4',
        visible: true,
        suppressed: false,
        locked: false,
        dependsOn: ['feat_base_plate'],
        validity: 'valid',
        recomputeStatus: 'clean',
        createdAt: now,
        updatedAt: now,
      },
    ],
    camera: {
      projection: 'perspective',
      position: [155, 118, 170],
      target: [0, 32, 0],
      orthoZoom: 1.9,
    },
    createdAt: now,
    updatedAt: now,
    author: 'KRONIUM Engineering',
    revision: 'A',
  };
}
