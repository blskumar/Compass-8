# Compass 8 — Product Requirements & Functional Specification

## 1. Product Vision & Target Persona
- **Product Name:** Compass 8
- **Purpose:** Diagnose, train, and upgrade aptitude, quantitative fluency, and mental ability for a Class 8 student across **Mathematics**, **Mental Ability**, **Science**, and **Social Studies**.
- **Target User:** Class 8 students (ages 13–14, CBSE/ICSE/Middle School & Olympiad/NTSE foundation level), plus parents and teachers reviewing progress reports.
- **Pedagogical Core (`Diagnose → Visualize → Accelerate`):**
  1. **Diagnose:** Measure both conceptual accuracy *and* solving speed per question using adaptive difficulty.
  2. **Visualize:** Convert abstract formulas into hands-on interactive simulations so students build mental intuition.
  3. **Accelerate:** Teach explicit mental shortcuts and reinforce calculation reflexes through timed sprints.

---

## 2. Four Aptitude Domains & Class 8 Syllabus Coverage (22 Topics)

| Domain | Focus | Core Class 8 Topics Covered |
| :--- | :--- | :--- |
| **01. Quantitative Mathematics** | Applied numerical & algebraic fluency | Ratio & Proportion, Percentages & Profit-Loss, Linear Equations, Mensuration & Geometry, Speed-Distance-Time, Data Interpretation, Exponents & Powers, Algebraic Identities |
| **02. Mental Ability & Logic** | Pattern recognition, spatial & deductive reasoning | Number Series, Direction Sense, Coding & Decoding, Syllogisms & Deduction, Clocks & Spatial Reasoning, Ranking & Order Logic, Blood Relations, Number Classification |
| **03. Scientific Reasoning** | Quantitative physics, chemistry & biology inquiry | Force & Pressure ($P = F/A$), Light & Reflection ($i=r$, angled mirrors $360/\theta - 1$), Sound & Frequency ($f = N/t$, audibility), Chemical Effects of Current, Cells & Microorganisms, Friction & Motion |
| **04. Social & Data Analysis** | Quantitative geography, civics & historical reasoning | Longitude & Time Zones ($1^\circ = 4\text{ min}$, GMT vs. IST $82.5^\circ\text{E}$), Map Scale & Population Density, Resource & Demographic Charts, Constitutional Civics (Separation of Powers), Historical Timelines & Cause-Effect |

---

## 3. Functional Requirements

### FR-1: Overview & Launchpad (`OverviewView`)
- Present a balanced two-column hero with clear entry actions (`Start Adaptive Diagnostic`, `Explore Skill Labs`).
- Display a live 4-metric student snapshot (`Questions Solved`, `Overall Accuracy`, `90s Mental Sprint Best`, `Recommended Next Focus`).
- Provide a 2×2 Domain Mastery Grid showing live accuracy, average solve pace, syllabus coverage, and direct triggers to practice each domain or open its matching Skill Lab.

### FR-2: Adaptive Assessment & Sprint Engine (`DiagnosticView`)
- **Three Assessment Modes:**
  1. **Full 4-Subject Diagnostic:** 12 questions cycling evenly across Math, Mental Ability, Science, and Social Studies.
  2. **Focused Domain Drill:** 8 questions dedicated to one chosen domain.
  3. **90-Second Mental Speed Sprint:** Rapid-fire algorithmically generated quantitative & logic items against a 90-second countdown.
- **Difficulty Adaptation:** Starts at user-selected tier (`Foundation`, `Class 8 Core`, or `Olympiad`). Steps up 1 tier after 2 consecutive correct answers; steps down 1 tier on an incorrect answer.
- **Feedback Modes:**
  - *Guided Mode:* On-demand concept hint before answering; immediate Mental Shortcut and Step-by-Step Solution after answering.
  - *Exam Mode:* Auto-advances silently and reveals full review at the end.
- **Supporting Utilities:**
  - Inline **SVG Visual Diagrams** rendered per question (bar charts, trapeziums, right triangles, force blocks, mirror reflection rays, number sequence tiles, compass paths, timelines).
  - Toggleable **Rough-Work Scratchpad** with safe arithmetic expression evaluator and freeform note pad.
  - Keyboard shortcuts (`1–4` to pick option, `Enter` to advance), automatically paused whenever the user switches away from the Diagnostic tab.
