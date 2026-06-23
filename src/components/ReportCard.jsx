// ReportCard.jsx
import { MapPin, ThumbsUp, ShieldCheck, Clock } from "lucide-react";
import StatusStamp from "./StatusStamp";
import SeverityBadge from "./SeverityBadge";
import { getCategoryMeta } from "../data/categories";

function timeAgo(ts) {
  const diff = Date.now() - ts;
  const hrs = Math.floor(diff / (1000 * 60 * 60));
  if (hrs < 1) return "just now";
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function ReportCard({ report, onOpen, onUpvote, onVerify, hasUpvoted, hasVerified }) {
  const meta = getCategoryMeta(report.category);
  const Icon = meta.icon;

  return (
    <div className="bg-paper2 border border-line rounded-sm overflow-hidden relative animate-riseIn">
      {/* perforated top edge */}
      <div className="perforated h-2 bg-ink/5" />

      <div className="p-4 sm:p-5 cursor-pointer" onClick={() => onOpen(report)}>
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-sm bg-ink/5 flex items-center justify-center flex-shrink-0">
              <Icon size={16} className="text-ink/70" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide truncate">
                {meta.label} &middot; {report.department}
              </p>
              <h3 className="font-display font-medium text-base text-ink leading-tight truncate">
                {report.title}
              </h3>
            </div>
          </div>
          <StatusStamp status={report.status} size="sm" />
        </div>

        <p className="text-sm text-ink/70 leading-snug mb-3 line-clamp-2">{report.summary}</p>

        <div className="flex items-center gap-3 text-xs text-ink/50 font-mono mb-3">
          <span className="flex items-center gap-1">
            <MapPin size={12} /> {report.address}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} /> {timeAgo(report.createdAt)}
          </span>
          <SeverityBadge severity={report.severity} />
        </div>
      </div>

      <div className="flex items-center gap-2 px-4 sm:px-5 pb-4">
        <button
          onClick={(e) => { e.stopPropagation(); onUpvote(report.id); }}
          disabled={hasUpvoted}
          className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-sm border transition-colors ${
            hasUpvoted
              ? "border-municipal/30 bg-municipal/10 text-municipal cursor-default"
              : "border-line text-ink/60 hover:border-municipal hover:text-municipal"
          }`}
        >
          <ThumbsUp size={13} /> {report.upvotes}
        </button>
        <button
          onClick={(e) => { e.stopPropagation(); onVerify(report.id); }}
          disabled={hasVerified}
          className={`flex items-center gap-1.5 text-xs font-medium px-2.5 py-1.5 rounded-sm border transition-colors ${
            hasVerified
              ? "border-resolved/30 bg-resolved/10 text-resolved cursor-default"
              : "border-line text-ink/60 hover:border-resolved hover:text-resolved"
          }`}
        >
          <ShieldCheck size={13} /> {report.verifications} verified
        </button>
      </div>
    </div>
  );
}
