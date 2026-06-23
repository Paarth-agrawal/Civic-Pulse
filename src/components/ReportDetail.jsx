// ReportDetail.jsx
import { X, MapPin, ThumbsUp, ShieldCheck } from "lucide-react";
import StatusStamp from "./StatusStamp";
import SeverityBadge from "./SeverityBadge";
import { getCategoryMeta } from "../data/categories";

const TIMELINE_ORDER = ["reported", "routed", "in_progress", "resolved"];
const TIMELINE_LABELS = {
  reported: "Reported by citizen",
  routed: "Auto-routed to department",
  in_progress: "Work in progress",
  resolved: "Resolved",
};

export default function ReportDetail({ report, onClose, onUpvote, onVerify, hasUpvoted, hasVerified }) {
  if (!report) return null;
  const meta = getCategoryMeta(report.category);
  const Icon = meta.icon;
  const currentIdx = TIMELINE_ORDER.indexOf(report.status);

  return (
    <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-paper w-full sm:max-w-lg sm:rounded-sm rounded-t-2xl max-h-[92vh] overflow-y-auto border border-line shadow-2xl">
        <div className="sticky top-0 bg-paper border-b border-line px-5 py-4 flex items-center justify-between">
          <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide">{report.id}</p>
          <button onClick={onClose} className="text-ink/50 hover:text-ink p-1" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {report.photoUrl && (
            <img src={report.photoUrl} alt="" className="w-full h-44 object-cover rounded-sm border border-line" />
          )}

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-sm bg-ink/5 flex items-center justify-center flex-shrink-0">
                <Icon size={18} className="text-ink/70" />
              </div>
              <div>
                <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide">{meta.label} &middot; {report.department}</p>
                <h3 className="font-display font-medium text-lg text-ink leading-tight">{report.title}</h3>
              </div>
            </div>
            <StatusStamp status={report.status} />
          </div>

          <p className="text-sm text-ink/70 leading-relaxed">{report.summary}</p>
          {report.description && report.description !== report.summary && (
            <p className="text-xs text-ink/50 leading-relaxed border-l-2 border-line pl-3 italic">"{report.description}"</p>
          )}

          <div className="flex items-center gap-2 text-xs text-ink/50 font-mono">
            <MapPin size={13} /> {report.address}
            <SeverityBadge severity={report.severity} />
          </div>

          {/* Timeline */}
          <div>
            <p className="text-xs font-mono uppercase tracking-wide text-ink/50 mb-3">Status timeline</p>
            <div className="space-y-0">
              {TIMELINE_ORDER.map((status, i) => {
                const reached = i <= currentIdx;
                const isLast = i === TIMELINE_ORDER.length - 1;
                return (
                  <div key={status} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-2.5 h-2.5 rounded-full ${reached ? "bg-municipal" : "bg-line"}`} />
                      {!isLast && <div className={`w-px flex-1 min-h-[20px] ${reached && i < currentIdx ? "bg-municipal" : "bg-line"}`} />}
                    </div>
                    <p className={`text-sm pb-4 -mt-0.5 ${reached ? "text-ink font-medium" : "text-ink/35"}`}>
                      {TIMELINE_LABELS[status]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => onUpvote(report.id)}
              disabled={hasUpvoted}
              className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-sm border transition-colors ${
                hasUpvoted ? "border-municipal/30 bg-municipal/10 text-municipal" : "border-line text-ink/60 hover:border-municipal hover:text-municipal"
              }`}
            >
              <ThumbsUp size={14} /> {report.upvotes} upvotes
            </button>
            <button
              onClick={() => onVerify(report.id)}
              disabled={hasVerified}
              className={`flex items-center gap-1.5 text-sm font-medium px-3 py-2 rounded-sm border transition-colors ${
                hasVerified ? "border-resolved/30 bg-resolved/10 text-resolved" : "border-line text-ink/60 hover:border-resolved hover:text-resolved"
              }`}
            >
              <ShieldCheck size={14} /> {report.verifications} confirmed seeing this too
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
