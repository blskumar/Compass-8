# Compass 8 — Low-Level Design (LLD)

## 1. Core Data Models (`src/types/aptitude.ts`)

### 1.1 Domain, Difficulty & Axis Enumerations
```typescript
type DomainId = 'math' | 'mental' | 'science' | 'social';
type DifficultyLevel = 1 | 2 | 3; // 1: Foundation, 2: Class 8 Core, 3: Olympiad
type AppView = 'overview' | 'diagnostic' | 'lab' | 'progress';
type TestMode = 'diagnostic' | 'domain' | 'sprint';
type SkillAxis =
  | 'quantitative'
  | 'geometryAlgebra'
  | 'logicalPatterns'
  | 'mentalSpeed'
  | 'scientificInquiry'
  | 'socialData';
```

### 1.2 Question & Attempt Contracts
```typescript
interface AptitudeQuestion {
  id: string;
  domain: DomainId;
  topic: string;
  axis: SkillAxis;
  difficulty: DifficultyLevel;
  prompt: string;
  options: [string, string, string, string]; // Always exactly 4 unique choices
  correctIndex: number;                      // 0..3
  hint: string;
  shortcutTrick: string;
  explanationSteps: string[];
  targetSeconds: number;                     // Pace benchmark for speed-accuracy scoring
  diagram?: DiagramSpec;
}

interface AnswerAttempt {
  questionId: string;
  domain: DomainId;
  topic: string;
  axis: SkillAxis;
  difficulty: DifficultyLevel;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  timeSeconds: number;                       // Clamped >= 1s
  targetSeconds: number;
  usedHint: boolean;
  question: AptitudeQuestion;
}
```

### 1.3 Persistence Schema (`localStorage`)
- **Key:** `compass8_student_progress_v1`
- **Student Name Key:** `compass8_student_name`

```typescript
interface TopicStat {
  topic: string;
  domain: DomainId;
  axis: SkillAxis;
  attempts: number;
  correct: number;
  totalSeconds: number;
  targetSecondsTotal: number;
  lastPracticed: number; // Unix epoch ms
}

interface SessionRecord {
  id: string;
  timestamp: number;
  mode: TestMode;
  focusDomain?: DomainId;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;     // 0..100 integer
  avgSeconds: number;   // integer
  domainBreakdown: Partial<Record<DomainId, { correct: number; total: number; avgSeconds: number }>>;
}

interface StudentProgress {
  totalSolved: number;
  totalCorrect: number;
  bestSprintScore: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
  topicStats: Record<string, TopicStat>; // Composite key: `${domain}::${topic}`
  sessions: SessionRecord[];             // Capped to latest 20 sessions
}
```

---

## 2. Algorithms & Business Logic

### 2.1 Option Deduplication & Fisher-Yates Shuffling (`src/data/questionEngine.ts`)
- `buildOptions(correctVal, distractors)`:
  1. Iterates candidate distractors, skipping duplicates and values equal to `correctVal`, collecting up to 3 distinct distractors.
  2. Merges `[correctVal, ...uniqueDistractors]` into a 4-item tuple.
  3. Runs unbiased in-place Fisher-Yates shuffle ($i = 3 \to 1$) and resolves `correctIndex = pool.indexOf(correctVal)`.

### 2.2 Adaptive Difficulty State Machine (`src/components/DiagnosticView.tsx`)
State variables: `currentDifficulty: 1 | 2 | 3`, `streak: number`.
- **On Correct Answer:**
  - `nextStreak = streak + 1`
  - If `nextStreak >= 2` and `currentDifficulty < 3`: increment `currentDifficulty` by 1 and reset `streak = 0`.
  - Else: persist `streak = nextStreak`.
- **On Incorrect Answer:**
  - Reset `streak = 0`.
  - If `currentDifficulty > 1`: decrement `currentDifficulty` by 1.

### 2.3 Diagnostic Domain Round-Robin Sequencing
- In `diagnostic` mode (12 questions), domain selection uses deterministic modulo cycling:
  `DOMAIN_CYCLE[questionIndex % 4]` where `DOMAIN_CYCLE = ['math', 'mental', 'science', 'social']`.
- Guarantees exact 3-3-3-3 domain balance per full diagnostic session.
- `usedIdsRef: Set<string>` prevents repeated curated questions within the same session.

### 2.4 Speed-Accuracy Quadrant Classifier (`src/utils/storage.ts`)
```typescript
function classifyQuadrant(accuracyPct: number, avgSeconds: number, targetSeconds: number) {
  const isAccurate = accuracyPct >= 75;
  const isFast = avgSeconds <= targetSeconds * 1.15;
  if (isAccurate && isFast) return 'Mastered';
  if (isAccurate && !isFast) return 'Accurate · Build Speed';
  if (!isAccurate && isFast) return 'Rushed · Check Steps';
  return 'Needs Concept Review';
}
```

