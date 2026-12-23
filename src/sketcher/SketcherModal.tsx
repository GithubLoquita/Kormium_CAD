import React, { useMemo, useState } from 'react';
import {
  Circle,
  Hexagon,
  Square,
  Trash2,
  X,
  Plus,
  Layers,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { createId } from '../cad/parametricEngine';
import type { SketchConstraintType, SketchEntity2D, SketchPlane } from '../cad/types';

export const SketcherModal: React.FC = () => {
  const isOpen = useCadStore((s) => s.isSketcherOpen);
  const setSketcherOpen = useCadStore((s) => s.setSketcherOpen);
  const addExtrudeFeature = useCadStore((s) => s.addExtrudeFeature);

  const [featureName, setFeatureName] = useState('BracketPlate001');
  const [plane, setPlane] = useState<SketchPlane>('XZ');
  const [depth, setDepth] = useState(14);
  const [bevelEnabled, setBevelEnabled] = useState(true);
  const [bevelSize, setBevelSize] = useState(1.0);
  const [centered, setCentered] = useState(false);

  const [entities, setEntities] = useState<SketchEntity2D[]>([
    {
      id: 'sk_init_outer',
      kind: 'rectangle',
      name: 'OuterRect',
      cx: 0,
      cy: 0,
      width: 90,
      height: 54,
      isHole: false,
      constraints: [
        { id: 'c1', type: 'horizontal', targetEntityId: 'sk_init_outer', label: 'Horizontal' },
        { id: 'c2', type: 'dimension', targetEntityId: 'sk_init_outer', label: '90 × 54 mm' },
      ],
    },
    {
      id: 'sk_init_hole',
      kind: 'circle',
      name: 'CenterBore',
      cx: 0,
      cy: 0,
      radius: 14,
      isHole: true,
      constraints: [
        { id: 'c3', type: 'dimension', targetEntityId: 'sk_init_hole', label: 'Ø 28 mm' },
      ],
    },
  ]);

  const [selectedId, setSelectedId] = useState<string>('sk_init_outer');

  const selectedEntity = useMemo(
    () => entities.find((e) => e.id === selectedId) ?? entities[0] ?? null,
    [entities, selectedId],
  );

  if (!isOpen) return null;

  const hasOuter = entities.some((e) => !e.isHole);

  const addShape = (kind: SketchEntity2D['kind'], isHole: boolean) => {
    const id = createId('sk');
    const next: SketchEntity2D =
      kind === 'rectangle'
        ? {
            id,
            kind,
            name: `${isHole ? 'CutRect' : 'Rect'}${entities.length + 1}`,
            cx: isHole ? 0 : 0,
            cy: 0,
            width: isHole ? 24 : 70,
            height: isHole ? 16 : 44,
            isHole,
            constraints: [],
          }
        : kind === 'circle'
        ? {
            id,
            kind,
            name: `${isHole ? 'Hole' : 'Circle'}${entities.length + 1}`,
            cx: isHole ? 22 : 0,
            cy: 0,
            radius: isHole ? 8 : 26,
            isHole,
            constraints: [],
          }
        : {
            id,
            kind: 'polygon',
            name: `${isHole ? 'PolyCut' : 'Polygon'}${entities.length + 1}`,
            cx: 0,
            cy: 0,
            radius: isHole ? 10 : 30,
            sides: 6,
            isHole,
            constraints: [],
          };
    setEntities((prev) => [...prev, next]);
    setSelectedId(id);
  };

  const updateEntity = (id: string, patch: Partial<SketchEntity2D>) => {
    setEntities((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const applyConstraint = (entity: SketchEntity2D, type: SketchConstraintType) => {
    const cid = createId('cst');
    if (type === 'equal' && entity.kind === 'rectangle') {
      const size = Math.max(entity.width ?? 40, 2);
      updateEntity(entity.id, {
        width: size,
        height: size,
        constraints: [
          ...(entity.constraints ?? []),
          { id: cid, type, targetEntityId: entity.id, label: `Equal (${size} mm)` },
        ],
      });
      return;
    }
    if (type === 'fixed') {
      updateEntity(entity.id, {
        cx: 0,
        cy: 0,
        constraints: [
          ...(entity.constraints ?? []),
          { id: cid, type, targetEntityId: entity.id, label: 'Origin Fixed (0,0)' },
        ],
      });
      return;
    }
    updateEntity(entity.id, {
      constraints: [
        ...(entity.constraints ?? []),
        { id: cid, type, targetEntityId: entity.id, label: type.charAt(0).toUpperCase() + type.slice(1) },
      ],
    });
  };

  const removeEntity = (id: string) => {
    setEntities((prev) => prev.filter((e) => e.id !== id));
  };

  const handleExtrude = () => {
    if (!hasOuter) return;
    addExtrudeFeature(featureName, {
      plane,
      entities,
      depth: Math.max(depth, 0.5),
      bevelEnabled,
      bevelSize: Math.max(bevelSize, 0),
      centered,
    });
  };

  // Compute SVG viewBox scaled cleanly around sketch entities
  const viewHalf = 80;
  const gridStep = 10;
  const gridLines: number[] = [];
  for (let i = -viewHalf; i <= viewHalf; i += gridStep) gridLines.push(i);

  const totalConstraints = entities.reduce((a, e) => a + (e.constraints?.length ?? 0), 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="k-panel k-border flex h-[min(700px,92vh)] w-[min(1040px,96vw)] flex-col overflow-hidden rounded border shadow-2xl">
        {/* Header */}
        <div className="k-sidebar k-border flex h-12 shrink-0 items-center justify-between border-b px-4">
          <div className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 text-[var(--k-primary)]" />
            <span className="k-text text-sm font-semibold">2D Sketcher & Extrude</span>
            <span className="k-text-faint hidden text-xs sm:inline">
              · {entities.length} contours · {totalConstraints} constraints · Preview Kernel
            </span>
          </div>
          <button
            onClick={() => setSketcherOpen(false)}
            className="k-hover k-text-muted hover:k-text rounded p-1.5"
            aria-label="Close sketcher"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[1fr_320px]">
          {/* Left: Live 2D SVG Sketch Canvas */}
          <div className="k-bg relative flex min-h-[300px] flex-col">
            {/* Sketch Toolbar */}
            <div className="k-sidebar k-border-subtle flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => addShape('rectangle', false)}
                  className="k-hover k-border k-text flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
                >
                  <Square className="h-3.5 w-3.5" />
                  Rect
                </button>
                <button
                  onClick={() => addShape('circle', false)}
                  className="k-hover k-border k-text flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
                >
                  <Circle className="h-3.5 w-3.5" />
                  Circle
                </button>
                <button
                  onClick={() => addShape('polygon', false)}
                  className="k-hover k-border k-text flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium"
                >
                  <Hexagon className="h-3.5 w-3.5" />
                  Polygon
                </button>
                <div className="k-border mx-1 h-4 w-px border-r" />
                <button
                  onClick={() => addShape('circle', true)}
                  className="k-hover k-border flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-[var(--k-accent)]"
                  title="Add circular cutout hole"
                >
                  <Plus className="h-3 w-3" />
                  Hole
                </button>
                <button
                  onClick={() => addShape('rectangle', true)}
                  className="k-hover k-border flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium text-[var(--k-accent)]"
                  title="Add rectangular slot cutout"
                >
                  <Plus className="h-3 w-3" />
                  Slot
                </button>
              </div>

              <div className="flex items-center gap-1 text-[11px]">
                <span className="k-text-faint mr-1">Plane:</span>
                {(['XZ', 'XY', 'YZ'] as SketchPlane[]).map((pl) => (
                  <button
                    key={pl}
                    onClick={() => setPlane(pl)}
                    className={`rounded px-2 py-0.5 font-mono-num font-semibold transition-colors ${
                      plane === pl
                        ? 'bg-[var(--k-primary)] text-white'
                        : 'k-hover k-text-muted'
                    }`}
                  >
                    {pl}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Drafting Surface */}
            <div className="relative flex flex-1 items-center justify-center overflow-hidden p-4">
              <svg
                viewBox={`${-viewHalf} ${-viewHalf} ${viewHalf * 2} ${viewHalf * 2}`}
                className="h-full w-full max-h-[520px] max-w-[520px] rounded border border-[var(--k-border)] bg-[#0f141c]"
              >
                {/* Minor Grid */}
                {gridLines.map((pos) => (
                  <React.Fragment key={pos}>
                    <line
                      x1={pos}
                      y1={-viewHalf}
                      x2={pos}
                      y2={viewHalf}
                      stroke={pos % 20 === 0 ? '#273244' : '#1b2330'}
                      strokeWidth={pos === 0 ? 0.5 : 0.25}
                    />
                    <line
                      x1={-viewHalf}
                      y1={pos}
                      x2={viewHalf}
                      y2={pos}
                      stroke={pos % 20 === 0 ? '#273244' : '#1b2330'}
                      strokeWidth={pos === 0 ? 0.5 : 0.25}
                    />
                  </React.Fragment>
                ))}

                {/* Sketch Axes */}
                <line x1={-viewHalf} y1={0} x2={viewHalf} y2={0} stroke="#ef4444" strokeWidth={0.45} opacity={0.7} />
                <line x1={0} y1={-viewHalf} x2={0} y2={viewHalf} stroke="#22c55e" strokeWidth={0.45} opacity={0.7} />
                <circle cx={0} cy={0} r={1.2} fill="#00c2a8" />

                {/* Entities */}
                {entities.map((e) => {
                  const isSel = e.id === selectedEntity?.id;
                  const stroke = isSel ? '#00c2a8' : e.isHole ? '#fbbf24' : '#60a5fa';
                  const fill = e.isHole ? 'rgba(15, 20, 28, 0.85)' : 'rgba(59, 130, 246, 0.16)';
                  const dash = e.isHole ? '2 1.2' : undefined;

                  if (e.kind === 'rectangle') {
                    const w = e.width ?? 40;
                    const h = e.height ?? 30;
                    return (
                      <g
                        key={e.id}
                        onClick={() => setSelectedId(e.id)}
                        className="cursor-pointer"
                      >
                        <rect
                          x={e.cx - w / 2}
                          y={-(e.cy + h / 2)}
                          width={w}
                          height={h}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isSel ? 1.1 : 0.75}
                          strokeDasharray={dash}
                        />
                        <text
                          x={e.cx}
                          y={-(e.cy + h / 2) - 2.5}
                          textAnchor="middle"
                          fill={stroke}
                          fontSize="3.4"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {w}×{h}
                        </text>
                      </g>
                    );
                  }
                  if (e.kind === 'circle') {
                    const r = e.radius ?? 10;
                    return (
                      <g
                        key={e.id}
                        onClick={() => setSelectedId(e.id)}
                        className="cursor-pointer"
                      >
                        <circle
                          cx={e.cx}
                          cy={-e.cy}
                          r={r}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isSel ? 1.1 : 0.75}
                          strokeDasharray={dash}
                        />
                        <text
                          x={e.cx}
                          y={-e.cy + 1.2}
                          textAnchor="middle"
                          fill={stroke}
                          fontSize="3.2"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          Ø{r * 2}
                        </text>
                      </g>
                    );
                  }
                  const sides = Math.max(3, Math.round(e.sides ?? 6));
                  const r = e.radius ?? 20;
                  const pts = Array.from({ length: sides }, (_, i) => {
                    const ang = (i / sides) * Math.PI * 2;
                    return `${(e.cx + Math.cos(ang) * r).toFixed(2)},${(-(e.cy + Math.sin(ang) * r)).toFixed(2)}`;
                  }).join(' ');
                  return (
                    <g key={e.id} onClick={() => setSelectedId(e.id)} className="cursor-pointer">
                      <polygon
                        points={pts}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSel ? 1.1 : 0.75}
                        strokeDasharray={dash}
                      />
                    </g>
                  );
                })}
              </svg>
              <div className="pointer-events-none absolute right-6 bottom-5 font-mono-num text-[10px] text-[#94a3b8]">
                Grid step: 10 mm · Solid = Blue · Cutout Hole = Amber
              </div>
            </div>
          </div>

          {/* Right: Entity Inspector, Constraints & Extrude Parameters */}
          <div className="k-sidebar k-border flex min-h-0 flex-col border-t lg:border-t-0 lg:border-l">
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3.5 text-xs">
              {/* Feature Name & Extrusion Controls */}
              <div className="space-y-2">
                <div className="k-text text-xs font-semibold">Extrusion Settings</div>
                <label className="flex flex-col gap-1">
                  <span className="k-text-faint text-[10px]">Feature Name</span>
                  <input
                    value={featureName}
                    onChange={(e) => setFeatureName(e.target.value)}
                    className="k-panel k-border k-text h-7 rounded border px-2 text-xs"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="k-text-faint text-[10px]">Depth (mm)</span>
                    <input
                      type="number"
                      min={0.5}
                      value={depth}
                      onChange={(e) => setDepth(Math.max(0.5, parseFloat(e.target.value) || 0.5))}
                      className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="k-text-faint text-[10px]">Bevel (mm)</span>
                    <input
                      type="number"
                      min={0}
                      step={0.2}
                      value={bevelSize}
                      onChange={(e) => setBevelSize(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                    />
                  </label>
                </div>
                <div className="flex items-center gap-4 pt-1 text-[11px]">
                  <label className="flex items-center gap-1.5 k-text-muted">
                    <input
                      type="checkbox"
                      checked={bevelEnabled}
                      onChange={(e) => setBevelEnabled(e.target.checked)}
                    />
                    Bevel edges
                  </label>
                  <label className="flex items-center gap-1.5 k-text-muted">
                    <input
                      type="checkbox"
                      checked={centered}
                      onChange={(e) => setCentered(e.target.checked)}
                    />
                    Midplane
                  </label>
                </div>
              </div>

              {/* Entities List */}
              <div className="k-border-subtle space-y-1.5 border-t pt-3">
                <div className="k-text-muted text-[11px] font-semibold">
                  Sketch Contours ({entities.length})
                </div>
                <div className="space-y-1">
                  {entities.map((e) => (
                    <div
                      key={e.id}
                      onClick={() => setSelectedId(e.id)}
                      className={`flex cursor-pointer items-center justify-between rounded border px-2 py-1.5 ${
                        e.id === selectedEntity?.id
                          ? 'k-active k-border'
                          : 'k-panel-alt k-border-subtle k-hover'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="k-text truncate text-xs font-medium">{e.name}</div>
                        <div className="k-text-faint text-[10px]">
                          {e.kind} · {e.isHole ? 'Cutout Hole' : 'Outer Solid'}
                        </div>
                      </div>
                      <button
                        onClick={(ev) => {
                          ev.stopPropagation();
                          removeEntity(e.id);
                        }}
                        className="k-hover rounded p-1 text-[var(--k-danger)]"
                        title="Remove contour"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Selected Contour Dimensions & Constraints */}
              {selectedEntity && (
                <div className="k-border-subtle space-y-2 border-t pt-3">
                  <div className="k-text-muted text-[11px] font-semibold">
                    Edit: {selectedEntity.name}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="k-text-faint text-[10px]">Center X (mm)</span>
                      <input
                        type="number"
                        value={selectedEntity.cx}
                        onChange={(e) =>
                          updateEntity(selectedEntity.id, { cx: parseFloat(e.target.value) || 0 })
                        }
                        className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="k-text-faint text-[10px]">Center Y (mm)</span>
                      <input
                        type="number"
                        value={selectedEntity.cy}
                        onChange={(e) =>
                          updateEntity(selectedEntity.id, { cy: parseFloat(e.target.value) || 0 })
                        }
                        className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                      />
                    </label>
                    {selectedEntity.kind === 'rectangle' && (
                      <>
                        <label className="flex flex-col gap-1">
                          <span className="k-text-faint text-[10px]">Width (mm)</span>
                          <input
                            type="number"
                            min={1}
                            value={selectedEntity.width ?? 40}
                            onChange={(e) =>
                              updateEntity(selectedEntity.id, {
                                width: Math.max(1, parseFloat(e.target.value) || 1),
                              })
                            }
                            className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="k-text-faint text-[10px]">Height (mm)</span>
                          <input
                            type="number"
                            min={1}
                            value={selectedEntity.height ?? 30}
                            onChange={(e) =>
                              updateEntity(selectedEntity.id, {
                                height: Math.max(1, parseFloat(e.target.value) || 1),
                              })
                            }
                            className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                          />
                        </label>
                      </>
                    )}
                    {(selectedEntity.kind === 'circle' || selectedEntity.kind === 'polygon') && (
                      <label className="flex flex-col gap-1">
                        <span className="k-text-faint text-[10px]">Radius (mm)</span>
                        <input
                          type="number"
                          min={0.5}
                          value={selectedEntity.radius ?? 15}
                          onChange={(e) =>
                            updateEntity(selectedEntity.id, {
                              radius: Math.max(0.5, parseFloat(e.target.value) || 0.5),
                            })
                          }
                          className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                        />
                      </label>
                    )}
                    {selectedEntity.kind === 'polygon' && (
                      <label className="flex flex-col gap-1">
                        <span className="k-text-faint text-[10px]">Sides</span>
                        <input
                          type="number"
                          min={3}
                          max={24}
                          value={selectedEntity.sides ?? 6}
                          onChange={(e) =>
                            updateEntity(selectedEntity.id, {
                              sides: Math.max(3, Math.min(24, parseInt(e.target.value, 10) || 6)),
                            })
                          }
                          className="k-panel k-border k-text font-mono-num h-7 rounded border px-2 text-xs"
                        />
                      </label>
                    )}
                  </div>

                  {/* Basic Constraint Buttons */}
                  <div className="pt-1">
                    <div className="k-text-faint mb-1 text-[10px]">Apply Constraint</div>
                    <div className="flex flex-wrap gap-1">
                      <button
                        onClick={() => applyConstraint(selectedEntity, 'fixed')}
                        className="k-hover k-border k-text-muted hover:k-text rounded border px-2 py-0.5 text-[10px]"
                      >
                        Fix Origin
                      </button>
                      {selectedEntity.kind === 'rectangle' && (
                        <button
                          onClick={() => applyConstraint(selectedEntity, 'equal')}
                          className="k-hover k-border k-text-muted hover:k-text rounded border px-2 py-0.5 text-[10px]"
                        >
                          Equal Sides
                        </button>
                      )}
                      <button
                        onClick={() => applyConstraint(selectedEntity, 'horizontal')}
                        className="k-hover k-border k-text-muted hover:k-text rounded border px-2 py-0.5 text-[10px]"
                      >
                        Horizontal
                      </button>
                      <button
                        onClick={() => applyConstraint(selectedEntity, 'vertical')}
                        className="k-hover k-border k-text-muted hover:k-text rounded border px-2 py-0.5 text-[10px]"
                      >
                        Vertical
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footer CTA */}
            <div className="k-border flex shrink-0 items-center justify-between gap-2 border-t p-3">
              <button
                onClick={() => setSketcherOpen(false)}
                className="k-hover k-border k-text rounded border px-3 py-1.5 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleExtrude}
                disabled={!hasOuter}
                className="k-primary-btn rounded px-4 py-1.5 text-xs font-semibold disabled:opacity-40"
              >
                Finish & Extrude
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
