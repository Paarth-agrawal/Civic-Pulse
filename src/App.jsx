// App.jsx
import { useEffect, useState, useMemo } from "react";
import { Plus, List, Map as MapIcon, BarChart3, Megaphone } from "lucide-react";
import ReportCard from "./components/ReportCard";
import ReportForm from "./components/ReportForm";
import ReportResult from "./components/ReportResult";
import ReportDetail from "./components/ReportDetail";
import MapView from "./components/MapView";
import Dashboard from "./components/Dashboard";
import { getAllReports, saveReport, updateReport, genId } from "./lib/storage";
import { getCurrentPosition } from "./lib/geo";
import { SEED_REPORTS } from "./data/seed";

const TABS = [
  { id: "feed", label: "Feed", icon: List },
  { id: "map", label: "Map", icon: MapIcon },
  { id: "dashboard", label: "Dashboard", icon: BarChart3 },
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In Progress" },
  { id: "resolved", label: "Resolved" },
];

function loadInitialReports() {
  const existing = getAllReports();
  if (existing.length === 0) {
    SEED_REPORTS.forEach((r) => saveReport(r));
    return getAllReports();
  }
  return existing;
}

export default function App() {
  const [reports, setReports] = useState(loadInitialReports);
  const [tab, setTab] = useState("feed");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [pendingResult, setPendingResult] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [upvoted, setUpvoted] = useState(new Set());
  const [verified, setVerified] = useState(new Set());

  useEffect(() => {
    getCurrentPosition().then(setUserLocation);
  }, []);

  function refresh() {
    setReports(getAllReports());
  }

  function handleUpvote(id) {
    if (upvoted.has(id)) return;
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    updateReport(id, { upvotes: report.upvotes + 1 });
    setUpvoted((prev) => new Set(prev).add(id));
    refresh();
  }

  function handleVerify(id) {
    if (verified.has(id)) return;
    const report = reports.find((r) => r.id === id);
    if (!report) return;
    updateReport(id, { verifications: report.verifications + 1 });
    setVerified((prev) => new Set(prev).add(id));
    refresh();
    if (selectedReport?.id === id) {
      setSelectedReport({ ...selectedReport, verifications: selectedReport.verifications + 1 });
    }
  }

  function handleNewReportSubmit({ classification, duplicate, description, address, photoPreview, lat, lng }) {
    if (duplicate.isDuplicate && duplicate.matchedReportId) {
      const existing = reports.find((r) => r.id === duplicate.matchedReportId);
      if (existing) {
        updateReport(existing.id, { verifications: existing.verifications + 1, upvotes: existing.upvotes + 1 });
      }
    } else {
      const newReport = {
        id: genId(),
        title: classification.title,
        description,
        category: classification.category,
        severity: classification.severity,
        summary: classification.summary,
        department: classification.department,
        status: "routed",
        lat,
        lng,
        address,
        photoUrl: photoPreview,
        upvotes: 1,
        verifications: 1,
        createdAt: Date.now(),
        reporterName: "You",
        statusHistory: [
          { status: "reported", at: Date.now() },
          { status: "routed", at: Date.now() },
        ],
      };
      saveReport(newReport);
    }
    refresh();
    setShowForm(false);
    setPendingResult({ classification, duplicate, description, address, photoPreview });
  }

  const filteredReports = useMemo(() => {
    if (filter === "all") return reports;
    if (filter === "open") return reports.filter((r) => r.status === "reported" || r.status === "routed");
    return reports.filter((r) => r.status === filter);
  }, [reports, filter]);

  return (
    <div className="min-h-screen bg-paper bg-paper-texture flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-paper border-b-2 border-ink/10 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-hazard rounded-sm flex items-center justify-center rotate-3">
              <Megaphone size={18} className="text-paper" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-ink tracking-tight leading-none">CivicPulse</h1>
              <p className="font-mono text-[10px] text-ink/45 uppercase tracking-wide leading-none mt-0.5">Hyperlocal Issue Reporting</p>
            </div>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 bg-hazard text-paper font-display font-medium text-sm px-3.5 py-2 rounded-sm hover:bg-hazardDark transition-colors shadow-sm"
          >
            <Plus size={16} /> Report
          </button>
        </div>

        {/* Tabs */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 flex gap-1 -mb-px">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  active ? "border-hazard text-ink" : "border-transparent text-ink/45 hover:text-ink/70"
                }`}
              >
                <Icon size={15} /> {t.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-3xl mx-auto w-full px-4 sm:px-6 py-5 flex-1">
        {tab === "feed" && (
          <>
            <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`text-xs font-medium px-3 py-1.5 rounded-full border whitespace-nowrap transition-colors ${
                    filter === f.id ? "bg-ink text-paper border-ink" : "bg-transparent text-ink/60 border-line hover:border-ink/40"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {filteredReports.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-display text-lg text-ink/40">No reports here yet.</p>
                <p className="text-sm text-ink/30 mt-1">Be the first to flag something in your area.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReports.map((report) => (
                  <ReportCard
                    key={report.id}
                    report={report}
                    onOpen={setSelectedReport}
                    onUpvote={handleUpvote}
                    onVerify={handleVerify}
                    hasUpvoted={upvoted.has(report.id)}
                    hasVerified={verified.has(report.id)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "map" && (
          <div className="h-[60vh]">
            <MapView reports={reports} onSelect={setSelectedReport} />
          </div>
        )}

        {tab === "dashboard" && <Dashboard reports={reports} />}
      </main>

      <footer className="text-center py-6 text-xs text-ink/30 font-mono">
        Built with Gemini &middot; CivicPulse Hackathon Submission
      </footer>

      {showForm && (
        <ReportForm
          allReports={reports}
          userLocation={userLocation}
          onClose={() => setShowForm(false)}
          onSubmit={handleNewReportSubmit}
        />
      )}

      {pendingResult && (
        <ReportResult result={pendingResult} onClose={() => setPendingResult(null)} />
      )}

      {selectedReport && (
        <ReportDetail
          report={reports.find((r) => r.id === selectedReport.id) || selectedReport}
          onClose={() => setSelectedReport(null)}
          onUpvote={handleUpvote}
          onVerify={handleVerify}
          hasUpvoted={upvoted.has(selectedReport.id)}
          hasVerified={verified.has(selectedReport.id)}
        />
      )}
    </div>
  );
}