### 2.5 Six-Axis Aptitude Radar Computation (`src/utils/storage.ts`)
- For 5 subject-linked axes (`quantitative`, `geometryAlgebra`, `logicalPatterns`, `scientificInquiry`, `socialData`):
  $$\text{score} = \text{round}\left(\frac{\sum \text{correct}}{\sum \text{attempts}} \times 100\right)$$
- For the composite `mentalSpeed` axis across all attempted topics:
  $$\text{paceRatio} = \min\left(1.15,\ \frac{\sum \text{targetSecondsTotal}}{\max(1, \sum \text{totalSeconds})}\right)$$
  $$\text{mentalSpeedScore} = \min\left(100,\ \text{round}\left(\text{accuracyRatio} \times \text{paceRatio} \times 95\right)\right)$$
- **Polar-to-Cartesian Projection (both SVG & PDF):**
  For axis index $i \in [0..5]$ and normalized radius $r = (\text{score}/100) \cdot R_{\max}$:
  $$\theta_i = \frac{2\pi i}{6} - \frac{\pi}{2}, \qquad x_i = c_x + r\cos\theta_i, \qquad y_i = c_y + r\sin\theta_i$$

---

## 3. Interactive Module Implementation Details

### 3.1 Timer & Keyboard Lifecycle Guards (`DiagnosticView.tsx`)
- Both the `setInterval` (1000ms) timer effect and `window.addEventListener('keydown')` effect early-return whenever `phase !== 'active' || !isVisible`.
- Keyboard handler ignores events whose `event.target` is `INPUT` or `TEXTAREA` so typing in the Scratchpad never triggers answer selection (`1–4`) or advancement (`Enter`).
- `attemptsRef` mirrors `attempts` state so the 90-second Sprint timeout callback always commits the latest attempt array without stale closures.

### 3.2 Skill Lab Mathematical Models (`SkillLabView.tsx`)
| Lab | State Inputs | Derived Live Outputs |
| :--- | :--- | :--- |
| **Ratio Mixer** | `partA` (1–8), `partB` (1–8), `totalMass` (80–800g) | `unitMass = totalMass / (partA + partB)`, `massA`, `massB`, `pctA`, `pctB`; dynamic validation problem at `challengeTotal = (partA + partB) * 25` |
| **Sequence Decoder** | `patternType`, `startVal` (1–10), `stepVal` (1–9) | 6-term array `terms[0..5]`, Layer-1 `firstDiffs[0..4]`, Layer-2 `secondDiffs[0..3]`, interactive prediction check against `terms[5]` |
| **Force & Pressure** | `forceN` (20–400 N), `areaCm2` (25–400 cm²) | `areaM2 = areaCm2 / 10000`, `pressurePa = round(forceN / areaM2)`, visual `sinkPx = clamp(4, 44, (P / 40000) * 44)`, dynamic SVG quadratic Bezier sand indentation |
| **Longitude Atlas** | `longitude` (-165°..+165°, step 7.5°), `gmtHour` (0..23) | `offsetMin = round(longitude * 4)`, modular 24h clock normalization `((min % 1440) + 1440) % 1440`, synchronized GMT / Local / IST (`+330m`) readouts |

---

## 4. PDF Generation Layout Specification (`src/utils/pdfReport.ts`)
- **Canvas:** A4 Portrait (`210mm × 297mm`), uniform `16mm` horizontal margin (`contentW = 178mm`), standard Helvetica WinAnsi-safe ASCII characters to avoid glyph substitution across PDF viewers.
- **Vertical Flow & Pagination Guard:**
  - Maintains running cursor `y` (starts at `18mm`).
  - `ensureSpace(neededMm)` triggers `doc.addPage()` and resets `y = 18` whenever `y + neededMm > pageH - 20`.
  - Syllabus table checks `y + 7 > pageH - 18` before each row and re-renders `drawTableHeader()` at the top of continuation pages.
- **Post-Pass Footer Stamping:** After all sections finish rendering, loops `p = 1..doc.getNumberOfPages()`, calls `doc.setPage(p)`, draws a hairline separator at `y = pageH - 13`, and prints left branding + right `Page p of N`.
- **Output Filename Pattern:** `compass8-mastery-report-{sanitized-name}-{YYYY-MM-DD}.pdf`.

---

## 5. PostgreSQL Schema & REST API Contracts

