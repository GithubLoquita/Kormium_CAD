import React from 'react';
import {
  AlignCenterHorizontal,
  ArrowDownToLine,
  Copy,
  PauseCircle,
  Trash2,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { MATERIAL_LIBRARY, getMaterialById } from '../cad/materials';
import type {
  BoxParams,
  CadSketchData,
  ConeParams,
  CylinderParams,
  ImportedMeshData,
  SphereParams,
  TorusParams,
  WedgeParams,
} from '../cad/types';

interface NumericFieldProps {
  label: string;
  value: number;
  unit?: string;
  step?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (val: number) => void;
}

const NumericField: React.FC<NumericFieldProps> = ({
  label,
  value,
  unit,
  step = 1,
  min,
  max,
  disabled,
  onChange,
}) => {
  const handle = (raw: string) => {
    const parsed = parseFloat(raw);
    if (!Number.isFinite(parsed)) return;
    let v = parsed;
    if (min !== undefined) v = Math.max(min, v);
    if (max !== undefined) v = Math.min(max, v);
    onChange(v);
  };

  return (
    <label className="flex flex-col gap-1">
      <span className="k-text-faint flex items-center justify-between text-[10px] font-medium">
        <span>{label}</span>
        {unit && <span className="opacity-70">{unit}</span>}
      </span>
      <input
        type="number"
        step={step}
        min={min}
        max={max}
        disabled={disabled}
        value={Number.isFinite(value) ? Number(value.toFixed(2)) : 0}
        onChange={(e) => handle(e.target.value)}
        className="k-panel k-border k-text font-mono-num h-7 w-full rounded border px-2 text-xs transition-colors disabled:opacity-45"
      />
    </label>
  );
};

const QUICK_COLORS = [
  '#8f9cab',
  '#b8c0c8',
  '#3165c4',
  '#0e9f8e',
  '#c9a24b',
  '#d97706',
  '#dc2626',
  '#252930',
];

export const RightPropertiesPanel: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const selectedFeatureId = useCadStore((s) => s.selectedFeatureId);
  const featureStats = useCadStore((s) => s.featureStats);

  const updateFeature = useCadStore((s) => s.updateFeature);
  const updateFeatureParams = useCadStore((s) => s.updateFeatureParams);
  const setFeatureMaterial = useCadStore((s) => s.setFeatureMaterial);
  const groundFeatureToFloor = useCadStore((s) => s.groundFeatureToFloor);
  const centerFeatureOnOrigin = useCadStore((s) => s.centerFeatureOnOrigin);
  const duplicateFeature = useCadStore((s) => s.duplicateFeature);
  const deleteFeature = useCadStore((s) => s.deleteFeature);
  const toggleFeatureSuppressed = useCadStore((s) => s.toggleFeatureSuppressed);

  const feature = selectedFeatureId
    ? doc.features.find((f) => f.id === selectedFeatureId) ?? null
    : null;

  if (!feature) {
    // Document summary inspector when nothing is selected
    const totalVolCm3 = Object.values(featureStats).reduce((a, s) => a + s.volumeCm3, 0);
    const totalMassG = Object.values(featureStats).reduce((a, s) => a + s.massGrams, 0);
    const totalTris = Object.values(featureStats).reduce((a, s) => a + s.triangleCount, 0);

    return (
      <aside className="k-sidebar k-border flex h-full w-full flex-col border-l select-none">
        <div className="k-border flex shrink-0 items-center justify-between border-b px-3 py-2.5">
          <span className="k-text text-xs font-semibold">Document Properties</span>
          <span className="font-mono-num k-text-faint text-[10px]">v{doc.schemaVersion}</span>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-3 text-xs">
          <div>
            <div className="k-text-faint mb-1 text-[10px] font-medium">Project Name</div>
            <div className="k-text font-medium">{doc.name}</div>
          </div>
          <div className="k-border-subtle border-t pt-3">
            <div className="k-text-faint mb-2 text-[10px] font-medium">Model Summary</div>
            <dl className="space-y-1.5 font-mono-num text-[11px]">
              <div className="flex justify-between">
                <dt className="k-text-muted">Bodies</dt>
                <dd className="k-text">{doc.bodies.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-muted">Features</dt>
                <dd className="k-text">{doc.features.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-muted">Units</dt>
                <dd className="k-text">{doc.units}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-muted">Est. Volume</dt>
                <dd className="k-text">{totalVolCm3.toFixed(2)} cm³</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-muted">Est. Mass</dt>
                <dd className="k-text">{totalMassG.toFixed(1)} g</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-muted">Mesh Triangles</dt>
                <dd className="k-text">{totalTris.toLocaleString()}</dd>
              </div>
            </dl>
          </div>
          <p className="k-text-faint border-t k-border-subtle pt-3 text-[11px] leading-relaxed">
            Select any solid in the viewport or Model Tree to edit dimensions, material, transform, and physical properties.
          </p>
        </div>
      </aside>
    );
  }

  const stats = featureStats[feature.id];
  const matSpec = getMaterialById(feature.materialId);

  return (
    <aside className="k-sidebar k-border flex h-full w-full flex-col border-l select-none">
      {/* Header */}
      <div className="k-border flex shrink-0 items-center justify-between border-b px-3 py-2.5">
        <span className="k-text text-xs font-semibold">Object Properties</span>
        <span className="k-text-faint text-[11px] capitalize">{feature.type}</span>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
        {/* Identity */}
        <section className="space-y-2">
          <label className="flex flex-col gap-1">
            <span className="k-text-faint text-[10px] font-medium">Name</span>
            <input
              value={feature.name}
              onChange={(e) => updateFeature(feature.id, { name: e.target.value }, false)}
              className="k-panel k-border k-text h-7 rounded border px-2 text-xs font-medium"
            />
          </label>
          <div className="flex items-center gap-1 pt-0.5">
            <button
              onClick={() => groundFeatureToFloor(feature.id)}
              className="k-hover k-border k-text-muted hover:k-text flex flex-1 items-center justify-center gap-1 rounded border py-1 text-[10px] font-medium"
              title="Set bottom face flush with Y = 0"
            >
              <ArrowDownToLine className="h-3 w-3" />
              Ground
            </button>
            <button
              onClick={() => centerFeatureOnOrigin(feature.id)}
              className="k-hover k-border k-text-muted hover:k-text flex flex-1 items-center justify-center gap-1 rounded border py-1 text-[10px] font-medium"
              title="Center X and Z on origin"
            >
              <AlignCenterHorizontal className="h-3 w-3" />
              Center
            </button>
            <button
              onClick={() => toggleFeatureSuppressed(feature.id)}
              className="k-hover k-border k-text-muted hover:k-text flex items-center justify-center rounded border px-2 py-1"
              title={feature.suppressed ? 'Unsuppress feature' : 'Suppress feature'}
            >
              <PauseCircle className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => duplicateFeature(feature.id)}
              className="k-hover k-border k-text-muted hover:k-text flex items-center justify-center rounded border px-2 py-1"
              title="Duplicate solid"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => deleteFeature(feature.id)}
              className="k-hover k-border flex items-center justify-center rounded border px-2 py-1 text-[var(--k-danger)]"
              title="Delete solid"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {/* Dimensions (Feature-specific) */}
        <section className="k-border-subtle space-y-2 border-t pt-3">
          <div className="k-text-muted text-[11px] font-semibold">Dimensions ({doc.units})</div>

          {feature.type === 'box' && (() => {
            const p = feature.params as BoxParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Width (X)"
                  unit="mm"
                  min={0.5}
                  value={p.width}
                  onChange={(v) => updateFeatureParams(feature.id, { width: v }, true)}
                />
                <NumericField
                  label="Height (Y)"
                  unit="mm"
                  min={0.5}
                  value={p.height}
                  onChange={(v) => updateFeatureParams(feature.id, { height: v }, true)}
                />
                <NumericField
                  label="Depth (Z)"
                  unit="mm"
                  min={0.5}
                  value={p.depth}
                  onChange={(v) => updateFeatureParams(feature.id, { depth: v }, true)}
                />
                <NumericField
                  label="Edge Radius"
                  unit="mm"
                  min={0}
                  step={0.5}
                  value={p.bevel ?? 0}
                  onChange={(v) => updateFeatureParams(feature.id, { bevel: v }, true)}
                />
              </div>
            );
          })()}

          {feature.type === 'cylinder' && (() => {
            const p = feature.params as CylinderParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Top Radius"
                  unit="mm"
                  min={0}
                  value={p.radiusTop}
                  onChange={(v) => updateFeatureParams(feature.id, { radiusTop: v }, true)}
                />
                <NumericField
                  label="Bottom Radius"
                  unit="mm"
                  min={0}
                  value={p.radiusBottom}
                  onChange={(v) => updateFeatureParams(feature.id, { radiusBottom: v }, true)}
                />
                <NumericField
                  label="Height"
                  unit="mm"
                  min={0.5}
                  value={p.height}
                  onChange={(v) => updateFeatureParams(feature.id, { height: v }, true)}
                />
                <NumericField
                  label="Segments"
                  min={8}
                  max={128}
                  step={4}
                  value={p.segments}
                  onChange={(v) => updateFeatureParams(feature.id, { segments: v }, true)}
                />
              </div>
            );
          })()}

          {feature.type === 'sphere' && (() => {
            const p = feature.params as SphereParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Radius"
                  unit="mm"
                  min={0.5}
                  value={p.radius}
                  onChange={(v) => updateFeatureParams(feature.id, { radius: v }, true)}
                />
                <NumericField
                  label="Segments"
                  min={12}
                  max={96}
                  step={4}
                  value={p.widthSegments}
                  onChange={(v) =>
                    updateFeatureParams(feature.id, { widthSegments: v, heightSegments: Math.round(v * 0.66) }, true)
                  }
                />
              </div>
            );
          })()}

          {feature.type === 'cone' && (() => {
            const p = feature.params as ConeParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Base Radius"
                  unit="mm"
                  min={0.5}
                  value={p.radius}
                  onChange={(v) => updateFeatureParams(feature.id, { radius: v }, true)}
                />
                <NumericField
                  label="Height"
                  unit="mm"
                  min={0.5}
                  value={p.height}
                  onChange={(v) => updateFeatureParams(feature.id, { height: v }, true)}
                />
                <NumericField
                  label="Segments"
                  min={8}
                  max={128}
                  step={4}
                  value={p.segments}
                  onChange={(v) => updateFeatureParams(feature.id, { segments: v }, true)}
                />
              </div>
            );
          })()}

          {feature.type === 'torus' && (() => {
            const p = feature.params as TorusParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Major Radius"
                  unit="mm"
                  min={1}
                  value={p.majorRadius}
                  onChange={(v) => updateFeatureParams(feature.id, { majorRadius: v }, true)}
                />
                <NumericField
                  label="Tube Radius"
                  unit="mm"
                  min={0.2}
                  step={0.5}
                  value={p.tubeRadius}
                  onChange={(v) => updateFeatureParams(feature.id, { tubeRadius: v }, true)}
                />
              </div>
            );
          })()}

          {feature.type === 'wedge' && (() => {
            const p = feature.params as WedgeParams;
            return (
              <div className="grid grid-cols-2 gap-2">
                <NumericField
                  label="Width (X)"
                  unit="mm"
                  min={0.5}
                  value={p.width}
                  onChange={(v) => updateFeatureParams(feature.id, { width: v }, true)}
                />
                <NumericField
                  label="Height (Y)"
                  unit="mm"
                  min={0.5}
                  value={p.height}
                  onChange={(v) => updateFeatureParams(feature.id, { height: v }, true)}
                />
                <NumericField
                  label="Depth (Z)"
                  unit="mm"
                  min={0.5}
                  value={p.depth}
                  onChange={(v) => updateFeatureParams(feature.id, { depth: v }, true)}
                />
              </div>
            );
          })()}

          {feature.type === 'extrude' && (() => {
            const p = feature.params as CadSketchData;
            return (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <NumericField
                    label="Extrude Depth"
                    unit="mm"
                    min={0.5}
                    value={p.depth}
                    onChange={(v) => updateFeatureParams(feature.id, { depth: v }, true)}
                  />
                  <NumericField
                    label="Bevel Size"
                    unit="mm"
                    min={0}
                    step={0.2}
                    value={p.bevelSize}
                    onChange={(v) =>
                      updateFeatureParams(feature.id, { bevelSize: v, bevelEnabled: v > 0 }, true)
                    }
                  />
                </div>
                <div className="k-panel-alt k-border-subtle rounded border px-2 py-1.5 text-[11px] k-text-muted">
                  Plane: <span className="k-text font-mono-num">{p.plane}</span> · Contours:{' '}
                  <span className="k-text font-mono-num">{p.entities.length}</span>
                </div>
              </div>
            );
          })()}

          {feature.type === 'imported' && (() => {
            const p = feature.params as ImportedMeshData;
            return (
              <div className="k-panel-alt k-border-subtle rounded border px-2.5 py-2 text-[11px] k-text-muted">
                <div className="k-text truncate font-medium">{p.sourceFileName}</div>
                <div className="font-mono-num mt-0.5 text-[10px] opacity-80">
                  {p.format.toUpperCase()} mesh · {Math.floor(p.positions.length / 9).toLocaleString()} tris
                </div>
              </div>
            );
          })()}
        </section>

        {/* Transform: Position & Rotation */}
        <section className="k-border-subtle space-y-2.5 border-t pt-3">
          <div className="k-text-muted flex items-center justify-between text-[11px] font-semibold">
            <span>Position</span>
            <span className="k-text-faint font-normal">mm</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['X', 'Y', 'Z'] as const).map((axis, idx) => (
              <NumericField
                key={axis}
                label={axis}
                disabled={feature.locked}
                value={feature.position[idx]}
                onChange={(val) => {
                  const nextPos: [number, number, number] = [...feature.position];
                  nextPos[idx] = val;
                  updateFeature(feature.id, { position: nextPos }, true);
                }}
              />
            ))}
          </div>

          <div className="k-text-muted flex items-center justify-between pt-1 text-[11px] font-semibold">
            <span>Rotation</span>
            <span className="k-text-faint font-normal">deg</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {(['RX', 'RY', 'RZ'] as const).map((axis, idx) => (
              <NumericField
                key={axis}
                label={axis}
                step={5}
                disabled={feature.locked}
                value={feature.rotation[idx]}
                onChange={(val) => {
                  const nextRot: [number, number, number] = [...feature.rotation];
                  nextRot[idx] = val;
                  updateFeature(feature.id, { rotation: nextRot }, true);
                }}
              />
            ))}
          </div>
        </section>

        {/* Material & Color */}
        <section className="k-border-subtle space-y-2 border-t pt-3">
          <div className="k-text-muted text-[11px] font-semibold">Material & Appearance</div>
          <select
            value={feature.materialId}
            onChange={(e) => setFeatureMaterial(feature.id, e.target.value)}
            className="k-panel k-border k-text h-7 w-full rounded border px-2 text-xs"
          >
            {MATERIAL_LIBRARY.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.densityGcm3} g/cm³)
              </option>
            ))}
          </select>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1">
              {QUICK_COLORS.map((hex) => (
                <button
                  key={hex}
                  onClick={() => updateFeature(feature.id, { color: hex }, true)}
                  className={`h-4 w-4 rounded-sm border transition-transform hover:scale-110 ${
                    feature.color.toLowerCase() === hex.toLowerCase()
                      ? 'border-white ring-1 ring-[var(--k-accent)]'
                      : 'border-black/25'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
            <input
              type="color"
              value={feature.color}
              onChange={(e) => updateFeature(feature.id, { color: e.target.value }, false)}
              className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
              title="Custom color"
            />
          </div>
          <div className="k-text-faint text-[10px] leading-snug">
            Density {matSpec.densityGcm3} g/cm³ · Roughness {matSpec.roughness} · Metalness {matSpec.metalness}
          </div>
        </section>

        {/* Computed Geometry Properties */}
        {stats && (
          <section className="k-border-subtle space-y-1.5 border-t pt-3">
            <div className="k-text-muted flex items-center justify-between text-[11px] font-semibold">
              <span>Geometry Properties</span>
              <span className="k-text-faint text-[9px] font-normal">Mesh approx.</span>
            </div>
            <dl className="space-y-1 font-mono-num text-[11px]">
              <div className="flex justify-between">
                <dt className="k-text-faint">BBox (mm)</dt>
                <dd className="k-text">
                  {stats.boundingBox.size[0].toFixed(1)}×{stats.boundingBox.size[1].toFixed(1)}×
                  {stats.boundingBox.size[2].toFixed(1)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-faint">Volume</dt>
                <dd className="k-text">{stats.volumeCm3.toFixed(2)} cm³</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-faint">Surface Area</dt>
                <dd className="k-text">{(stats.surfaceAreaMm2 / 100).toFixed(2)} cm²</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-faint">Est. Mass</dt>
                <dd className="k-text font-semibold text-[var(--k-accent)]">
                  {stats.massGrams.toFixed(1)} g
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-faint">Triangles</dt>
                <dd className="k-text">{stats.triangleCount.toLocaleString()}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="k-text-faint">Vertices</dt>
                <dd className="k-text">{stats.vertexCount.toLocaleString()}</dd>
              </div>
            </dl>
          </section>
        )}
      </div>
    </aside>
  );
};
