# Compass 8 — UI Wireframes & Screen Architecture

All screens share a strict single-row **3-Zone Top Bar** (`max-w-6xl`, height `64px`) and a quiet footer.

```text
+======================================================================================+
| Compass 8            Overview   Diagnostic   Skill Lab   Progress   [Start Diagnostic] |
+======================================================================================+
```

---

## Screen 1: Overview / Launchpad (`OverviewView`)

```text
+--------------------------------------------------------------------------------------+
|  [HERO SPLIT: 12-Col Grid, items-stretch]                                            |
|  +---------------------------------------+  +-------------------------------------+  |
|  | Class 8 Aptitude & Quantitative       |  |                                     |  |
|  |                                       |  |   [Generated Editorial Visual]      |  |
|  | Test your reasoning and sharpen       |  |   Drafting compass, optical prism,  |  |
|  | every quantitative instinct.          |  |   cobalt icosahedron, meridian ring |  |
|  |                                       |  |                                     |  |
|  | Supporting pedagogy description...    |  |   (4:3 full-bleed object-cover,     |  |
|  |                                       |  |    CSS/SVG fallback on error)       |  |
|  | [Start Adaptive Diagnostic ->]        |  |                                     |  |
|  | [Explore Skill Labs]                  |  |                                     |  |
|  +---------------------------------------+  +-------------------------------------+  |
|                                                                                      |
|  --- [4-COLUMN LIVE METRICS STRIP — hairline top/bottom border, tabular-nums] -----  |
|  Questions Solved     Overall Accuracy      90s Mental Sprint    Recommended Focus   |
|  24                   83%                   11 solved            Social Studies      |
|  3 sessions logged    Across all 4 domains  Rapid quant fluency  Lowest accuracy     |
|  ----------------------------------------------------------------------------------  |
|                                                                                      |
|  Four Class 8 Aptitude Pillars                            [Timer: Try 90s Sprint]    |
|  +---------------------------------------+  +-------------------------------------+  |
|  | 01. Mathematics        88% · 21s avg  |  | 02. Mental Ability   75% · 24s avg  |  |
|  | Quantitative Mathematics              |  | Mental Ability & Logic              |  |
|  | Ratio · Percent · Equations · Geo     |  | Series · Directions · Coding · Logic|  |
|  | [Practice Math]   Open Ratio Mixer -> |  | [Practice Mental] Open Decoder ->   |  |
|  +---------------------------------------+  +-------------------------------------+  |
|  +---------------------------------------+  +-------------------------------------+  |
|  | 03. Science            80% · 26s avg  |  | 04. Social Studies   67% · 29s avg  |  |
|  | Scientific Reasoning                  |  | Social & Data Analysis              |  |
|  | Force · Light · Sound · Cells         |  | Longitude · Maps · Civics · History |  |
|  | [Practice Science]  Open Force Lab -> |  | [Practice Social]  Open Atlas ->    |  |
|  +---------------------------------------+  +-------------------------------------+  |
|                                                                                      |
|  How Compass 8 Upgrades Quantitative Aptitude (3-Column Editorial Loop)              |
|  [01. Adaptive Diagnosis]    [02. Interactive Concept Labs]    [03. Speed Sprints]   |
+--------------------------------------------------------------------------------------+
```

---

## Screen 2: Diagnostic & Sprint Workspace (`DiagnosticView`)

### State 2A: Assessment Setup
```text
+--------------------------------------------------------------------------------------+
|  Aptitude Assessment & Speed Drills                                                  |
|  +-------------------------+ +-------------------------+ +------------------------+  |
|  | * SELECTED *            | |                         | |                        |  |
|  | 12 Questions · Adaptive | | 8 Questions · Focused   | | 90 Seconds · Rapid     |  |
|  | Full 4-Subject          | | Focused Domain Drill    | | Mental Math Sprint     |  |
|  | Diagnostic              | |                         | |                        |  |
|  +-------------------------+ +-------------------------+ +------------------------+  |
|  +--------------------------------------------------------------------------------+  |
|  | (If Domain Mode) Subject: [ Mathematics | Mental Ability | Science | Social ]  |  |
|  | Starting Level: [ Foundation | Class 8 Core | Olympiad ]                       |  |
|  | Feedback Style: [ Guided (Step-by-Step) | Exam Mode (Review at End) ]          |  |
|  |--------------------------------------------------------------------------------|  |
|  | Tip: Keys 1-4 to answer, Enter to advance                 [Begin Assessment ->]|  |
|  +--------------------------------------------------------------------------------+  |
+--------------------------------------------------------------------------------------+
```