### 5.1 Relational Tables (`src/db/schema.ts`)
- **`users`**: `id` (PK), `uid` (unique Firebase UID), `email`, `display_name`, `best_sprint_score`, `streak_days`, `last_active_date`, `created_at`, `updated_at`.
- **`assessment_sessions`**: `id` (PK), `client_session_id` (unique), `user_id` (FK → `users.id` cascade), `mode`, `focus_domain`, `total_questions`, `correct_count`, `accuracy`, `avg_seconds`, `domain_breakdown` (`jsonb`), `completed_at`.
- **`question_attempts`**: `id` (PK), `session_id` (FK → `assessment_sessions.id` cascade), `user_id` (FK → `users.id` cascade), `question_id`, `domain`, `topic`, `axis`, `difficulty`, `selected_index`, `correct_index`, `is_correct`, `time_seconds`, `target_seconds`, `used_hint`, `created_at`.
- **`topic_mastery`**: `id` (PK), `user_id` (FK → `users.id` cascade), `domain`, `topic`, `axis`, `attempts`, `correct`, `total_seconds`, `target_seconds_total`, `last_practiced_at`, unique composite index `(user_id, domain, topic)`.

### 5.2 Express REST Endpoints (`src/server/createApp.ts`)
| Method & Path | Auth | Validation / Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | Public | Returns `{ status: 'ok', service: 'compass-8' }` |
| `GET /api/catalog` | Public | Returns 4 domains + 22 Class 8 syllabus topics |
| `GET /api/questions/sample` | Public | Validates `domain` & `difficulty` (`1|2|3`), returns generated question |
| `GET /api/progress` | Bearer Firebase ID Token | Upserts user by `uid` and returns `{ studentName, progress }` |
| `POST /api/sessions` | Bearer Firebase ID Token | Validates `mode`, `focusDomain`, `attempts[]` (1–200 items); executes atomic DB transaction |
| `PATCH /api/profile` | Bearer Firebase ID Token | Validates `displayName` (`<= 60` chars), persists to `users.display_name` |
| `DELETE /api/progress` | Bearer Firebase ID Token | Transactionally clears user's sessions, attempts, topic mastery, and streak/sprint counters |

---

## 6. File & Module Inventory

| Path | Responsibility |
| :--- | :--- |
| `server.ts` | Express server mounting `/api` routes and Vite middlewares on port 3000 |
| `src/server/createApp.ts` | Modular Express REST router with strict input validation |
| `src/middleware/auth.ts` | Firebase Admin Bearer token verification middleware |
| `src/db/schema.ts` | Drizzle PostgreSQL relational table definitions & relations |
| `src/db/drizzle.config.ts` | Drizzle Kit migration config (`SQL_ADMIN_USER`) |
| `src/db/index.ts` | Lazy `pg.Pool` (Object Method) + Drizzle client instance |
| `src/db/repository.ts` | Parameterized Drizzle CRUD & transactional session persistence |
| `src/lib/firebase.ts` | Client Firebase Auth + `GoogleAuthProvider` (`signInWithPopup`) |
| `src/lib/firebase-admin.ts` | Server Firebase Admin SDK initialization via static config import |
| `src/context/AuthContext.tsx` | React authentication state & in-memory ID token provider |
| `src/services/apiClient.ts` | Typed REST client for authenticated progress sync |
| `src/App.tsx` | Root state, navigation switching, guest + cloud sync bridge |
| `src/types/aptitude.ts` | Shared TypeScript interfaces, `DiagramSpec`, `DOMAIN_META`, `DIFFICULTY_LABELS` |
| `src/data/questionEngine.ts` | Procedural quantitative/logic generators, curated Class 8 bank, 22-topic catalog |
| `src/utils/storage.ts` | `localStorage` fallback, streak calculation, radar axis aggregation, quadrant classifier |
| `src/utils/pdfReport.ts` | Client-side A4 PDF vector document generator (`jsPDF`) |
| `src/components/Header.tsx` | Strict 3-zone sticky top navigation bar |
| `src/components/OverviewView.tsx` | Hero launchpad, 4-col live KPI strip, domain grid, upgrade methodology |
| `src/components/DiagnosticView.tsx` | Test setup, adaptive runner, 90s sprint, scratchpad, post-test report |
| `src/components/QuestionDiagram.tsx` | Declarative SVG visual diagram renderer (8 diagram primitives) |
| `src/components/SkillLabView.tsx` | Four 2-zone interactive Class 8 visual simulations |
| `src/components/ProgressView.tsx` | 6-axis SVG radar chart, Google Sign-In sync, session log, syllabus matrix, PDF export UI |
| `tests/unit/*`, `tests/integration/*`, `tests/e2e/*` | Automated Vitest & Supertest unit, integration, E2E, and spec-validation suites |
