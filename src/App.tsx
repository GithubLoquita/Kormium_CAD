/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { TopToolbar } from './components/TopToolbar';
import { LeftSidebar } from './components/LeftSidebar';
import { RightPropertiesPanel } from './components/RightPropertiesPanel';
import { BottomPanel } from './components/BottomPanel';
import { ProjectManagerView } from './components/ProjectManagerView';
import { SettingsModal, KernelArchitectureModal } from './components/SettingsAndKernelModals';
import { Viewport3D } from './viewport/Viewport3D';
import { SketcherModal } from './sketcher/SketcherModal';
import { DrawingSheetView } from './drawing/DrawingSheetView';
import { useCadStore } from './store/cadStore';

export default function App() {
  const workspaceView = useCadStore((s) => s.workspaceView);
  const theme = useCadStore((s) => s.theme);

  const [leftWidth, setLeftWidth] = useState(252);
  const [rightWidth, setRightWidth] = useState(280);
  const dragRef = useRef<{ side: 'left' | 'right'; startX: number; startW: number } | null>(null);

  // Sync theme class on root element
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  // Global CAD keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingText =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      const store = useCadStore.getState();

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        store.saveCurrentProject();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        if (isEditingText) return;
        e.preventDefault();
        if (e.shiftKey) store.redo();
        else store.undo();
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        if (isEditingText) return;
        e.preventDefault();
        store.redo();
        return;
      }

      if (e.key === 'Escape') {
        if (store.isSketcherOpen) store.setSketcherOpen(false);
        else if (store.isSettingsOpen) store.setSettingsOpen(false);
        else if (store.isKernelModalOpen) store.setKernelModalOpen(false);
        else store.selectFeature(null);
        return;
      }

      if (isEditingText || store.isSketcherOpen || store.isSettingsOpen || store.isKernelModalOpen) {
        return;
      }

      if (store.workspaceView !== 'editor') return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (store.selectedFeatureId) {
          e.preventDefault();
          store.deleteFeature(store.selectedFeatureId);
        }
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        store.requestCameraPreset('fit-all');
      } else if (e.key.toLowerCase() === 'g') {
        store.setGizmoMode('translate');
      } else if (e.key.toLowerCase() === 'r') {
        store.setGizmoMode('rotate');
      } else if (e.key.toLowerCase() === 'p') {
        store.setCameraProjection(
          store.cameraProjection === 'perspective' ? 'orthographic' : 'perspective',
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Resizable sidebar drag listeners
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const dx = e.clientX - drag.startX;
      if (drag.side === 'left') {
        setLeftWidth(Math.max(196, Math.min(380, drag.startW + dx)));
      } else {
        setRightWidth(Math.max(230, Math.min(400, drag.startW - dx)));
      }
    };
    const onUp = () => {
      dragRef.current = null;
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  const startResize = (side: 'left' | 'right', e: React.MouseEvent) => {
    e.preventDefault();
    dragRef.current = {
      side,
      startX: e.clientX,
      startW: side === 'left' ? leftWidth : rightWidth,
    };
    document.body.style.cursor = 'col-resize';
  };

  return (
    <div className="k-bg k-text flex h-screen w-screen flex-col overflow-hidden">
      <div className="print:hidden">
        <TopToolbar />
      </div>

      {/* Main Workspace Area */}
      {workspaceView === 'editor' && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1">
            {/* Left Sidebar */}
            <div
              className="hidden h-full shrink-0 md:block"
              style={{ width: `${leftWidth}px` }}
            >
              <LeftSidebar />
            </div>

            {/* Left Resize Handle */}
            <div
              onMouseDown={(e) => startResize('left', e)}
              className="hidden w-1 shrink-0 cursor-col-resize transition-colors hover:bg-[var(--k-primary)]/40 md:block"
              title="Drag to resize sidebar"
            />

            {/* Central 3D Viewport */}
            <main className="relative min-w-0 flex-1">
              <Viewport3D />
            </main>

            {/* Right Resize Handle */}
            <div
              onMouseDown={(e) => startResize('right', e)}
              className="hidden w-1 shrink-0 cursor-col-resize transition-colors hover:bg-[var(--k-primary)]/40 lg:block"
              title="Drag to resize properties panel"
            />

            {/* Right Properties Panel */}
            <div
              className="hidden h-full shrink-0 lg:block"
              style={{ width: `${rightWidth}px` }}
            >
              <RightPropertiesPanel />
            </div>
          </div>

          <BottomPanel />
        </div>
      )}

      {workspaceView === 'drawing' && (
        <main className="min-h-0 flex-1">
          <DrawingSheetView />
        </main>
      )}

      {workspaceView === 'projects' && (
        <main className="min-h-0 flex-1">
          <ProjectManagerView />
        </main>
      )}

      {/* Modals */}
      <SketcherModal />
      <SettingsModal />
      <KernelArchitectureModal />
    </div>
  );
}
