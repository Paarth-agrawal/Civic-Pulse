// MapView.jsx
// A lightweight, self-contained map: it projects lat/lng onto a styled grid
// rather than depending on an external Maps JS API key, so the app works
// immediately without extra setup. Pins are colored by severity.
import { useMemo, useState } from "react";
import { getCategoryMeta } from "../data/categories";

const SEVERITY_DOT = {
  low: "#9CA3AF",
  medium: "#C9A227",
  high: "#E8542C",
  critical: "#C5421F",
};

export default function MapView({ reports, onSelect }) {
  const [hovered, setHovered] = useState(null);

  const bounds = useMemo(() => {
    if (!reports.length) return { minLat: 28.60, maxLat: 28.62, minLng: 77.20, maxLng: 77.22 };
    const lats = reports.map((r) => r.lat);
    const lngs = reports.map((r) => r.lng);
    const pad = 0.003;
    return {
      minLat: Math.min(...lats) - pad,
      maxLat: Math.max(...lats) + pad,
      minLng: Math.min(...lngs) - pad,
      maxLng: Math.max(...lngs) + pad,
    };
  }, [reports]);

  function project(lat, lng) {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * 100;
    const y = 100 - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * 100;
    return { x: Math.min(96, Math.max(4, x)), y: Math.min(96, Math.max(4, y)) };
  }

  return (
    <div className="relative w-full h-full bg-paper2 rounded-sm border border-line overflow-hidden">
      {/* grid lines to suggest a map */}
      <svg className="absolute inset-0 w-full h-full opacity-40" preserveAspectRatio="none">
        <defs>
          <pattern id="civicgrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#D8D2BE" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#civicgrid)" />
      </svg>

      {reports.map((r) => {
        const { x, y } = project(r.lat, r.lng);
        const meta = getCategoryMeta(r.category);
        const Icon = meta.icon;
        const isHovered = hovered === r.id;
        return (
          <button
            key={r.id}
            onClick={() => onSelect(r)}
            onMouseEnter={() => setHovered(r.id)}
            onMouseLeave={() => setHovered(null)}
            style={{ left: `${x}%`, top: `${y}%` }}
            className="absolute -translate-x-1/2 -translate-y-full group z-10"
          >
            <div className="flex flex-col items-center">
              {isHovered && (
                <div className="mb-1 bg-ink text-paper text-xs px-2.5 py-1.5 rounded-sm whitespace-nowrap font-medium shadow-lg max-w-[200px] truncate">
                  {r.title}
                </div>
              )}
              <div
                className="w-7 h-7 rounded-full border-2 border-paper shadow-md flex items-center justify-center transition-transform group-hover:scale-110"
                style={{ backgroundColor: SEVERITY_DOT[r.severity] || SEVERITY_DOT.low }}
              >
                <Icon size={13} className="text-white" />
              </div>
              <div
                className="w-0 h-0 border-l-[5px] border-r-[5px] border-t-[7px] border-l-transparent border-r-transparent -mt-px"
                style={{ borderTopColor: SEVERITY_DOT[r.severity] || SEVERITY_DOT.low }}
              />
            </div>
          </button>
        );
      })}

      <div className="absolute bottom-3 left-3 bg-paper/95 border border-line rounded-sm px-3 py-2 flex items-center gap-3 text-[10px] font-mono uppercase tracking-wide text-ink/60">
        {Object.entries(SEVERITY_DOT).map(([sev, color]) => (
          <span key={sev} className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: color }} />
            {sev}
          </span>
        ))}
      </div>
    </div>
  );
}