### State 2B: Active Question Stage (with Optional Scratchpad)
```text
+--------------------------------------------------------------------------------------+
| Question 4 of 12 · Science · Class 8 Core   [Clock 14s/25s] [Scratchpad] [End Test]  |
| [=========>-----------------------------------------------------------------------]  |
|                                                                                      |
| +----------------------------------------------------+ +--------------------------+  |
| | Force & Pressure · Target pace 25s                 | | Rough-Work Scratchpad    |  |
| |                                                    | |                  [Clear] |  |
| | A solid block applies a downward force of 600 N    | | Quick Arithmetic Check   |  |
| | over an area of 0.2 m^2. What pressure in Pa?      | | [ 600 / 0.2           ]  |  |
| |                                                    | | = 3000                   |  |
| |   +--------------------------------------------+   | |                          |  |
| |   |     [Dynamic SVG Diagram: Force Block]     |   | | Working Steps            |  |
| |   |              | F = 600 N                   |   | | +----------------------+ |  |
| |   |              v                             |   | | | P = F / A            | |  |
| |   |        [ Area: 2000 cm2 ]                  |   | | | 600 / 0.2 = 3000 Pa  | |  |
| |   +--------------------------------------------+   | | +----------------------+ |  |
| |                                                    | +--------------------------+  |
| | +-----------------------+ +----------------------+ |                               |
| | | A. 120 Pa             | | B. 3,000 Pa      [v] | |                               |
| | +-----------------------+ +----------------------+ |                               |
| | +-----------------------+ +----------------------+ |                               |
| | | C. 300 Pa             | | D. 1,200 Pa          | |                               |
| | +-----------------------+ +----------------------+ |                               |
| |                                                    |                               |
| | [Before answer] Lightbulb: Reveal concept hint     |                               |
| | [After answer - Guided Mode]                       |                               |
| |  Correct Answer · Solved in 14s (target 25s)       |                               |
| |  +----------------------------------------------+  |                               |
| |  | Mental Shortcut: 0.2 = 1/5 => 600 * 5 = 3000 |  |                               |
| |  +----------------------------------------------+  |                               |
| |  Step-by-Step Solution: 1. ... 2. ...              |                               |
| |                                 [Next Question ->] |                               |
| +----------------------------------------------------+                               |
+--------------------------------------------------------------------------------------+
```

### State 2C: Post-Test Aptitude Report
```text
+--------------------------------------------------------------------------------------+
| 4-Subject Adaptive Diagnostic Report        [Upgrade Weakest in Skill Lab ->] [New]  |
| +-----------------+ +-----------------+ +-----------------+ +---------------------+  |
| | Score: 10 / 12  | | Accuracy: 83%   | | Pace: 22s / Q   | | Status: Mastered    |  |
| +-----------------+ +-----------------+ +-----------------+ +---------------------+  |
|                                                                                      |
| Domain Performance Breakdown                                                         |
|  Quantitative Mathematics   3/3 · 19s avg · Mastered      [================]  100%   |
|  Mental Ability & Logic     2/3 · 24s avg · Rushed        [===========-----]   67%   |
|  Scientific Reasoning       3/3 · 22s avg · Mastered      [================]  100%   |
|  Social & Data Analysis     2/3 · 28s avg · Review        [===========-----]   67%   |
|                                                                                      |
| Question Review & Mental Shortcuts (Expandable list of all attempted Qs + tricks)    |
+--------------------------------------------------------------------------------------+
```

---

## Screen 3: Interactive Skill Labs (`SkillLabView`)

Two-Zone Educational Sandbox Layout (Left 65% Interactive Canvas · Right 35% Control & Concept Deck).

