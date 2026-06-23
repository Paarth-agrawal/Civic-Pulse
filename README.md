# CivicPulse — Hyperlocal Problem Solver

Built for the Vibe2Ship Hackathon (Coding Ninjas x Google for Developers).
**Problem Statement 2: Community Hero — Hyperlocal Problem Solver**

## What it does

CivicPulse lets citizens report local civic issues — potholes, water leaks,
broken streetlights, waste dumping, and more — using a photo and a short
description. An AI agent built on the **Gemini API** then works
autonomously, with no human in the loop, to:

1. **Classify** the issue (category + severity) from the photo and text
2. **Write** a clean title and a plain-language public summary
3. **Check for duplicates** against nearby open reports, and either merge
   the new report into an existing one or file a new ticket
4. **Route** the ticket to the correct civic department automatically
5. **Summarize city-wide impact** for a live dashboard

Citizens can then track status (Reported -> Routed -> In Progress ->
Resolved), upvote issues, verify ones they've also seen, browse a map of
nearby reports, and view an analytics dashboard.

## Why this counts as "agentic"

The triage pipeline (classify -> duplicate-check -> route) runs as a single
autonomous chain triggered by a report submission — nobody clicks
"categorize this" or "find duplicates." The agent makes the categorization,
severity, and routing decision itself and explains its reasoning inline
(visible in the "agent log" shown during submission and in the result
screen).

## Key features

- Photo + text issue reporting
- Gemini-powered classification, severity scoring, and routing
- Automatic duplicate detection using geolocation + semantic matching
- Map view of all reports, color-coded by severity
- Live dashboard with an AI-generated narrative impact summary
- Community upvoting and verification
- Status timeline per report (Reported -> Routed -> In Progress -> Resolved)

## Technologies used

- **React 19 + Vite** — frontend framework and build tool
- **Tailwind CSS** — styling
- **Google Gemini API** (`gemini-2.5-flash`, via `@google/genai`) — issue
  classification, duplicate detection, impact summarization
- **Browser localStorage** — lightweight persistence (no backend server
  required for this build; see "Swapping in a real database" below)
- **lucide-react** — icons

## Google technologies utilized

- **Google AI Studio** — used to build, configure, and deploy the app
- **Gemini API** (`gemini-2.5-flash`) — multimodal classification (image +
  text), structured JSON output via response schemas, and text generation

## Project structure

```
src/
  components/        UI components (ReportCard, ReportForm, MapView, Dashboard, etc.)
  data/              Static metadata (categories) and seed/demo reports
  lib/
    gemini.js        All Gemini API calls — the agentic core
    geo.js           Distance calculation + nearby-report lookup
    storage.js        Persistence layer (localStorage)
  App.jsx            Main app shell, routing between Feed / Map / Dashboard
```

## Running locally

```bash
npm install
cp .env.example .env.local
# edit .env.local and paste your Gemini API key
npm run dev
```

Get a free Gemini API key at https://aistudio.google.com/apikey

## Deploying via Google AI Studio

See the step-by-step deployment guide shared alongside this project, or
refer to: https://ai.google.dev/gemini-api/docs/aistudio-deploying

## Swapping in a real database

All persistence goes through `src/lib/storage.js`, which exposes
`getAllReports`, `saveReport`, `updateReport`, `deleteReport`. To move to
Firebase or another backend, only this file needs to change — every
component already calls these functions rather than touching localStorage
directly.
