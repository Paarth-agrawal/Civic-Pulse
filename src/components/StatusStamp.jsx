// StatusStamp.jsx
// The signature element of CivicPulse: status is shown as a rotated rubber
// stamp, like a municipal permit slip, rather than a generic colored pill.

const STATUS_CONFIG = {
  reported: { label: "REPORTED", color: "#8A8473", rotate: "-6deg" },
  routed: { label: "ROUTED", color: "#2A4D6E", rotate: "-9deg" },
  in_progress: { label: "IN PROGRESS", color: "#C9A227", rotate: "-7deg" },
  resolved: { label: "RESOLVED", color: "#3D7A5C", rotate: "-10deg" },
};

export default function StatusStamp({ status, size = "md", animate = false }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.reported;
  const sizeClasses = size === "sm" ? "text-[10px] px-2 py-0.5 border-2" : "text-xs px-3 py-1 border-[3px]";

  return (
    <span
      className={`inline-flex items-center font-display font-semibold tracking-wider whitespace-nowrap rounded-sm select-none ${sizeClasses} ${animate ? "animate-stamp" : ""}`}
      style={{
        color: cfg.color,
        borderColor: cfg.color,
        transform: `rotate(${cfg.rotate})`,
        backgroundColor: "transparent",
      }}
      aria-label={`Status: ${cfg.label}`}
    >
      {cfg.label}
    </span>
  );
}

export { STATUS_CONFIG };
