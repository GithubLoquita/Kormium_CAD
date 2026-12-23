import React, { useMemo, useRef, useState } from 'react';
import {
  Box,
  FilePlus2,
  FolderOpen,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';

export const ProjectManagerView: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const savedProjects = useCadStore((s) => s.savedProjects);
  const openLocalProject = useCadStore((s) => s.openLocalProject);
  const deleteLocalProject = useCadStore((s) => s.deleteLocalProject);
  const newBlankProject = useCadStore((s) => s.newBlankProject);
  const loadStarterProject = useCadStore((s) => s.loadStarterProject);
  const importFile = useCadStore((s) => s.importFile);

  const [query, setQuery] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedProjects;
    return savedProjects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q),
    );
  }, [savedProjects, query]);

  return (
    <div className="k-bg flex h-full w-full flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-5xl px-6 py-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="k-text text-xl font-bold tracking-tight">Local Project Manager</h1>
            <p className="k-text-muted mt-1 text-xs">
              Native <span className="font-mono-num">.kcad</span> documents stored in your browser workspace. Export anytime for backup or desktop handoff.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => fileRef.current?.click()}
              className="k-hover k-border k-text flex h-8 items-center gap-1.5 rounded border px-3 text-xs font-medium"
            >
              <Upload className="h-3.5 w-3.5" />
              Import File
            </button>
            <button
              onClick={loadStarterProject}
              className="k-hover k-border k-text flex h-8 items-center gap-1.5 rounded border px-3 text-xs font-medium"
            >
              <Box className="h-3.5 w-3.5 text-[var(--k-accent)]" />
              Load Starter Bracket
            </button>
            <button
              onClick={() => newBlankProject()}
              className="k-primary-btn flex h-8 items-center gap-1.5 rounded px-3 text-xs font-semibold"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              New Part
            </button>
          </div>
        </div>

        <div className="relative mt-6 max-w-sm">
          <Search className="k-text-faint pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved projects..."
            className="k-panel k-border k-text h-8 w-full rounded border pr-3 pl-8 text-xs"
          />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((p) => {
            const isActive = p.id === doc.id;
            return (
              <div
                key={p.id}
                className={`k-panel flex flex-col justify-between rounded border p-4 transition-colors ${
                  isActive ? 'border-[var(--k-primary)]' : 'k-border'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="k-text truncate text-sm font-semibold">{p.name}</h2>
                    {isActive && (
                      <span className="shrink-0 text-[10px] font-medium text-[var(--k-accent)]">
                        Open
                      </span>
                    )}
                  </div>
                  <p className="k-text-muted mt-1 line-clamp-2 text-xs">
                    {p.description || 'Parametric mechanical CAD document'}
                  </p>
                  <div className="k-text-faint mt-3 flex items-center gap-2 font-mono-num text-[11px]">
                    <span>Rev {p.revision}</span>
                    <span>·</span>
                    <span>{p.featureCount} features</span>
                    <span>·</span>
                    <span>{new Date(p.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="k-border-subtle mt-4 flex items-center justify-between border-t pt-3">
                  <button
                    onClick={() => openLocalProject(p.id)}
                    className="k-primary-btn flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Open
                  </button>
                  <button
                    onClick={() => deleteLocalProject(p.id)}
                    className="k-hover rounded p-1.5 text-[var(--k-danger)]"
                    title="Delete local project"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="k-panel k-border k-text-muted mt-6 rounded border p-8 text-center text-xs">
            No saved projects match your filter. Create a new part or import a <span className="font-mono-num">.kcad</span> file.
          </div>
        )}
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".kcad,.json,.stl,.obj"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) await importFile(f);
          e.target.value = '';
        }}
        className="hidden"
      />
    </div>
  );
};
