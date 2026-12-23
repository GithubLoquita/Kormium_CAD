import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  ChevronDown,
  Circle,
  Cone,
  Download,
  FilePlus2,
  FolderOpen,
  Moon,
  PenTool,
  Redo2,
  Save,
  Settings,
  Sun,
  Torus,
  Triangle,
  Undo2,
  Upload,
  Cylinder as CylinderIcon,
  FileSpreadsheet,
  FolderKanban,
  Cuboid,
} from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import type { FeatureType, WorkspaceView } from '../cad/types';

export const TopToolbar: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const dirty = useCadStore((s) => s.dirty);
  const past = useCadStore((s) => s.past);
  const future = useCadStore((s) => s.future);
  const theme = useCadStore((s) => s.theme);
  const workspaceView = useCadStore((s) => s.workspaceView);

  const newBlankProject = useCadStore((s) => s.newBlankProject);
  const saveCurrentProject = useCadStore((s) => s.saveCurrentProject);
  const downloadKcadFile = useCadStore((s) => s.downloadKcadFile);
  const importFile = useCadStore((s) => s.importFile);
  const exportStl = useCadStore((s) => s.exportStl);
  const exportObj = useCadStore((s) => s.exportObj);
  const exportGltf = useCadStore((s) => s.exportGltf);
  const undo = useCadStore((s) => s.undo);
  const redo = useCadStore((s) => s.redo);
  const addPrimitive = useCadStore((s) => s.addPrimitive);
  const setSketcherOpen = useCadStore((s) => s.setSketcherOpen);
  const setSettingsOpen = useCadStore((s) => s.setSettingsOpen);
  const setWorkspaceView = useCadStore((s) => s.setWorkspaceView);
  const toggleTheme = useCadStore((s) => s.toggleTheme);
  const updateDocumentMeta = useCadStore((s) => s.updateDocumentMeta);

  const [exportOpen, setExportOpen] = useState(false);
  const [primitivesOpen, setPrimitivesOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(doc.name);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const primRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTitleDraft(doc.name);
  }, [doc.name]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) setExportOpen(false);
      if (primRef.current && !primRef.current.contains(e.target as Node)) setPrimitivesOpen(false);
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, []);

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== doc.name) {
      updateDocumentMeta({ name: trimmed });
    } else {
      setTitleDraft(doc.name);
    }
    setEditingTitle(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await importFile(file);
    }
    e.target.value = '';
  };

  const primitives: { type: Exclude<FeatureType, 'extrude' | 'imported'>; label: string; icon: React.ReactNode }[] = [
    { type: 'box', label: 'Box', icon: <Box className="h-3.5 w-3.5" /> },
    { type: 'cylinder', label: 'Cylinder', icon: <CylinderIcon className="h-3.5 w-3.5" /> },
    { type: 'sphere', label: 'Sphere', icon: <Circle className="h-3.5 w-3.5" /> },
    { type: 'cone', label: 'Cone', icon: <Cone className="h-3.5 w-3.5" /> },
    { type: 'torus', label: 'Torus', icon: <Torus className="h-3.5 w-3.5" /> },
    { type: 'wedge', label: 'Wedge', icon: <Triangle className="h-3.5 w-3.5" /> },
  ];

  const views: { id: WorkspaceView; label: string; icon: React.ReactNode }[] = [
    { id: 'editor', label: '3D Part', icon: <Cuboid className="h-3.5 w-3.5" /> },
    { id: 'drawing', label: 'Drawing', icon: <FileSpreadsheet className="h-3.5 w-3.5" /> },
    { id: 'projects', label: 'Projects', icon: <FolderKanban className="h-3.5 w-3.5" /> },
  ];

  return (
    <header className="k-sidebar k-border z-30 flex h-12 w-full shrink-0 items-center justify-between gap-2 border-b px-3 select-none">
      {/* Left: Brand & File Controls */}
      <div className="flex min-w-0 items-center gap-2">
        <button
          onClick={() => setWorkspaceView('editor')}
          className="flex shrink-0 items-center gap-2 pr-2"
          title="KRONIUM CAD — Design Beyond Dimensions"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="shrink-0"
            aria-hidden="true"
          >
            <path
              d="M12 2L20.66 7V17L12 22L3.34 17V7L12 2Z"
              stroke="var(--k-primary)"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M12 6.5L16.76 9.25V14.75L12 17.5L7.24 14.75V9.25L12 6.5Z"
              fill="var(--k-accent)"
              fillOpacity="0.22"
              stroke="var(--k-accent)"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-[13px] font-bold tracking-[0.06em] whitespace-nowrap k-text">
            KRONIUM CAD
          </span>
        </button>

        <div className="k-border h-5 w-px border-r" />

        {/* Project Name */}
        <div className="hidden min-w-0 items-center gap-1 lg:flex">
          {editingTitle ? (
            <input
              autoFocus
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') {
                  setTitleDraft(doc.name);
                  setEditingTitle(false);
                }
              }}
              className="k-panel k-border k-text h-7 w-44 rounded border px-2 text-xs font-medium"
            />
          ) : (
            <button
              onClick={() => setEditingTitle(true)}
              className="k-hover k-text max-w-[190px] truncate rounded px-2 py-1 text-xs font-medium whitespace-nowrap"
              title="Click to rename document"
            >
              {doc.name}
              {dirty ? <span className="ml-1 text-[var(--k-accent)]">*</span> : null}
            </button>
          )}
        </div>

        {/* File action icons */}
        <div className="flex items-center gap-0.5">
          <button
            onClick={() => newBlankProject()}
            className="k-hover k-text-muted hover:k-text rounded p-1.5 transition-colors"
            title="New blank project"
          >
            <FilePlus2 className="h-4 w-4" />
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="k-hover k-text-muted hover:k-text rounded p-1.5 transition-colors"
            title="Open .kcad or import .stl / .obj"
          >
            <FolderOpen className="h-4 w-4" />
          </button>
          <button
            onClick={saveCurrentProject}
            className="k-hover k-text-muted hover:k-text rounded p-1.5 transition-colors"
            title="Save project to local storage (Ctrl+S)"
          >
            <Save className="h-4 w-4" />
          </button>

          <div className="k-border mx-1 h-4 w-px border-r" />

          <button
            onClick={undo}
            disabled={past.length === 0}
            className="k-hover k-text-muted rounded p-1.5 transition-colors disabled:opacity-30"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            className="k-hover k-text-muted rounded p-1.5 transition-colors disabled:opacity-30"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Center: Modeling Tools & Workspace Switcher */}
      <div className="flex items-center gap-2">
        {workspaceView === 'editor' && (
          <div className="flex items-center gap-1">
            <div ref={primRef} className="relative">
              <button
                onClick={() => setPrimitivesOpen((v) => !v)}
                className="k-panel k-border k-text flex h-8 items-center gap-1.5 rounded border px-2.5 text-xs font-medium whitespace-nowrap transition-colors hover:border-[var(--k-primary)]"
              >
                <Box className="h-3.5 w-3.5 text-[var(--k-primary)]" />
                <span className="hidden sm:inline">Add Solid</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>
              {primitivesOpen && (
                <div className="k-panel k-border absolute top-9 left-0 z-40 w-44 rounded border p-1 shadow-lg">
                  <div className="k-text-faint px-2 py-1 text-[10px] font-medium">
                    Preview primitives
                  </div>
                  {primitives.map((p) => (
                    <button
                      key={p.type}
                      onClick={() => {
                        addPrimitive(p.type);
                        setPrimitivesOpen(false);
                      }}
                      className="k-hover k-text flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-xs transition-colors"
                    >
                      <span className="k-text-muted">{p.icon}</span>
                      <span>{p.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setSketcherOpen(true)}
              className="k-primary-btn flex h-8 items-center gap-1.5 rounded px-2.5 text-xs font-medium whitespace-nowrap transition-colors"
              title="Open 2D Sketcher and Extrude Solid"
            >
              <PenTool className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sketch & Extrude</span>
            </button>
          </div>
        )}

        <div className="k-panel-alt k-border hidden items-center rounded border p-0.5 md:flex">
          {views.map((v) => (
            <button
              key={v.id}
              onClick={() => setWorkspaceView(v.id)}
              className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                workspaceView === v.id
                  ? 'k-panel k-text shadow-sm'
                  : 'k-text-muted hover:k-text'
              }`}
            >
              {v.icon}
              <span>{v.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Right: Import/Export, Theme, Settings */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          onClick={() => fileInputRef.current?.click()}
          className="k-hover k-border k-text hidden h-8 items-center gap-1.5 rounded border px-2.5 text-xs font-medium whitespace-nowrap sm:flex"
          title="Import .kcad, .stl, or .obj file"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Import</span>
        </button>

        <div ref={exportRef} className="relative">
          <button
            onClick={() => setExportOpen((v) => !v)}
            className="k-hover k-border k-text flex h-8 items-center gap-1.5 rounded border px-2.5 text-xs font-medium whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
            <ChevronDown className="h-3 w-3 opacity-60" />
          </button>
          {exportOpen && (
            <div className="k-panel k-border absolute top-9 right-0 z-40 w-56 rounded border p-1 shadow-lg">
              <div className="k-text-faint px-2 py-1 text-[10px] font-medium">
                Native project format
              </div>
              <button
                onClick={() => {
                  downloadKcadFile();
                  setExportOpen(false);
                }}
                className="k-hover k-text flex w-full items-center justify-between rounded px-2 py-1.5 text-xs"
              >
                <span>KRONIUM Project</span>
                <span className="font-mono-num k-text-faint text-[10px]">.kcad</span>
              </button>
              <div className="k-border-subtle my-1 border-t" />
              <div className="k-text-faint px-2 py-1 text-[10px] font-medium">
                Mesh exchange (Preview kernel)
              </div>
              <button
                onClick={() => {
                  exportStl(true);
                  setExportOpen(false);
                }}
                className="k-hover k-text flex w-full items-center justify-between rounded px-2 py-1.5 text-xs"
              >
                <span>Binary STL Mesh</span>
                <span className="font-mono-num k-text-faint text-[10px]">.stl</span>
              </button>
              <button
                onClick={() => {
                  exportObj();
                  setExportOpen(false);
                }}
                className="k-hover k-text flex w-full items-center justify-between rounded px-2 py-1.5 text-xs"
              >
                <span>Wavefront OBJ</span>
                <span className="font-mono-num k-text-faint text-[10px]">.obj</span>
              </button>
              <button
                onClick={() => {
                  void exportGltf();
                  setExportOpen(false);
                }}
                className="k-hover k-text flex w-full items-center justify-between rounded px-2 py-1.5 text-xs"
              >
                <span>GLTF 2.0 Scene</span>
                <span className="font-mono-num k-text-faint text-[10px]">.gltf</span>
              </button>
              <div className="k-border-subtle my-1 border-t" />
              <div className="k-text-faint px-2 py-1.5 text-[10px] leading-snug">
                STEP / IGES B-Rep export requires OCCT WASM or backend service (not yet linked).
              </div>
            </div>
          )}
        </div>

        <button
          onClick={toggleTheme}
          className="k-hover k-text-muted hover:k-text rounded p-1.5 transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          onClick={() => setSettingsOpen(true)}
          className="k-hover k-text-muted hover:k-text rounded p-1.5 transition-colors"
          title="Document & workspace settings"
        >
          <Settings className="h-4 w-4" />
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".kcad,.json,.stl,.obj,.step,.stp,.iges,.igs"
        onChange={handleFileChange}
        className="hidden"
      />
    </header>
  );
};
