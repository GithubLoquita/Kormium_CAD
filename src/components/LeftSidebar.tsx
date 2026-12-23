import React, { useMemo, useState } from 'react';
import {
  Box,
  ChevronDown,
  ChevronRight,
  Circle,
  Cone,
  Copy,
  Cylinder,
  Eye,
  EyeOff,
  FolderPlus,
  Layers,
  Lock,
  Plus,
  RefreshCw,
  Search,
  Torus,
  Trash2,
  Triangle,
  Unlock,
  FileCode2,
  AlertTriangle,
  CheckCircle2,
  PauseCircle,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { computeTopologicalOrder } from '../cad/parametricEngine';
import type { FeatureType } from '../cad/types';

function FeatureIcon({ type }: { type: FeatureType }) {
  switch (type) {
    case 'box':
      return <Box className="h-3.5 w-3.5 shrink-0" />;
    case 'cylinder':
      return <Cylinder className="h-3.5 w-3.5 shrink-0" />;
    case 'sphere':
      return <Circle className="h-3.5 w-3.5 shrink-0" />;
    case 'cone':
      return <Cone className="h-3.5 w-3.5 shrink-0" />;
    case 'torus':
      return <Torus className="h-3.5 w-3.5 shrink-0" />;
    case 'wedge':
      return <Triangle className="h-3.5 w-3.5 shrink-0" />;
    case 'extrude':
      return <Layers className="h-3.5 w-3.5 shrink-0" />;
    case 'imported':
      return <FileCode2 className="h-3.5 w-3.5 shrink-0" />;
  }
}

export const LeftSidebar: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const selectedFeatureId = useCadStore((s) => s.selectedFeatureId);
  const leftTab = useCadStore((s) => s.leftTab);
  const savedProjects = useCadStore((s) => s.savedProjects);
  const validationIssues = useCadStore((s) => s.validationIssues);

  const setLeftTab = useCadStore((s) => s.setLeftTab);
  const selectFeature = useCadStore((s) => s.selectFeature);
  const toggleBodyExpanded = useCadStore((s) => s.toggleBodyExpanded);
  const toggleBodyVisible = useCadStore((s) => s.toggleBodyVisible);
  const toggleFeatureVisibility = useCadStore((s) => s.toggleFeatureVisibility);
  const toggleFeatureSuppressed = useCadStore((s) => s.toggleFeatureSuppressed);
  const toggleFeatureLocked = useCadStore((s) => s.toggleFeatureLocked);
  const duplicateFeature = useCadStore((s) => s.duplicateFeature);
  const deleteFeature = useCadStore((s) => s.deleteFeature);
  const addBody = useCadStore((s) => s.addBody);
  const recomputeAll = useCadStore((s) => s.recomputeAll);
  const openLocalProject = useCadStore((s) => s.openLocalProject);
  const loadStarterProject = useCadStore((s) => s.loadStarterProject);
  const newBlankProject = useCadStore((s) => s.newBlankProject);

  const [query, setQuery] = useState('');

  const topo = useMemo(() => computeTopologicalOrder(doc.features), [doc.features]);

  const filteredFeatures = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return doc.features;
    return doc.features.filter(
      (f) => f.name.toLowerCase().includes(q) || f.type.toLowerCase().includes(q),
    );
  }, [doc.features, query]);

  const issueCountByFeature = useMemo(() => {
    const map = new Map<string, number>();
    for (const issue of validationIssues) {
      if (issue.featureId) map.set(issue.featureId, (map.get(issue.featureId) ?? 0) + 1);
    }
    return map;
  }, [validationIssues]);

  return (
    <aside className="k-sidebar k-border flex h-full w-full flex-col border-r select-none">
      {/* Sidebar Tabs */}
      <div className="k-border flex shrink-0 items-center border-b px-1 pt-1">
        {(
          [
            ['model', 'Model Tree'],
            ['history', 'Features'],
            ['browser', 'Browser'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setLeftTab(id)}
            className={`flex-1 border-b-2 px-2 py-2 text-[11px] font-semibold whitespace-nowrap transition-colors ${
              leftTab === id
                ? 'border-[var(--k-primary)] k-text'
                : 'border-transparent k-text-muted hover:k-text'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* MODEL TREE TAB */}
      {leftTab === 'model' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="k-border-subtle flex items-center gap-1.5 border-b p-2">
            <div className="relative flex-1">
              <Search className="k-text-faint pointer-events-none absolute top-1/2 left-2 h-3.5 w-3.5 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter solids..."
                className="k-panel k-border k-text h-7 w-full rounded border pr-2 pl-7 text-xs placeholder:opacity-50"
              />
            </div>
            <button
              onClick={() => addBody()}
              className="k-hover k-border k-text-muted hover:k-text flex h-7 w-7 shrink-0 items-center justify-center rounded border"
              title="Add new body container"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-1.5 py-2 text-xs">
            {/* Document Root Header */}
            <div className="k-text-muted mb-1 flex items-center justify-between px-2 py-1 text-[11px] font-medium">
              <span className="truncate">{doc.name}</span>
              <span className="font-mono-num k-text-faint text-[10px]">
                {doc.features.length} parts
              </span>
            </div>

            {doc.bodies.map((body) => {
              const children = filteredFeatures.filter((f) => f.parentBodyId === body.id);
              return (
                <div key={body.id} className="mb-1">
                  <div className="k-hover group flex items-center gap-1 rounded px-1.5 py-1">
                    <button
                      onClick={() => toggleBodyExpanded(body.id)}
                      className="k-text-muted hover:k-text p-0.5"
                      aria-label="Toggle body expansion"
                    >
                      {body.expanded ? (
                        <ChevronDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <Layers className="h-3.5 w-3.5 shrink-0 text-[var(--k-primary)]" />
                    <span
                      className={`flex-1 truncate font-medium ${
                        body.visible ? 'k-text' : 'k-text-faint line-through'
                      }`}
                    >
                      {body.name}
                    </span>
                    <button
                      onClick={() => toggleBodyVisible(body.id)}
                      className="k-text-faint hover:k-text p-0.5 opacity-60 group-hover:opacity-100"
                      title={body.visible ? 'Hide body' : 'Show body'}
                    >
                      {body.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                  </div>

                  {body.expanded && (
                    <div className="ml-3 border-l k-border-subtle pl-1.5">
                      {children.length === 0 ? (
                        <div className="k-text-faint px-2 py-1.5 text-[11px]">No solids</div>
                      ) : (
                        children.map((feat) => {
                          const isSelected = feat.id === selectedFeatureId;
                          const issues = issueCountByFeature.get(feat.id) ?? 0;
                          return (
                            <div
                              key={feat.id}
                              onClick={() => selectFeature(feat.id)}
                              className={`group flex cursor-pointer items-center gap-1.5 rounded px-1.5 py-1 transition-colors ${
                                isSelected ? 'k-active k-text' : 'k-hover k-text-muted hover:k-text'
                              } ${feat.suppressed ? 'opacity-50' : ''}`}
                            >
                              <span
                                className={
                                  isSelected ? 'text-[var(--k-accent)]' : 'k-text-faint'
                                }
                              >
                                <FeatureIcon type={feat.type} />
                              </span>
                              <span
                                className={`flex-1 truncate text-[12px] ${
                                  feat.suppressed ? 'line-through' : ''
                                }`}
                              >
                                {feat.name}
                              </span>

                              {issues > 0 && (
                                <AlertTriangle
                                  className="h-3 w-3 shrink-0 text-[var(--k-warning)]"
                                />
                              )}

                              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFeatureVisibility(feat.id);
                                  }}
                                  className="k-hover rounded p-0.5"
                                  title={feat.visible ? 'Hide' : 'Show'}
                                >
                                  {feat.visible ? (
                                    <Eye className="h-3 w-3" />
                                  ) : (
                                    <EyeOff className="h-3 w-3" />
                                  )}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFeatureSuppressed(feat.id);
                                  }}
                                  className="k-hover rounded p-0.5"
                                  title={feat.suppressed ? 'Unsuppress' : 'Suppress'}
                                >
                                  <PauseCircle className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    toggleFeatureLocked(feat.id);
                                  }}
                                  className="k-hover rounded p-0.5"
                                  title={feat.locked ? 'Unlock' : 'Lock transform'}
                                >
                                  {feat.locked ? (
                                    <Lock className="h-3 w-3" />
                                  ) : (
                                    <Unlock className="h-3 w-3" />
                                  )}
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    duplicateFeature(feat.id);
                                  }}
                                  className="k-hover rounded p-0.5"
                                  title="Duplicate"
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteFeature(feat.id);
                                  }}
                                  className="k-hover rounded p-0.5 text-[var(--k-danger)]"
                                  title="Delete (Del)"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FEATURE HISTORY / DEPENDENCY ORDER TAB */}
      {leftTab === 'history' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="k-border-subtle flex items-center justify-between border-b px-3 py-2">
            <span className="k-text-muted text-[11px] font-medium">
              Topological recompute order
            </span>
            <button
              onClick={recomputeAll}
              className="k-hover k-border k-text flex items-center gap-1 rounded border px-2 py-1 text-[10px] font-medium"
            >
              <RefreshCw className="h-3 w-3" />
              Recompute
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto p-2">
            {topo.order.map((f, idx) => {
              const hasErr = validationIssues.some(
                (i) => i.featureId === f.id && i.severity === 'error',
              );
              return (
                <button
                  key={f.id}
                  onClick={() => selectFeature(f.id)}
                  className={`k-border-subtle flex w-full flex-col rounded border p-2 text-left transition-colors ${
                    f.id === selectedFeatureId ? 'k-active' : 'k-panel-alt k-hover'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="k-text truncate text-xs font-medium">
                      <span className="font-mono-num k-text-faint mr-1.5 text-[10px]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {f.name}
                    </span>
                    {hasErr ? (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-[var(--k-danger)]" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--k-accent)]" />
                    )}
                  </div>
                  <div className="k-text-faint mt-1 flex items-center gap-1.5 text-[10px]">
                    <span className="capitalize">{f.type}</span>
                    <span>·</span>
                    <span>{f.suppressed ? 'Suppressed' : f.recomputeStatus}</span>
                    {f.dependsOn.length > 0 && (
                      <>
                        <span>·</span>
                        <span>{f.dependsOn.length} dep</span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
            {topo.order.length === 0 && (
              <div className="k-text-faint p-4 text-center text-xs">
                No parametric features in history.
              </div>
            )}
          </div>
        </div>
      )}

      {/* PROJECT BROWSER TAB */}
      {leftTab === 'browser' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="k-border-subtle flex items-center gap-1.5 border-b p-2">
            <button
              onClick={() => newBlankProject()}
              className="k-primary-btn flex h-7 flex-1 items-center justify-center gap-1 rounded text-[11px] font-medium"
            >
              <Plus className="h-3.5 w-3.5" />
              New Part
            </button>
            <button
              onClick={loadStarterProject}
              className="k-hover k-border k-text flex h-7 items-center justify-center rounded border px-2 text-[11px] font-medium"
            >
              Starter
            </button>
          </div>
          <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-2">
            <div className="k-text-faint px-1 text-[10px] font-medium">
              Local workspace projects ({savedProjects.length})
            </div>
            {savedProjects.map((p) => (
              <button
                key={p.id}
                onClick={() => openLocalProject(p.id)}
                className={`k-border-subtle w-full rounded border p-2 text-left transition-colors ${
                  p.id === doc.id ? 'k-active' : 'k-panel-alt k-hover'
                }`}
              >
                <div className="k-text truncate text-xs font-medium">{p.name}</div>
                <div className="k-text-faint mt-0.5 flex items-center gap-1.5 text-[10px] font-mono-num">
                  <span>Rev {p.revision}</span>
                  <span>·</span>
                  <span>{p.featureCount} parts</span>
                  <span>·</span>
                  <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
