# Compass 8 — High-Level Design (HLD)

## 1. Architectural Overview
Compass 8 is a **full-stack TypeScript web application** combining a zero-latency React 19 SPA with an Express REST backend (`server.ts`), Firebase Authentication (Google Sign-In), and a **Cloud SQL PostgreSQL** relational database managed with Drizzle ORM (`src/db/`). Students can practice immediately in local guest mode or sign in with Google to synchronize sessions, attempts, topic mastery, and profile names across devices.

```text
+---------------------------------------------------------------------------------+
|                         React SPA Client (src/App.tsx)                          |
|   AuthProvider (Firebase Google Sign-In) + Optimistic Local Fallback            |
+--------+---------------------+------------------------+-------------------------+
         |                     |                        |
         v                     v                        v
+------------------+  +--------------------+  +--------------------+  +--------------------+
|   OverviewView   |  |   DiagnosticView   |  |    SkillLabView    |  |    ProgressView    |
|  - Hero & KPIs   |  |  - Adaptive Engine |  |  - 4 Visual Labs   |  |  - 6-Axis Radar    |
|  - 4 Domains     |  |  - SVG Diagrams    |  |  - Live Formulas   |  |  - Syllabus Table  |
|  - Upgrade Loop  |  |  - Scratchpad      |  |  - Check Prompts   |  |  - PDF Exporter    |
+------------------+  +--------------------+  +--------------------+  +---------+----------+
                                                                                |
                                    Authorization: Bearer <Firebase ID Token>   |
                                                                                v
+---------------------------------------------------------------------------------+
|                      Express REST API Server (server.ts)                        |
|   src/middleware/auth.ts (Firebase Admin verifyIdToken)                         |
|   src/server/createApp.ts (/api/health, /catalog, /questions/sample,            |
|                            /progress, /sessions, /profile)                      |
+----------------------------------------+----------------------------------------+
                                         | Drizzle ORM + pg.Pool (Object Method)
                                         v
+---------------------------------------------------------------------------------+
|                    Cloud SQL for PostgreSQL (europe-west1)                      |
|   Tables: users | assessment_sessions | question_attempts | topic_mastery       |
+---------------------------------------------------------------------------------+
```

---

## 2. Core Subsystems & Responsibilities

### 2.1 Navigation & View Orchestration (`App.tsx`, `Header.tsx`)
- Manages four mutually exclusive top-level routes (`overview`, `diagnostic`, `lab`, `progress`) with a strict 3-zone top navigation bar.
- **Persistent Session Preservation:** `DiagnosticView` stays mounted so students navigating away mid-assessment can resume via `"Resume Test"`, while `isVisible` pauses timers and keyboard shortcuts when hidden.

### 2.2 Hybrid Question Engine (`src/data/questionEngine.ts`)
- **Algorithmic Procedural Generators (65% of Math & Mental):** Randomized Class 8 quantitative and logic items with exact dynamic hints, mental shortcuts, and worked step arrays.
- **Curated Conceptual & Analytical Bank (All 4 Domains):** Structured Class 8 reasoning questions across Physics, Chemistry, Biology, Geography, Civics, and History.

### 2.3 Visual Diagram System (`src/components/QuestionDiagram.tsx`)
- Declarative `DiagramSpec` discriminated union rendering 8 responsive SVG primitives (`bar-chart`, `series-arcs`, `force-block`, `mirror-angle`, `geometry-trapezium`, `geometry-triangle`, `direction-grid`, `timeline`).

### 2.4 Interactive Skill Simulators (`src/components/SkillLabView.tsx`)
- Four two-zone (65% visual canvas / 35% control deck) reactive simulators with real-time formula displays and presets.

### 2.5 Authentication, REST API & PostgreSQL Persistence
- **Auth (`src/lib/firebase.ts`, `src/context/AuthContext.tsx`, `src/middleware/auth.ts`):** Client uses `signInWithPopup` with Google Sign-In and holds ID tokens strictly in memory. Server verifies Bearer tokens via Firebase Admin SDK.
- **REST Services (`src/server/createApp.ts`):** Strict schema/bounds validation on all payloads, parameterized Drizzle queries, sanitized error responses.
- **Relational Schema (`src/db/schema.ts`, `src/db/repository.ts`):** Transactional session commits updating `assessment_sessions`, `question_attempts`, `topic_mastery` (unique `(user_id, domain, topic)` upsert), and `users` counters.

### 2.6 Client-Side PDF Report Engine (`src/utils/pdfReport.ts`)
- Uses `jsPDF` (A4 portrait, millimeter coordinates) to render native vector KPIs, domain progress bars, a 6-axis hexagonal radar polygon, data-driven coaching insights, and an auto-paginated 22-topic syllabus table.

---

## 3. Data Flow Summary
1. **Guest vs. Signed-In Hydration:** Unauthenticated users read/write `localStorage` immediately. When signed in with Google, `App.tsx` calls `GET /api/progress` with a Bearer ID token to hydrate PostgreSQL progress and display name.
2. **Session Commit:** On test completion, `App.tsx` updates local state optimistically and sends `POST /api/sessions` (if signed in) to commit atomically inside a PostgreSQL transaction.
3. **Profile & Reset:** Editing the student name in `ProgressView` calls `PATCH /api/profile`; confirming Reset Progress calls `DELETE /api/progress`.

---

## 4. Security & Privacy Safeguards
- **Zero Client Secrets:** Database credentials (`SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME`) remain strictly server-side in `process.env`.
- **Parameterized Queries & Auth Enforcement:** Every protected API route validates Firebase ID tokens server-side and isolates data by authenticated `uid`; all SQL queries use Drizzle ORM typed builders.
- **UI Isolation:** Database internals, connection status, and SQL logs are never exposed in the student-facing interface.
