// SeverityBadge.jsx

const SEVERITY_CONFIG = {
  low: { label: "Low", color: "#6B7280", bg: "#E5E7EB" },
  medium: { label: "Medium", color: "#92611A", bg: "#F3E3BD" },
  high: { label: "High", color: "#C5421F", bg: "#FBE0D6" },
  critical: { label: "Critical", color: "#FFFFFF", bg: "#E8542C" },
};

export default function SeverityBadge({ severity }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.low;
  return (
    <span
      className="inline-flex items-center font-mono text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-sm"
      style={{ color: cfg.color, backgroundColor: cfg.bg }}
    >
      {cfg.label}
    </span>
  );
}
