// storage.js
// Lightweight persistence layer. Currently backed by localStorage so the
// app works with zero backend setup. The API surface intentionally mirrors
// what a real database client would look like (getAll/get/save/update/remove)
// so this file is the *only* thing that needs to change if CivicPulse is
// later pointed at Firebase or another real database.

const KEY = "civicpulse:reports:v1";

function readAll() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error("CivicPulse storage read failed", e);
    return [];
  }
}

function writeAll(reports) {
  try {
    localStorage.setItem(KEY, JSON.stringify(reports));
    return true;
  } catch (e) {
    console.error("CivicPulse storage write failed", e);
    return false;
  }
}

export function getAllReports() {
  return readAll().sort((a, b) => b.createdAt - a.createdAt);
}

export function getReport(id) {
  return readAll().find((r) => r.id === id) || null;
}

export function saveReport(report) {
  const all = readAll();
  all.push(report);
  writeAll(all);
  return report;
}

export function updateReport(id, patch) {
  const all = readAll();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  all[idx] = { ...all[idx], ...patch };
  writeAll(all);
  return all[idx];
}

export function deleteReport(id) {
  const all = readAll().filter((r) => r.id !== id);
  writeAll(all);
}

export function clearAllReports() {
  writeAll([]);
}

export function genId() {
  return `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
