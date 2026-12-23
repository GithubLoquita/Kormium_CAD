import React, { useMemo, useRef } from 'react';
import { Download, Printer } from 'lucide-react';
import { useCadStore } from '../store/cadStore';
import { sanitizeFilename, triggerDownload } from '../cad/projectFormat';
import { getMaterialById } from '../cad/materials';

interface ProjectedRect {
  id: string;
  name: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  isHole?: boolean;
}

export const DrawingSheetView: React.FC = () => {
  const doc = useCadStore((s) => s.doc);
  const featureStats = useCadStore((s) => s.featureStats);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const activeFeatures = useMemo(
    () => doc.features.filter((f) => f.visible && !f.suppressed),
    [doc.features],
  );

  // Compute real overall world bounding extents from live feature stats
  const bounds = useMemo(() => {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;

    for (const f of activeFeatures) {
      const st = featureStats[f.id];
      if (!st) continue;
      const [px, py, pz] = f.position;
      minX = Math.min(minX, px + st.boundingBox.min[0]);
      maxX = Math.max(maxX, px + st.boundingBox.max[0]);
      minY = Math.min(minY, py + st.boundingBox.min[1]);
      maxY = Math.max(maxY, py + st.boundingBox.max[1]);
      minZ = Math.min(minZ, pz + st.boundingBox.min[2]);
      maxZ = Math.max(maxZ, pz + st.boundingBox.max[2]);
    }
    if (!Number.isFinite(minX)) {
      return { minX: -50, maxX: 50, minY: 0, maxY: 60, minZ: -50, maxZ: 50, w: 100, h: 60, d: 100 };
    }
    return {
      minX,
      maxX,
      minY,
      maxY,
      minZ,
      maxZ,
      w: Math.max(maxX - minX, 1),
      h: Math.max(maxY - minY, 1),
      d: Math.max(maxZ - minZ, 1),
    };
  }, [activeFeatures, featureStats]);

  const frontRects: ProjectedRect[] = activeFeatures.map((f) => {
    const st = featureStats[f.id];
    const [px, py] = f.position;
    return {
      id: f.id,
      name: f.name,
      x1: px + (st?.boundingBox.min[0] ?? -10),
      x2: px + (st?.boundingBox.max[0] ?? 10),
      y1: py + (st?.boundingBox.min[1] ?? -10),
      y2: py + (st?.boundingBox.max[1] ?? 10),
    };
  });

  const topRects: ProjectedRect[] = activeFeatures.map((f) => {
    const st = featureStats[f.id];
    const [px, , pz] = f.position;
    return {
      id: f.id,
      name: f.name,
      x1: px + (st?.boundingBox.min[0] ?? -10),
      x2: px + (st?.boundingBox.max[0] ?? 10),
      y1: pz + (st?.boundingBox.min[2] ?? -10),
      y2: pz + (st?.boundingBox.max[2] ?? 10),
    };
  });

  const rightRects: ProjectedRect[] = activeFeatures.map((f) => {
    const st = featureStats[f.id];
    const [, py, pz] = f.position;
    return {
      id: f.id,
      name: f.name,
      x1: pz + (st?.boundingBox.min[2] ?? -10),
      x2: pz + (st?.boundingBox.max[2] ?? 10),
      y1: py + (st?.boundingBox.min[1] ?? -10),
      y2: py + (st?.boundingBox.max[1] ?? 10),
    };
  });

  const totalMassG = activeFeatures.reduce((a, f) => a + (featureStats[f.id]?.massGrams ?? 0), 0);

  // Sheet coordinates: ISO A3 landscape ratio 1120 × 760
  const maxDim = Math.max(bounds.w, bounds.h, bounds.d);
  const scale = Math.min(260 / maxDim, 2.2);

  const cxFront = 300;
  const cyFront = 260;
  const cxTop = 300;
  const cyTop = 535;
  const cxRight = 690;
  const cyRight = 260;

  const midX = (bounds.minX + bounds.maxX) / 2;
  const midY = (bounds.minY + bounds.maxY) / 2;
  const midZ = (bounds.minZ + bounds.maxZ) / 2;

  const exportSvg = () => {
    if (!svgRef.current) return;
    const content = new XMLSerializer().serializeToString(svgRef.current);
    triggerDownload(
      new Blob([content], { type: 'image/svg+xml;charset=utf-8' }),
      `${sanitizeFilename(doc.name)}-drawing.svg`,
    );
  };

  return (
    <div className="k-bg flex h-full w-full flex-col overflow-hidden">
      {/* Sub-toolbar */}
      <div className="k-sidebar k-border flex h-11 shrink-0 items-center justify-between border-b px-4 print:hidden">
        <div className="flex items-center gap-3 text-xs">
          <span className="k-text font-semibold">Technical Drawing Sheet (ISO A3 Preview)</span>
          <span className="k-text-faint hidden sm:inline">
            Bounding-box orthographic projections derived from active 3D features
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={exportSvg}
            className="k-hover k-border k-text flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium"
          >
            <Download className="h-3.5 w-3.5" />
            Export SVG
          </button>
          <button
            onClick={() => window.print()}
            className="k-primary-btn flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium"
          >
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </button>
        </div>
      </div>

      {/* Scrollable Sheet Canvas */}
      <div className="flex flex-1 items-center justify-center overflow-auto p-6">
        <svg
          ref={svgRef}
          viewBox="0 0 1120 760"
          className="h-auto w-full max-w-[1120px] rounded border border-[#94a3b8] bg-white shadow-xl"
        >
          {/* Outer Sheet Frame & Margins */}
          <rect x="20" y="20" width="1080" height="720" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
          <rect x="28" y="28" width="1064" height="704" fill="none" stroke="#0f172a" strokeWidth="0.75" />

          {/* FRONT VIEW (X-Y) */}
          <g>
            <text x={cxFront} y="76" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              FRONT VIEW (X-Y)
            </text>
            {/* Centerlines */}
            <line x1={cxFront - bounds.w * scale * 0.65} y1={cyFront} x2={cxFront + bounds.w * scale * 0.65} y2={cyFront} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            <line x1={cxFront} y1={cyFront - bounds.h * scale * 0.65} x2={cxFront} y2={cyFront + bounds.h * scale * 0.65} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            {frontRects.map((r) => {
              const x = cxFront + (r.x1 - midX) * scale;
              const y = cyFront - (r.y2 - midY) * scale;
              const w = Math.max((r.x2 - r.x1) * scale, 1);
              const h = Math.max((r.y2 - r.y1) * scale, 1);
              return (
                <rect
                  key={r.id}
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill="#f8fafc"
                  fillOpacity="0.65"
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
              );
            })}
            {/* Width Dimension Line */}
            <line
              x1={cxFront - (bounds.w * scale) / 2}
              y1={cyFront + (bounds.h * scale) / 2 + 28}
              x2={cxFront + (bounds.w * scale) / 2}
              y2={cyFront + (bounds.h * scale) / 2 + 28}
              stroke="#2563eb"
              strokeWidth="0.9"
            />
            <text
              x={cxFront}
              y={cyFront + (bounds.h * scale) / 2 + 43}
              textAnchor="middle"
              fill="#2563eb"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {bounds.w.toFixed(1)} mm
            </text>
            {/* Height Dimension Line */}
            <line
              x1={cxFront - (bounds.w * scale) / 2 - 28}
              y1={cyFront - (bounds.h * scale) / 2}
              x2={cxFront - (bounds.w * scale) / 2 - 28}
              y2={cyFront + (bounds.h * scale) / 2}
              stroke="#2563eb"
              strokeWidth="0.9"
            />
            <text
              x={cxFront - (bounds.w * scale) / 2 - 36}
              y={cyFront + 4}
              textAnchor="end"
              fill="#2563eb"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              {bounds.h.toFixed(1)}
            </text>
          </g>

          {/* TOP VIEW (X-Z) */}
          <g>
            <text x={cxTop} y="410" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              TOP VIEW (X-Z)
            </text>
            <line x1={cxTop - bounds.w * scale * 0.65} y1={cyTop} x2={cxTop + bounds.w * scale * 0.65} y2={cyTop} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            <line x1={cxTop} y1={cyTop - bounds.d * scale * 0.65} x2={cxTop} y2={cyTop + bounds.d * scale * 0.65} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            {topRects.map((r) => {
              const x = cxTop + (r.x1 - midX) * scale;
              const y = cyTop + (r.y1 - midZ) * scale;
              const w = Math.max((r.x2 - r.x1) * scale, 1);
              const h = Math.max((r.y2 - r.y1) * scale, 1);
              return (
                <rect
                  key={r.id}
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill="#f8fafc"
                  fillOpacity="0.65"
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
              );
            })}
            <text
              x={cxTop}
              y={cyTop + (bounds.d * scale) / 2 + 26}
              textAnchor="middle"
              fill="#2563eb"
              fontSize="11"
              fontFamily="JetBrains Mono, monospace"
            >
              Depth: {bounds.d.toFixed(1)} mm
            </text>
          </g>

          {/* RIGHT SIDE VIEW (Z-Y) */}
          <g>
            <text x={cxRight} y="76" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="600" fontFamily="Plus Jakarta Sans, sans-serif">
              RIGHT VIEW (Z-Y)
            </text>
            <line x1={cxRight - bounds.d * scale * 0.65} y1={cyRight} x2={cxRight + bounds.d * scale * 0.65} y2={cyRight} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            <line x1={cxRight} y1={cyRight - bounds.h * scale * 0.65} x2={cxRight} y2={cyRight + bounds.h * scale * 0.65} stroke="#94a3b8" strokeWidth="0.6" strokeDasharray="8 3 2 3" />
            {rightRects.map((r) => {
              const x = cxRight + (r.x1 - midZ) * scale;
              const y = cyRight - (r.y2 - midY) * scale;
              const w = Math.max((r.x2 - r.x1) * scale, 1);
              const h = Math.max((r.y2 - r.y1) * scale, 1);
              return (
                <rect
                  key={r.id}
                  x={x}
                  y={y}
                  width={w}
                  height={h}
                  fill="#f8fafc"
                  fillOpacity="0.65"
                  stroke="#0f172a"
                  strokeWidth="1.2"
                />
              );
            })}
          </g>

          {/* PARTS LIST (BOM TABLE) */}
          <g transform="translate(650, 420)">
            <rect x="0" y="0" width="420" height="26" fill="#f1f5f9" stroke="#0f172a" strokeWidth="1" />
            <text x="10" y="17" fontSize="10" fontWeight="700" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">ITEM</text>
            <text x="55" y="17" fontSize="10" fontWeight="700" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">PART NAME</text>
            <text x="200" y="17" fontSize="10" fontWeight="700" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">MATERIAL</text>
            <text x="355" y="17" fontSize="10" fontWeight="700" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">MASS (g)</text>
            {activeFeatures.slice(0, 7).map((f, idx) => {
              const y = 26 + idx * 22;
              const mat = getMaterialById(f.materialId);
              const mass = featureStats[f.id]?.massGrams ?? 0;
              return (
                <g key={f.id}>
                  <rect x="0" y={y} width="420" height="22" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.7" />
                  <text x="14" y={y + 15} fontSize="10" fill="#334155" fontFamily="JetBrains Mono, monospace">
                    {idx + 1}
                  </text>
                  <text x="55" y={y + 15} fontSize="10" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
                    {f.name.slice(0, 20)}
                  </text>
                  <text x="200" y={y + 15} fontSize="9.5" fill="#475569" fontFamily="Plus Jakarta Sans, sans-serif">
                    {mat.name.slice(0, 22)}
                  </text>
                  <text x="355" y={y + 15} fontSize="10" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
                    {mass.toFixed(1)}
                  </text>
                </g>
              );
            })}
          </g>

          {/* ISO Title Block */}
          <g transform="translate(650, 622)">
            <rect x="0" y="0" width="420" height="90" fill="#f8fafc" stroke="#0f172a" strokeWidth="1.4" />
            <line x1="0" y1="32" x2="420" y2="32" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="0" y1="62" x2="420" y2="62" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="250" y1="32" x2="250" y2="90" stroke="#0f172a" strokeWidth="0.8" />
            <line x1="340" y1="32" x2="340" y2="90" stroke="#0f172a" strokeWidth="0.8" />
            <text x="12" y="21" fontSize="14" fontWeight="700" fill="#0f172a" fontFamily="Plus Jakarta Sans, sans-serif">
              KRONIUM CAD — {doc.name}
            </text>
            <text x="12" y="51" fontSize="10" fill="#475569" fontFamily="Plus Jakarta Sans, sans-serif">
              Author: {doc.author}
            </text>
            <text x="262" y="51" fontSize="10" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
              REV: {doc.revision}
            </text>
            <text x="352" y="51" fontSize="10" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
              {doc.units.toUpperCase()}
            </text>
            <text x="12" y="80" fontSize="9.5" fill="#64748b" fontFamily="Plus Jakarta Sans, sans-serif">
              Preview Orthographic Envelope (OCCT Hidden-Line Pending)
            </text>
            <text x="262" y="80" fontSize="10" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
              1:{(1 / scale).toFixed(2)}
            </text>
            <text x="352" y="80" fontSize="10" fill="#0f172a" fontFamily="JetBrains Mono, monospace">
              {totalMassG.toFixed(0)} g
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
};
