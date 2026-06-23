// ReportForm.jsx
import { useState, useRef } from "react";
import { Camera, X, Loader2, MapPin, CheckCircle2, AlertCircle } from "lucide-react";
import { classifyReport, checkDuplicate } from "../lib/gemini";
import { findNearbyReports } from "../lib/geo";

const STAGES = {
  idle: "idle",
  classifying: "classifying",
  checkingDuplicates: "checkingDuplicates",
  done: "done",
  error: "error",
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ReportForm({ allReports, userLocation, onClose, onSubmit }) {
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [stage, setStage] = useState(STAGES.idle);
  const [errorMsg, setErrorMsg] = useState("");
  const [agentLog, setAgentLog] = useState([]);
  const fileInputRef = useRef(null);

  function handlePhotoSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  }

  function pushLog(text) {
    setAgentLog((prev) => [...prev, text]);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!description.trim() && !photoFile) {
      setErrorMsg("Add a description or a photo so the agent has something to work with.");
      return;
    }
    setErrorMsg("");
    setAgentLog([]);

    try {
      setStage(STAGES.classifying);
      pushLog("Reading report and image…");

      let imageBase64 = null;
      let imageMimeType = null;
      if (photoFile) {
        imageBase64 = await fileToBase64(photoFile);
        imageMimeType = photoFile.type;
      }

      pushLog("Classifying issue type and severity…");
      const classification = await classifyReport({ description, imageBase64, imageMimeType });
      pushLog(`Classified as "${classification.category.replace("_", " ")}" — ${classification.severity} severity.`);

      setStage(STAGES.checkingDuplicates);
      pushLog("Scanning nearby reports for duplicates…");

      const lat = userLocation?.lat ?? 28.6139 + (Math.random() - 0.5) * 0.01;
      const lng = userLocation?.lng ?? 77.2090 + (Math.random() - 0.5) * 0.01;

      const nearby = findNearbyReports(allReports, { lat, lng, category: classification.category });
      const dupCheck = await checkDuplicate({
        newReport: { title: classification.title, category: classification.category, summary: classification.summary },
        nearbyReports: nearby,
      });

      if (dupCheck.isDuplicate && dupCheck.matchedReportId) {
        pushLog(`Likely duplicate of an existing report (confidence: ${dupCheck.confidence}). Merging as a supporting verification instead of a new ticket.`);
      } else {
        pushLog(`No duplicate found. Routing to ${classification.department}.`);
      }

      setStage(STAGES.done);

      onSubmit({
        classification,
        duplicate: dupCheck,
        description,
        address: address || "Near current location",
        photoPreview,
        lat,
        lng,
      });
    } catch (err) {
      console.error(err);
      setStage(STAGES.error);
      setErrorMsg(err.message || "Something went wrong while the agent was processing this report.");
    }
  }

  const isProcessing = stage === STAGES.classifying || stage === STAGES.checkingDuplicates;

  return (
    <div className="fixed inset-0 bg-ink/40 backdrop-blur-sm flex items-end sm:items-center justify-center z-50 p-0 sm:p-4">
      <div className="bg-paper w-full sm:max-w-lg sm:rounded-sm rounded-t-2xl max-h-[92vh] overflow-y-auto border border-line shadow-2xl">
        <div className="sticky top-0 bg-paper border-b border-line px-5 py-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-ink/50 uppercase tracking-wide">New Civic Report</p>
            <h2 className="font-display text-lg font-semibold text-ink">File a report</h2>
          </div>
          <button onClick={onClose} className="text-ink/50 hover:text-ink p-1" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {stage === STAGES.idle && (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">
                Photo (optional, helps the agent classify accurately)
              </label>
              {photoPreview ? (
                <div className="relative">
                  <img src={photoPreview} alt="Issue preview" className="w-full h-44 object-cover rounded-sm border border-line" />
                  <button
                    type="button"
                    onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}
                    className="absolute top-2 right-2 bg-ink/70 text-paper rounded-full p-1"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border-2 border-dashed border-line rounded-sm flex flex-col items-center justify-center gap-1.5 text-ink/40 hover:border-municipal hover:text-municipal transition-colors"
                >
                  <Camera size={22} />
                  <span className="text-xs font-medium">Tap to add a photo</span>
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoSelect} className="hidden" />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">
                What's the issue?
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="e.g. Large pothole right outside the bus stop, two-wheelers keep swerving"
                className="w-full bg-paper2 border border-line rounded-sm px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:outline-none focus:border-municipal resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wide text-ink/60 mb-1.5">
                Location / landmark
              </label>
              <div className="relative">
                <MapPin size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
                <input
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="e.g. Outside Sunrise Public School, Sector 9"
                  className="w-full bg-paper2 border border-line rounded-sm pl-9 pr-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:outline-none focus:border-municipal"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-xs text-hazard flex items-center gap-1.5"><AlertCircle size={14} /> {errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full bg-ink text-paper font-display font-medium tracking-wide py-3 rounded-sm hover:bg-ink/90 transition-colors"
            >
              Submit to triage agent
            </button>
          </form>
        )}

        {(isProcessing || stage === STAGES.done || stage === STAGES.error) && (
          <div className="p-5">
            <div className="space-y-2.5 mb-4">
              {agentLog.map((log, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm text-ink/80 animate-riseIn">
                  <CheckCircle2 size={16} className="text-resolved flex-shrink-0 mt-0.5" />
                  <span>{log}</span>
                </div>
              ))}
              {isProcessing && (
                <div className="flex items-center gap-2.5 text-sm text-ink/50">
                  <Loader2 size={16} className="animate-spin flex-shrink-0" />
                  <span>Working…</span>
                </div>
              )}
            </div>

            {stage === STAGES.error && (
              <div className="bg-hazard/10 border border-hazard/30 rounded-sm p-3 text-sm text-hazardDark flex items-start gap-2">
                <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium mb-0.5">The agent couldn't finish processing this report.</p>
                  <p className="text-xs opacity-80">{errorMsg}</p>
                </div>
              </div>
            )}

            {stage === STAGES.error && (
              <button
                onClick={() => { setStage(STAGES.idle); setAgentLog([]); }}
                className="mt-3 w-full bg-ink text-paper font-display font-medium tracking-wide py-2.5 rounded-sm"
              >
                Try again
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