```text
+--------------------------------------------------------------------------------------+
| Interactive Skill Upgrade Labs                                                       |
| [ Math · Ratio & Percent | Mental · Pattern Decoder | Science · Force | Social · Map]|
|                                                                                      |
| +---------------------------------------------------+ +---------------------------+  |
| | LEFT 65%: INTERACTIVE VISUAL STAGE                | | RIGHT 35%: CONTROLS DECK  |  |
| |                                                   | |                   [Reset] |  |
| | [Lab-Specific Live Canvas]                        | | Slider 1: Label    Value  |  |
| |  - Math: Stacked Zinc/Copper bar + unit tiles     | | (=====o----------------)  |  |
| |  - Mental: 6-term row -> Delta 1 -> Delta 2 arcs  | |                           |  |
| |  - Science: Sand-bed SVG block indentation + F    | | Slider 2: Label    Value  |  |
| |  - Social: Meridian grid + GMT / Local / IST      | | (============o---------)  |  |
| |                                                   | |                           |  |
| | +-----------------------------------------------+ | | Live Formula Calculation  |  |
| | | Interactive Intuition Check / Scenario Presets| | | +-----------------------+ |  |
| | | [ Input / Preset Buttons ]   [Check Answer]   | | | | P = F / A             | |  |
| | +-----------------------------------------------+ | | | = 120 / 0.0100        | |  |
| |                                                   | | | | = 12,000 Pa           | |  |
| |                                                   | | +-----------------------+ |  |
| |                                                   | |                           |  |
| |                                                   | | [Practice Domain Test ->] |  |
| +---------------------------------------------------+ +---------------------------+  |
+--------------------------------------------------------------------------------------+
```

---

## Screen 4: Progress Profile & PDF Export (`ProgressView`)

```text
+--------------------------------------------------------------------------------------+
| Mastery Profile & Growth Tracker            [Export PDF Report]   [Reset Progress]   |
|                                                                                      |
| (Collapsible Export Drawer when "Export PDF Report" is active)                       |
| +----------------------------------------------------------------------------------+ |
| | Parent & Teacher Mastery PDF Summary                                             | |
| | 4 domains · 6-axis radar · coaching notes     [Student name...]  [Download PDF]  | |
| | [v] Saved compass8-mastery-report-aarav-2026-11-23.pdf                           | |
| +----------------------------------------------------------------------------------+ |
|                                                                                      |
| +------------------------------------+ +------------------------------------------+  |
| | Six-Dimension Aptitude Radar       | | Recent Assessment Sessions               |  |
| |           Quant Math               | |  Nov 23 · Full 4-Subject Diagnostic  83% |  |
| |             /    \                 | |  Nov 22 · 90-Second Mental Sprint    90% |  |
| |   Social --   <>  -- Algebra       | |  Nov 21 · Science Drill              75% |  |
| |             \    /                 | |                                          |  |
| |    Science --    -- Logic          | |                                          |  |
| |          Mental Speed              | |                                          |  |
| +------------------------------------+ +------------------------------------------+  |
|                                                                                      |
| Class 8 Syllabus Topic Matrix    [ All | Mathematics | Mental | Science | Social ]   |
| +----------------------------------------------------------------------------------+ |
| | Topic                  Subject     Solved  Accuracy  Avg Pace  Status     Action | |
| | Ratio & Proportion     Mathematics      6       83%       21s  Mastered   Drill> | |
| | Force & Pressure       Science          4      100%       34s  Build Spd  Drill> | |
| | Longitude & Time       Social           3       67%       29s  Review     Drill> | |
| +----------------------------------------------------------------------------------+ |
+--------------------------------------------------------------------------------------+
```

### Generated A4 PDF Report Layout (`210mm × 297mm`)
```text
+---------------------------------------------------------------+
| [Dark Slate Header Band]                                      |
| Compass 8                                  Generated Nov 2026 |
| Class 8 Aptitude & Mastery Summary         Prepared for: Name |
+---------------------------------------------------------------+
| [Questions]    [Accuracy]    [90s Sprint]    [Priority Focus] |
+---------------------------------------------------------------+
| Domain Mastery Breakdown         | 6-Axis Aptitude Radar      |
|  Math     [========--] 83%       |       [Vector Hexagon      |
|  Mental   [=======---] 75%       |        Radar Polygon]      |
|  Science  [========= ] 90%       |                            |
|  Social   [======----] 67%       |                            |
+---------------------------------------------------------------+
| Parent & Teacher Coaching Summary (Soft Blue Callout)         |
|  - Strongest Domain: ...                                      |
|  - Primary Growth Focus: ...                                  |
|  - Speed Coaching: ...                                        |
+---------------------------------------------------------------+
| Class 8 Syllabus Topic Mastery Matrix (Auto-paginated table)  |
|  Topic | Subject | Solved | Accuracy | Pace | Status          |
+---------------------------------------------------------------+
| Recent Assessment Sessions                                    |
+---------------------------------------------------------------+
| Compass 8 - Class 8 Studio                        Page 1 of 2 |
+---------------------------------------------------------------+
```
