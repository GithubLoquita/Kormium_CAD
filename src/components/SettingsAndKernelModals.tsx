import React from 'react';
import { X, Check, Minus } from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { getActiveKernel } from '../cad/kernelAdapter';
import { OCCT_WASM_TARGET_CAPABILITIES } from '../cad/occtWasmStub';

export const SettingsModal: React.FC = () => {
  const isOpen = useCadStore((s) => s.isSettingsOpen);
  const setSettingsOpen = useCadStore((s) => s.setSettingsOpen);
  const doc = useCadStore((s) => s.doc);
  const updateDocumentMeta = useCadStore((s) => s.updateDocumentMeta);
  const theme = useCadStore((s) => s.theme);
  const setTheme = useCadStore((s) => s.setTheme);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="k-panel k-border w-full max-w-lg rounded border shadow-2xl">
        <div className="k-sidebar k-border flex items-center justify-between border-b px-4 py-3">
          <h2 className="k-text text-sm font-semibold">Document & Workspace Settings</h2>
          <button
            onClick={() => setSettingsOpen(false)}
            className="k-hover k-text-muted hover:k-text rounded p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2 flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Document Name</span>
              <input
                value={doc.name}
                onChange={(e) => updateDocumentMeta({ name: e.target.value })}
                className="k-panel-alt k-border k-text h-8 rounded border px-2.5 text-xs"
              />
            </label>
            <label className="col-span-2 flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Description</span>
              <input
                value={doc.description}
                onChange={(e) => updateDocumentMeta({ description: e.target.value })}
                className="k-panel-alt k-border k-text h-8 rounded border px-2.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Author</span>
              <input
                value={doc.author}
                onChange={(e) => updateDocumentMeta({ author: e.target.value })}
                className="k-panel-alt k-border k-text h-8 rounded border px-2.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Revision</span>
              <input
                value={doc.revision}
                onChange={(e) => updateDocumentMeta({ revision: e.target.value })}
                className="k-panel-alt k-border k-text font-mono-num h-8 rounded border px-2.5 text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Model Units</span>
              <select
                value={doc.units}
                onChange={(e) =>
                  updateDocumentMeta({ units: e.target.value as 'mm' | 'cm' | 'm' | 'in' })
                }
                className="k-panel-alt k-border k-text h-8 rounded border px-2 text-xs"
              >
                <option value="mm">Millimeters (mm)</option>
                <option value="cm">Centimeters (cm)</option>
                <option value="m">Meters (m)</option>
                <option value="in">Inches (in)</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="k-text-faint text-[10px]">Appearance</span>
              <div className="flex h-8 gap-1">
                <button
                  onClick={() => setTheme('dark')}
                  className={`flex-1 rounded border text-xs font-medium ${
                    theme === 'dark' ? 'k-primary-btn border-transparent' : 'k-border k-text-muted'
                  }`}
                >
                  Dark
                </button>
                <button
                  onClick={() => setTheme('light')}
                  className={`flex-1 rounded border text-xs font-medium ${
                    theme === 'light' ? 'k-primary-btn border-transparent' : 'k-border k-text-muted'
                  }`}
                >
                  Light
                </button>
              </div>
            </label>
          </div>

          <div className="k-border-subtle border-t pt-3">
            <div className="k-text-muted mb-2 text-[11px] font-semibold">Keyboard Shortcuts</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 font-mono-num text-[11px]">
              <div className="flex justify-between">
                <span className="k-text-faint">Save Local</span>
                <span className="k-text">Ctrl/⌘ + S</span>
              </div>
              <div className="flex justify-between">
                <span className="k-text-faint">Undo / Redo</span>
                <span className="k-text">Ctrl/⌘ + Z / Y</span>
              </div>
              <div className="flex justify-between">
                <span className="k-text-faint">Fit All</span>
                <span className="k-text">F</span>
              </div>
              <div className="flex justify-between">
                <span className="k-text-faint">Delete Solid</span>
                <span className="k-text">Delete</span>
              </div>
              <div className="flex justify-between">
                <span className="k-text-faint">Move / Rotate</span>
                <span className="k-text">G / R</span>
              </div>
              <div className="flex justify-between">
                <span className="k-text-faint">Persp / Ortho</span>
                <span className="k-text">P</span>
              </div>
            </div>
          </div>
        </div>

        <div className="k-border flex justify-end border-t px-4 py-2.5">
          <button
            onClick={() => setSettingsOpen(false)}
            className="k-primary-btn rounded px-4 py-1.5 text-xs font-medium"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export const KernelArchitectureModal: React.FC = () => {
  const isOpen = useCadStore((s) => s.isKernelModalOpen);
  const setOpen = useCadStore((s) => s.setKernelModalOpen);

  if (!isOpen) return null;

  const active = getActiveKernel().getCapabilities();
  const target = OCCT_WASM_TARGET_CAPABILITIES;

  const rows: [string, boolean, boolean][] = [
    ['Exact B-Rep NURBS Solids', active.isExactBrep, target.isExactBrep],
    ['STEP / STP Exchange', active.supportsStepExchange, target.supportsStepExchange],
    ['IGES / IGS Exchange', active.supportsIgesExchange, target.supportsIgesExchange],
    ['STL Mesh Export & Import', active.supportsStlExchange, target.supportsStlExchange],
    ['OBJ Mesh Export & Import', active.supportsObjExchange, target.supportsObjExchange],
    ['GLTF 2.0 Scene Export', active.supportsGltfExchange, target.supportsGltfExchange],
    ['Exact Boolean Union / Cut / Intersect', active.supportsExactBooleans, target.supportsExactBooleans],
    ['Topological Fillet & Chamfer', active.supportsFilletChamfer, target.supportsFilletChamfer],
  ];

  const mark = (v: boolean) =>
    v ? (
      <Check className="mx-auto h-4 w-4 text-[var(--k-accent)]" />
    ) : (
      <Minus className="mx-auto h-4 w-4 k-text-faint" />
    );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="k-panel k-border w-full max-w-xl rounded border shadow-2xl">
        <div className="k-sidebar k-border flex items-center justify-between border-b px-4 py-3">
          <h2 className="k-text text-sm font-semibold">CAD Geometry Kernel Adapter</h2>
          <button
            onClick={() => setOpen(false)}
            className="k-hover k-text-muted hover:k-text rounded p-1"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 text-xs">
          <p className="k-text-muted leading-relaxed">{active.disclaimer}</p>

          <div className="k-border overflow-hidden rounded border">
            <table className="w-full text-left text-[11px]">
              <thead className="k-sidebar k-border-subtle border-b">
                <tr>
                  <th className="k-text px-3 py-2 font-semibold">Capability</th>
                  <th className="k-text px-3 py-2 text-center font-semibold">Active (v0.1 Preview)</th>
                  <th className="k-text px-3 py-2 text-center font-semibold">Target (OCCT WASM)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, a, t]) => (
                  <tr key={label} className="k-border-subtle border-t">
                    <td className="k-text-muted px-3 py-1.5">{label}</td>
                    <td className="px-3 py-1.5 text-center">{mark(a)}</td>
                    <td className="px-3 py-1.5 text-center">{mark(t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="k-panel-alt k-border-subtle rounded border p-3 font-mono-num text-[10px] k-text-muted">
            Interface: src/cad/kernelAdapter.ts (CadKernelAdapter)
            <br />
            Active impl: PreviewThreeKernelAdapter (engineId: &quot;{active.engineId}&quot;)
            <br />
            Planned impl: src/cad/occtWasmStub.ts → Emscripten OCCT WASM / FastAPI service
          </div>
        </div>

        <div className="k-border flex justify-end border-t px-4 py-2.5">
          <button
            onClick={() => setOpen(false)}
            className="k-primary-btn rounded px-4 py-1.5 text-xs font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
