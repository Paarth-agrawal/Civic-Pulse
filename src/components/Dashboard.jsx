// Dashboard.jsx
import { useEffect, useState } from "react";
import { Sparkles, TrendingUp, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { generateImpactSummary } from "../lib/gemini";
import { getCategoryMeta } from "../data/categories";

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="bg-paper2 border border-line rounded-sm p-4">
      <div className="flex items-center justify-between mb-2">
        <p className="font-mono text-[10px] uppercase tracking-wide text-ink/50">{label}</p>
        <Icon size={15} style={{ color: accent }} />
      </div>
      <p className="font-display text-3xl font-semibold text-ink">{value}</p>
    </div>
  );
}

export default function Dashboard({ reports }) {
  const [summaryState, setSummaryState] = useState({ status: "loading", text: "" });

  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "resolved").length;
  const inProgress = reports.filter((r) => r.status === "in_progress").length;
  const critical = reports.filter((r) => r.severity === "critical" && r.status !== "resolved").length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  const categoryCounts = reports.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + 1;
    return acc;
  }, {});
  const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
  const maxCount = sortedCategories.length ? sortedCategories[0][1] : 1;

  useEffect(() => {
    let active = true;
    generateImpactSummary(reports)
      .then((text) => { if (active) setSummaryState({ status: "done", text }); })
      .catch(() => { if (active) setSummaryState({ status: "error", text: "" }); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reports.length]);

  return (
    <div className="space-y-5">
      <div className="bg-ink text-paper rounded-sm p-5 relative overflow-hidden">
        <div className="flex items-start gap-2.5 relative z-10">
          <Sparkles size={18} className="text-amber flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-wide text-paper/50 mb-1.5">Agent-Generated Impact Summary</p>
            {summaryState.status === "loading" ? (
              <p className="text-sm text-paper/60">Generating summary…</p>
            ) : summaryState.status === "error" ? (
              <p className="text-sm text-paper/60">Summary unavailable right now — check your Gemini API key configuration.</p>
            ) : (
              <p className="text-sm leading-relaxed text-paper/90">{summaryState.text}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard label="Total Reports" value={total} icon={TrendingUp} accent="#2A4D6E" />
        <StatCard label="Resolved" value={resolved} icon={CheckCircle2} accent="#3D7A5C" />
        <StatCard label="In Progress" value={inProgress} icon={Clock} accent="#C9A227" />
        <StatCard label="Critical Open" value={critical} icon={AlertTriangle} accent="#E8542C" />
      </div>

      <div className="bg-paper2 border border-line rounded-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <p className="font-mono text-[10px] uppercase tracking-wide text-ink/50">Resolution Rate</p>
          <p className="font-display text-xl font-semibold text-resolved">{resolutionRate}%</p>
        </div>
        <div className="w-full h-2.5 bg-line rounded-full overflow-hidden">
          <div className="h-full bg-resolved rounded-full transition-all duration-700" style={{ width: `${resolutionRate}%` }} />
        </div>
      </div>

      <div className="bg-paper2 border border-line rounded-sm p-5">
        <p className="font-mono text-[10px] uppercase tracking-wide text-ink/50 mb-4">Reports by Category</p>
        <div className="space-y-3">
          {sortedCategories.map(([cat, count]) => {
            const meta = getCategoryMeta(cat);
            const Icon = meta.icon;
            return (
              <div key={cat} className="flex items-center gap-3">
                <Icon size={14} className="text-ink/50 flex-shrink-0" />
                <span className="text-xs text-ink/70 w-32 flex-shrink-0 truncate">{meta.label}</span>
                <div className="flex-1 h-2 bg-line rounded-full overflow-hidden">
                  <div className="h-full bg-municipal rounded-full" style={{ width: `${(count / maxCount) * 100}%` }} />
                </div>
                <span className="text-xs font-mono text-ink/50 w-6 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