- **Post-Test Aptitude Report:** Overall score, accuracy %, average seconds/question, speed-accuracy quadrant classification, per-domain progress bars, question-by-question review, and 1-click `"Upgrade Weakest Domain in Skill Lab"` routing.

### FR-3: Interactive Visual Skill Labs (`SkillLabView`)
Four two-zone (65% visual canvas / 35% control deck) interactive simulators:
1. **Math — Ratio & Percentage Alloy Mixer:** Dual ratio sliders, total mass slider, proportional stacked bar, unit-part tile grid, live calculation readout, and an interactive `"Quick Quantitative Check"` input challenge.
2. **Mental — Sequence Pattern Decoder:** Switch between Constant Step, Growing Gap ($\Delta_2 = +2$), and Perfect Squares + Offset ($n^2 + k$); inspect Layer 1 ($\Delta_1$) and Layer 2 ($\Delta_2$) difference rows visually and predict the hidden 6th term.
3. **Science — Force & Pressure Sandbox:** Adjust Force ($20\text{–}400\text{ N}$) and Contact Area ($25\text{–}400\text{ cm}^2$) to animate sand indentation depth, compute SI pressure in Pascals/kPa, display dual-coded load states, and compare presets (Camel Foot, Narrow Heel, Knife Edge).
4. **Social — Longitude & Time Atlas:** Slide longitude from $165^\circ\text{W}$ to $165^\circ\text{E}$ and GMT reference hour on an SVG meridian map with live synchronized GMT, Local Solar Time, and IST ($82.5^\circ\text{E}$) clocks plus city presets.

### FR-4: Progress Tracking & Shareable PDF Report (`ProgressView`)
- **Six-Dimension Aptitude Radar:** Plots normalized performance across *Quant Math*, *Algebra & Geo*, *Logic Patterns*, *Mental Speed*, *Science Inquiry*, and *Social & Data*.
- **Speed-Accuracy Quadrant Classification:**
  - `Mastered`: Accuracy $\ge 75\%$ and Avg Pace $\le 1.15 \times \text{Target}$
  - `Accurate · Build Speed`: Accuracy $\ge 75\%$ and Avg Pace $> 1.15 \times \text{Target}$
  - `Rushed · Check Steps`: Accuracy $< 75\%$ and Avg Pace $\le 1.15 \times \text{Target}$
  - `Needs Concept Review`: Accuracy $< 75\%$ and Avg Pace $> 1.15 \times \text{Target}$
- **Class 8 Syllabus Matrix:** Filterable 22-topic table with attempts, accuracy, average pace, diagnostic status, and direct 1-click practice trigger.
- **Parent & Teacher PDF Summary Export:** Generates and downloads a formatted A4 PDF client-side containing header metadata (optional saved student name), executive KPIs, 4-domain progress bars, vector 6-axis radar chart, data-driven coaching recommendations, paginated 22-topic matrix, and recent session history.
- **Cloud Sync & Guest Continuity:** Students can begin practicing immediately in browser-local guest mode or sign in with Google (Firebase Authentication) inside `ProgressView` to synchronize sessions, attempts, topic mastery, and student display name across devices via Express REST APIs backed by Cloud SQL PostgreSQL.
- **Progress Reset:** Inline two-step confirmation control to wipe progress cleanly (both locally and in PostgreSQL when signed in) without browser modal popups.

---

## 4. Non-Functional Requirements
- **Zero-Latency Learning & Reliable Sync:** Deterministic algorithmic question generators, SVG diagrams, and optimistic local updates keep interactions instant while authenticated REST endpoints persist data transactionally to PostgreSQL.
- **Security & Privacy:** Firebase ID tokens stay in memory and are verified server-side on every protected `/api/*` route; all SQL queries are parameterized through Drizzle ORM; database internals never appear in UI chrome.
- **Accessibility:** WCAG AA color contrast ($\ge 4.5:1$), dual-coded status signaling (icon + explicit label alongside color), keyboard shortcuts, visible focus outlines, and `prefers-reduced-motion` compliance.
- **Iframe Safety:** No `window.alert`, `window.confirm`, or `window.open` calls; PDF export triggers direct file download.
- **Typography & Layout Discipline:** Desktop-first responsive layout (1440px baseline down to mobile), `tabular-nums` alignment on all counters/tables, `Bricolage Grotesque` (display), `Plus Jakarta Sans` (body), and `IBM Plex Mono` (formulas & metrics).
