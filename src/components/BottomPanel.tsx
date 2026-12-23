import React from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Eraser,
  Terminal,
  CheckCircle2,
  XCircle,
  Ruler,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { getActiveKernel } from '../cad/kernelAdapter';

export const BottomPanel: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const logs = useCadStore((s) => s.logs);
  const bottomTab = useCadStore((s) => s.bottomTab);
  const bottomCollapsed = useCadStore((s) => s.bottomCollapsed);
  const featureStats = useCadStore((s) => s.featureStats);
  const validationIssues = useCadStore((s) => s.validationIssues);

  const setBottomTab = useCadStore((s) => s.setBottomTab);
  const toggleBottomCollapsed = useCadStore((s) => s.toggleBottomCollapsed);
  const clearLogs = useCadStore((s) => s.clearLogs);
  const selectFeature = useCadStore((s) => s.selectFeature);

  const kernel = getActiveKernel().getCapabilities();
  const errorCount = validationIssues.filter((i) => i.severity === 'error').length;
  const warnCount = validationIssues.filter((i) => i.severity === 'warning').length;

  const activeFeatures = doc.features.filter((f) => !f.suppressed);
  const totalVolCm3 = activeFeatures.reduce((acc, f) => acc + (featureStats[f.id]?.volumeCm3 ?? 0), 0);
  const totalMassG = activeFeatures.reduce((acc, f) => acc + (featureStats[f.id]?.massGrams ?? 0), 0);
  const totalTris = activeFeatures.reduce((acc, f) => acc + (featureStats[f.id]?.triangleCount ?? 0), 0);

  return (
    <section
      className={`k-sidebar k-border flex shrink-0 flex-col border-t select-none ${
        bottomCollapsed ? 'h-8' : 'h-40'
      }`}
    >
      {/* Header bar */}
      <div className="k-border-subtle flex h-8 shrink-0 items-center justify-between border-b px-2">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setBottomTab('console')}
            className={`flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
              bottomTab === 'console' && !bottomCollapsed
                ? 'k-panel k-text'
                : 'k-text-muted hover:k-text'
            }`}
          >
            <Terminal className="h-3 w-3" />
            <span>Console</span>
          </button>
          <button
            onClick={() => setBottomTab('geometry')}
            className={`flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
              bottomTab === 'geometry' && !bottomCollapsed
                ? 'k-panel k-text'
                : 'k-text-muted hover:k-text'
            }`}
          >
            <Ruler className="h-3 w-3" />
            <span>Geometry Info</span>
          </button>
          <button
            onClick={() => setBottomTab('validation')}
            className={`flex items-center gap-1.5 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
              bottomTab === 'validation' && !bottomCollapsed
                ? 'k-panel k-text'
                : 'k-text-muted hover:k-text'
            }`}
          >
            {errorCount > 0 ? (
              <XCircle className="h-3 w-3 text-[var(--k-danger)]" />
            ) : warnCount > 0 ? (
              <AlertTriangle className="h-3 w-3 text-[var(--k-warning)]" />
            ) : (
              <CheckCircle2 className="h-3 w-3 text-[var(--k-accent)]" />
            )}
            <span>Validation ({validationIssues.length})</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="k-text-faint hidden text-[10px] sm:inline">
            {kernel.isExactBrep ? 'OCCT B-Rep Kernel' : 'Preview Mesh Kernel · Not OCCT'}
          </span>
          {bottomTab === 'console' && !bottomCollapsed && (
            <button
              onClick={clearLogs}
              className="k-hover k-text-faint hover:k-text rounded p-1"
              title="Clear console"
            >
              <Eraser className="h-3 w-3" />
            </button>
          )}
          <button
            onClick={toggleBottomCollapsed}
            className="k-hover k-text-muted hover:k-text rounded p-1"
            title={bottomCollapsed ? 'Expand bottom panel' : 'Collapse bottom panel'}
          >
            {bottomCollapsed ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {/* Body */}
      {!bottomCollapsed && (
        <div className="min-h-0 flex-1 overflow-y-auto px-3 py-1.5">
          {bottomTab === 'console' && (
            <div className="space-y-0.5 font-mono-num text-[11px]">
              {logs.length === 0 ? (
                <div className="k-text-faint py-2">Console is empty.</div>
              ) : (
                logs.map((entry) => (
                  <div key={entry.id} className="flex items-baseline gap-2.5 leading-snug">
                    <span className="k-text-faint shrink-0 text-[10px]">{entry.timestamp}</span>
                    <span
                      className={`w-16 shrink-0 text-[10px] font-semibold ${
                        entry.level === 'error'
                          ? 'text-[var(--k-danger)]'
                          : entry.level === 'warn'
                          ? 'text-[var(--k-warning)]'
                          : entry.level === 'success'
                          ? 'text-[var(--k-accent)]'
                          : 'text-[var(--k-primary)]'
                      }`}
                    >
                      {entry.source}
                    </span>
                    <span className="k-text-muted">{entry.message}</span>
                  </div>
                ))
              )}
            </div>
          )}

          {bottomTab === 'geometry' && (
            <div className="grid grid-cols-2 gap-4 py-1 text-xs sm:grid-cols-4">
              <div>
                <div className="k-text-faint text-[10px]">Active Kernel</div>
                <div className="k-text mt-0.5 font-medium">{kernel.displayName}</div>
                <div className="k-text-faint text-[10px]">
                  Exact B-Rep: {kernel.isExactBrep ? 'Yes' : 'No (Mesh Preview)'}
                </div>
              </div>
              <div>
                <div className="k-text-faint text-[10px]">Active Solids</div>
                <div className="font-mono-num k-text mt-0.5 font-semibold">
                  {activeFeatures.length} / {doc.features.length}
                </div>
                <div className="k-text-faint text-[10px]">{doc.bodies.length} body container(s)</div>
              </div>
              <div>
                <div className="k-text-faint text-[10px]">Total Est. Volume / Mass</div>
                <div className="font-mono-num k-text mt-0.5 font-semibold">
                  {totalVolCm3.toFixed(2)} cm³ · {totalMassG.toFixed(1)} g
                </div>
                <div className="k-text-faint text-[10px]">Calculated from material density</div>
              </div>
              <div>
                <div className="k-text-faint text-[10px]">Mesh Complexity</div>
                <div className="font-mono-num k-text mt-0.5 font-semibold">
                  {totalTris.toLocaleString()} triangles
                </div>
                <div className="k-text-faint text-[10px]">Units: {doc.units}</div>
              </div>
            </div>
          )}

          {bottomTab === 'validation' && (
            <div className="space-y-1 py-1 text-xs">
              {validationIssues.length === 0 ? (
                <div className="flex items-center gap-2 py-2 text-[var(--k-accent)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All active features passed parameter and dependency validation.</span>
                </div>
              ) : (
                validationIssues.map((issue) => (
                  <button
                    key={issue.id}
                    onClick={() => issue.featureId && selectFeature(issue.featureId)}
                    className="k-hover flex w-full items-center gap-2 rounded px-2 py-1 text-left"
                  >
                    <AlertTriangle
                      className={`h-3.5 w-3.5 shrink-0 ${
                        issue.severity === 'error'
                          ? 'text-[var(--k-danger)]'
                          : 'text-[var(--k-warning)]'
                      }`}
                    />
                    <span className="k-text font-medium">{issue.featureName ?? 'Document'}</span>
                    <span className="k-text-muted">{issue.message}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
