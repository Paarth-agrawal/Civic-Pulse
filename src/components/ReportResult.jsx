// ReportResult.jsx
import { X } from "lucide-react";
import StatusStamp from "./StatusStamp";
import SeverityBadge from "./SeverityBadge";
import { getCategoryMeta } from "../data/categories";

export default function ReportResult({ result, onClose }) {
  if (!result) return null;
  const { classification, duplicate, address, photoPreview } = result;
  const meta = getCategoryMeta(classification.category);
  const Icon = meta.icon;
  const isDuplicate = duplicate.isDuplicate && duplicate.matchedReportId;

  return (
    <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-paper w-full sm:max-w-lg sm:rounded-sm rounded-t-2xl max-h-[92vh] overflow-y-auto border border-line shadow-2xl">
        <div className="sticky top-0 bg-paper border-b border-line px-5 py-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide">Agent Decision</p>
            <h2 className="font-display text-lg font-semibold text-ink">
              {isDuplicate ? "Linked to existing report" : "Report filed"}
            </h2>
          </div>
          <button onClick={onClose} className="text-ink/50 hover:text-ink p-1" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {photoPreview && (
            <img src={photoPreview} alt="" className="w-full h-44 object-cover rounded-sm border border-line" />
          )}

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-sm bg-ink/5 flex items-center justify-center flex-shrink-0">
                <Icon size={18} className="text-ink/70" />
              </div>
              <div>
                <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide">{meta.label}</p>
                <h3 className="font-display font-medium text-lg text-ink leading-tight">{classification.title}</h3>
              </div>
            </div>
            <StatusStamp status={isDuplicate ? "routed" : "routed"} animate size="sm" />
          </div>

          <p className="text-sm text-ink/70 leading-relaxed">{classification.summary}</p>

          <div className="flex items-center gap-2">
            <SeverityBadge severity={classification.severity} />
            <span className="text-xs font-mono text-ink/50">{classification.reasoning}</span>
          </div>

          <div className="bg-paper2 rounded-sm border border-line p-3.5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-ink/50 font-mono text-xs uppercase tracking-wide">Routed to</span>
              <span className="text-ink font-medium">{classification.department}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-ink/50 font-mono text-xs uppercase tracking-wide">Location</span>
              <span className="text-ink font-medium">{address}</span>
            </div>
          </div>

          {isDuplicate ? (
            <div className="bg-municipal/10 border border-municipal/25 rounded-sm p-3.5 text-sm text-municipal">
              <p className="font-medium mb-1">The agent found a matching open report nearby.</p>
              <p className="text-xs opacity-90">{duplicate.reasoning} Your report has been added as a supporting verification, which boosts its priority instead of creating a duplicate ticket.</p>
            </div>
          ) : (
            <div className="bg-resolved/10 border border-resolved/25 rounded-sm p-3.5 text-sm text-resolved">
              <p className="font-medium mb-1">No matching report found nearby.</p>
              <p className="text-xs opacity-90">This has been filed as a new ticket and routed automatically — no human had to triage it.</p>
            </div>
          )}

          <button
            onClick={onClose}
            className="w-full bg-ink text-paper font-display font-medium tracking-wide py-3 rounded-sm hover:bg-ink/90 transition-colors"
          >
            Back to feed
          </button>
        </div>
      </div>
    </div>
  );
}
