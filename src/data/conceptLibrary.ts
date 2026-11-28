import { DomainId, GradeLevel } from '../types/aptitude';

export interface ConceptCheatSheet {
  id: string;
  grade?: GradeLevel;
  domain: DomainId;
  topic: string;
  summary: string;
  keyRule: string;
  takeaways: [string, string, string];
  workedExample: {
    prompt: string;
    solution: string;
  };
}

export interface ConceptReadingEstimate {
  minutes: number;
  wordCount: number;
  label: string;
}

export function estimateConceptReadingTime(sheet: ConceptCheatSheet): ConceptReadingEstimate {
  const fullText = [
    sheet.topic,
    sheet.summary,
    sheet.keyRule,
    ...sheet.takeaways,
    sheet.workedExample.prompt,
    sheet.workedExample.solution,
  ].join(' ');

  const wordCount = fullText
    .trim()
    .split(/\s+/)
    .filter((token) => token.length > 0).length;

  // Include brief formula & worked-example reflection overhead (~70 study-words/min)
  const minutes = Math.max(1, Math.min(5, Math.round((wordCount + 30) / 70)));

  return {
    minutes,
    wordCount,
    label: `${minutes} min read`,
  };
}

export const CONCEPT_LIBRARY: ConceptCheatSheet[] = [
  // MATHEMATICS (6)
  {
    id: 'math-ratio-proportion',
    domain: 'math',
    topic: 'Ratio & Proportion',
    summary:
      'A ratio compares two quantities of the same unit, while a proportion equates two ratios. Direct variation preserves a constant quotient (x / y); inverse variation preserves a constant product (x × y).',
    keyRule: 'Direct: x₁ / y₁ = x₂ / y₂   |   Inverse: x₁ · y₁ = x₂ · y₂',
    takeaways: [
      'Sum the ratio parts first (a + b) to find the value of 1 unit part.',
      'Convert mixed units (e.g., cm and m, minutes and hours) to one unit before simplifying.',
      'In mixture-shift problems, identify which ingredient quantity stays unchanged.',
    ],
    workedExample: {
      prompt: 'Divide ₹360 in the ratio 4 : 5.',
      solution: 'Total parts = 4 + 5 = 9 → 1 part = ₹40 → Shares are ₹160 and ₹200.',
    },
  },
  {
    id: 'math-percentages',
    domain: 'math',
    topic: 'Percentages & Profit-Loss',
    summary:
      'Percentages express parts per hundred. Profit or loss percentage is always measured on Cost Price (CP), while discount percentage is always measured on Marked Price (MP).',
    keyRule: 'Profit % = ((SP − CP) / CP) × 100   |   SP = MP × (1 − Discount% / 100)',
    takeaways: [
      'A +x% increase followed by a −x% decrease always results in a net loss of (x² / 100)%.',
      'Use multiplier shortcuts: +15% means × 1.15; −20% means × 0.80.',
      'Keep CP, MP, and SP distinct—markup adds onto CP, discount subtracts from MP.',
    ],
    workedExample: {
      prompt: 'CP is ₹500, marked up 20% then discounted 10%. Find SP.',
      solution: 'MP = 500 × 1.2 = ₹600 → SP = 600 × 0.9 = ₹540 (+8% net profit).',
    },
  },
  {
    id: 'math-linear-equations',
    domain: 'math',
    topic: 'Linear Equations',
    summary:
      'A linear equation in one variable balances an expression of degree 1 across an equals sign. Collect variable terms on one side and constants on the other by applying identical inverse operations.',
    keyRule: 'ax + b = cx + d   ⇒   (a − c)x = d − b   ⇒   x = (d − b) / (a − c)',
    takeaways: [
      'Always clear denominators first by multiplying the entire equation by the LCM.',
      'Check negative signs carefully when expanding brackets like −2(x − 3) = −2x + 6.',
      'Substitute your solved value back into both LHS and RHS for a 3-second sanity check.',
    ],
    workedExample: {
      prompt: 'Solve 5x − 7 = 2x + 8.',
      solution: 'Subtract 2x and add 7 on both sides → 3x = 15 → x = 5.',
    },
  },
  {
    id: 'math-mensuration',
    domain: 'math',
    topic: 'Mensuration & Geometry',
    summary:
      'Mensuration connects linear side measurements to 2D areas and 3D volumes. Scaling every dimension by factor k multiplies perimeter by k, area by k², and volume by k³.',
    keyRule: 'Trapezium Area = ½(a + b) × h   |   Cylinder Vol = πr²h',
    takeaways: [
      'For a trapezium, average the two parallel bases first, then multiply by perpendicular height.',
      'Keep radius r and diameter d separate (r = d / 2) before squaring in circle formulas.',
      'For right triangles, check common Pythagorean triples: (3, 4, 5), (5, 12, 13), (8, 15, 17).',
    ],
    workedExample: {
      prompt: 'Trapezium with parallel sides 10 cm, 14 cm and height 6 cm.',
      solution: 'Average base = (10 + 14) / 2 = 12 cm → Area = 12 × 6 = 72 cm².',
    },
  },
  {
    id: 'math-speed-time',
    domain: 'math',
    topic: 'Speed, Distance & Time',
    summary:
      'Speed measures distance covered per unit time. When two objects move, use relative speed (sum when approaching, difference when chasing), and combine lengths when a train crosses a bridge.',
    keyRule: 'D = S × T   |   km/h × (5 / 18) = m/s   |   m/s × (18 / 5) = km/h',
    takeaways: [
      'Average speed is Total Distance / Total Time—never the simple mean of two speeds.',
      'A train crossing a pole travels its own length; crossing a bridge travels Train + Bridge length.',
      'Convert km/h to m/s with × 5/18 before dividing by seconds.',
    ],
    workedExample: {
      prompt: 'A 120 m train runs at 54 km/h. Time to cross a 180 m platform?',
      solution: '54 × 5/18 = 15 m/s; total distance = 120 + 180 = 300 m → Time = 300 / 15 = 20 s.',
    },
  },
  {
    id: 'math-data-interpretation',
    domain: 'math',
    topic: 'Data Interpretation',
    summary:
      'Data interpretation extracts averages, ratios, and percentage changes from bar charts, tables, and pie graphs. Central angles in a pie chart translate directly to fractions of 360°.',
    keyRule: 'Sector Value = (Angle / 360°) × Total   |   Mean = Sum of Values / Count',
    takeaways: [
      'Read axis scale units and starting baselines before comparing bar heights visually.',
      'For percentage difference, confirm which category is the reference denominator.',
      'Estimate ratios with friendly rounded numbers first to eliminate impossible options quickly.',
    ],
    workedExample: {
      prompt: 'In a pie chart of 720 students, Science occupies a 90° sector.',
      solution: '90° / 360° = ¼ of total → ¼ × 720 = 180 students.',
    },
  },

  // MENTAL ABILITY (5)
  {
    id: 'mental-number-series',
    domain: 'mental',
    topic: 'Number Series',
    summary:
      'Number series follow arithmetic steps, multiplicative ratios, second-order differences, squares/cubes, or interleaved alternating rules.',
    keyRule: 'Check Δ₁ (Tₙ₊₁ − Tₙ) → then Δ₂   |   or Ratio Tₙ₊₁ / Tₙ   |   or Alternating odd/even terms',
    takeaways: [
      'Slow steady growth hints at arithmetic or quadratic steps; rapid doubling/tripling hints at geometric rules.',
      'If Δ₁ varies smoothly (+2, +4, +6, +8), inspect the second difference Δ₂.',
      'Oscillating up-and-down series usually interleave two separate sequences.',
    ],
    workedExample: {
      prompt: 'Find the next term: 3, 7, 15, 31, 63, ?',
      solution: 'Each term doubles plus 1 (2×Tₙ + 1) → 2 × 63 + 1 = 127.',
    },
  },
  {
    id: 'mental-direction-sense',
    domain: 'mental',
    topic: 'Direction Sense',
    summary:
      'Cardinal navigation reduces multi-step walks to net North–South and East–West displacements, paired with Pythagoras when final straight-line distance is needed.',
    keyRule: 'Net N/S = North − South   |   Net E/W = East − West   |   Dist = √(Δx² + Δy²)',
    takeaways: [
      'Turning right from North → East → South → West rotates 90° clockwise.',
      'Opposite legs along the same axis cancel directly without sketching every segment.',
      'At sunrise, shadows fall West; at sunset, shadows fall East.',
    ],
    workedExample: {
      prompt: 'Walk 10 m North, 6 m East, 2 m South. Distance from start?',
      solution: 'Net North = 10 − 2 = 8 m; East = 6 m → √(8² + 6²) = 10 m.',
    },
  },
  {
    id: 'mental-coding-decoding',
    domain: 'mental',
    topic: 'Coding & Decoding',
    summary:
      'Letter ciphers transform words using fixed Caesar shifts, progressive position shifts (+1, +2, +3), alternating offsets, or reverse alphabet pairs (A ↔ Z, 1 + 26 = 27).',
    keyRule: 'EJOTY Anchor Positions: E=5, J=10, O=15, T=20, Y=25   |   Opposite Pair Sum = 27',
    takeaways: [
      'Memorize EJOTY (5, 10, 15, 20, 25) to find any letter index in under a second.',
      'Check at least 3 letter pairs so progressive or alternating shifts (+2, −1) don’t fool you.',
      'Wrap modulo 26 cleanly: moving +3 past Y (25) lands on B (2).',
    ],
    workedExample: {
      prompt: 'If MIND shifts by +1, +2, +3, +4, what is the code?',
      solution: 'M+1=N, I+2=K, N+3=Q, D+4=H → NKQH.',
    },
  },
  {
    id: 'mental-syllogisms',
    domain: 'mental',
    topic: 'Syllogisms & Deduction',
    summary:
      'Syllogisms test strictly what follows logically from given premises—not real-world assumptions—using Venn containment and exclusion circles.',
    keyRule: 'All A are B  ⇒  A ⊆ B (never automatically B ⊆ A)   |   No A is B  ⇔  A ∩ B = ∅',
    takeaways: [
      '"All A are B" guarantees "Some B are A", but never guarantees "All B are A".',
      'Draw the smallest and most general Venn diagram before accepting a "must be true" conclusion.',
      'Transitive chains work for "All" statements: All A⊆B and All B⊆C ⇒ All A⊆C.',
    ],
    workedExample: {
      prompt: 'All hexagons are polygons. Some polygons are regular. Does "All hexagons are regular" follow?',
      solution: 'No—regular polygons could overlap polygons outside hexagons.',
    },
  },
  {
    id: 'mental-clocks-spatial',
    domain: 'mental',
    topic: 'Clocks & Spatial Reasoning',
    summary:
      'Clock hands move at fixed angular speeds: the minute hand sweeps 6°/min while the hour hand sweeps 0.5°/min, separating at a relative rate of 5.5°/min.',
    keyRule: 'Angle = |30H − 5.5M|°   (take 360° − Angle if > 180°)',
    takeaways: [
      'Every hour mark on a clock face spans 360° / 12 = 30°.',
      'The hour hand does not stay frozen on the hour—it advances 0.5° every minute.',
      'For mirror/folded paper puzzles, reflect distances symmetrically across the fold axis.',
    ],
    workedExample: {
      prompt: 'Angle between clock hands at 3:20?',
      solution: '|30(3) − 5.5(20)| = |90 − 110| = 20°.',
    },
  },

  // SCIENCE (6)
  {
    id: 'science-force-pressure',
    domain: 'science',
    topic: 'Force & Pressure',
    summary:
      'Force is a push or pull measured in Newtons (N); pressure is perpendicular force distributed over contact area, measured in Pascals (Pa = N/m²).',
    keyRule: 'P = F / A   |   1 m² = 10,000 cm²   |   Liquid Pressure increases with depth',
    takeaways: [
      'Halving contact area doubles pressure for the same applied force (sharp knives, thumbtacks).',
      'Always convert area from cm² to m² (divide by 10,000) to get pressure in Pascals.',
      'Fluid pressure acts equally in all directions at a given depth.',
    ],
    workedExample: {
      prompt: 'A 200 N block rests on 0.04 m². Calculate pressure.',
      solution: 'P = 200 / 0.04 = 5,000 Pa (5 kPa).',
    },
  },
  {
    id: 'science-light-reflection',
    domain: 'science',
    topic: 'Light & Reflection',
    summary:
      'Light reflects off smooth surfaces such that the incident ray, reflected ray, and perpendicular normal lie in one plane, with equal angles measured from the normal.',
    keyRule: '∠i = ∠r  (from normal)   |   Number of mirror images n = (360° / θ) − 1',
    takeaways: [
      'If a ray strikes at angle α to the mirror surface, the angle of incidence is 90° − α.',
      'Plane mirror images are virtual, upright, same size, and laterally inverted.',
      'Two parallel mirrors (θ = 0°) form an infinite sequence of images.',
    ],
    workedExample: {
      prompt: 'Two plane mirrors meet at 60°. How many images form?',
      solution: '360° / 60° = 6 (even) → 6 − 1 = 5 clear images.',
    },
  },
  {
    id: 'science-sound',
    domain: 'science',
    topic: 'Sound & Frequency',
    summary:
      'Sound travels as longitudinal vibrations through a material medium (solid fastest, then liquid, then gas—never vacuum). Frequency governs pitch; amplitude governs loudness.',
    keyRule: 'Frequency f = 1 / Time Period T (Hz)   |   Audible Human Range: 20 Hz – 20,000 Hz',
    takeaways: [
      'Higher frequency = higher pitch (shrill whistle); larger amplitude = louder sound.',
      'Ultrasound exceeds 20,000 Hz; infrasound lies below 20 Hz.',
      'Speed of sound depends on medium elasticity and temperature—fastest in solids like steel.',
    ],
    workedExample: {
      prompt: 'A pendulum completes 120 oscillations in 30 seconds. Find frequency.',
      solution: 'f = 120 / 30 = 4 Hz (Time period T = 0.25 s).',
    },
  },
  {
    id: 'science-current',
    domain: 'science',
    topic: 'Chemical Effects of Current',
    summary:
      'Electric current passes through ionic solutions (acids, bases, dissolved salts) via moving ions, producing chemical changes such as gas bubbles, color shifts, or electroplating.',
    keyRule: 'Electroplating: Target object at Cathode (−)   |   Coating metal at Anode (+)',
    takeaways: [
      'Pure distilled water is an insulator; adding salt, acid, or base supplies ions for conduction.',
      'Use an LED or magnetic compass needle to detect weak currents in poor electrolytes.',
      'During copper plating, dissolved Cu²⁺ ions migrate to and deposit on the negative cathode.',
    ],
    workedExample: {
      prompt: 'To coat an iron spoon with silver, which electrode holds the spoon?',
      solution: 'Connect the iron spoon to the negative terminal (cathode) so silver cations deposit onto it.',
    },
  },
  {
    id: 'science-cells',
    domain: 'science',
    topic: 'Cells & Microorganisms',
    summary:
      'Cells are the structural units of life. Plant cells add a cellulose cell wall, chloroplasts, and a large central vacuole beyond the shared membrane, cytoplasm, and nucleus.',
    keyRule: 'Plant Extras: Cell Wall + Chloroplasts + Large Vacuole   |   Rhizobium fixes N₂',
    takeaways: [
      'Microorganisms span bacteria, fungi, protozoa, and algae; viruses reproduce only inside host cells.',
      'Legume root-nodule bacteria (Rhizobium) convert atmospheric nitrogen into usable soil nitrates.',
      'Pasteurization heats milk to ~70°C briefly then chills rapidly to halt microbial growth.',
    ],
    workedExample: {
      prompt: 'Why can onion peel cells keep a crisp rectangular boundary under a microscope?',
      solution: 'Their rigid cellulose cell wall resists bursting when absorbing water.',
    },
  },
  {
    id: 'science-friction',
    domain: 'science',
    topic: 'Friction & Motion',
    summary:
      'Friction opposes relative motion between contacting surfaces due to microscopic interlocking irregularities. Rolling friction is dramatically smaller than sliding or static friction.',
    keyRule: 'Static Friction (max) > Sliding Friction > Rolling Friction',
    takeaways: [
      'Ball bearings convert high sliding friction into low rolling friction.',
      'Streamlined shapes reduce fluid drag in air and water (aircraft, boats, fish).',
      'Increasing normal force (heavier weight) increases friction; smooth dry area alone does not change it.',
    ],
    workedExample: {
      prompt: 'Why does a heavy suitcase with wheels roll effortlessly compared to dragging it?',
      solution: 'Wheels substitute rolling friction for much larger sliding friction.',
    },
  },

  // SOCIAL STUDIES (5)
  {
    id: 'social-longitude-time',
    domain: 'social',
    topic: 'Longitude & Time Zones',
    summary:
      'Earth rotates 360° eastward in 24 hours (15° per hour, or 4 minutes per 1°). Locations east of Greenwich are ahead in solar time; locations west are behind.',
    keyRule: 'ΔTime = ΔLongitude × 4 min   |   IST (82.5° E) = GMT + 5 hours 30 minutes',
    takeaways: [
      'Remember "East Gain Add, West Lose Subtract" (E.G.A. / W.L.S.).',
      'Divide degrees by 15 to get hours immediately; multiply remaining degrees by 4 for minutes.',
      'Standard meridians align a whole country to one shared clock time.',
    ],
    workedExample: {
      prompt: 'It is 12:00 noon at GMT (0°). Find local time at 45° E.',
      solution: '45° ÷ 15°/hr = 3 hours East → 12:00 + 3:00 = 3:00 PM.',
    },
  },
  {
    id: 'social-map-scale',
    domain: 'social',
    topic: 'Map Scale & Resources',
    summary:
      'A map scale states the exact ratio between map distance and real ground distance. Smaller denominators represent larger-scale maps with finer local detail.',
    keyRule: 'Ground Distance = Map Distance × Scale Denominator   (1 km = 100,000 cm)',
    takeaways: [
      '1 : 25,000 is a larger scale than 1 : 250,000 because the fraction 1/25,000 is 10× bigger.',
      'Convert centimetres to kilometres cleanly by dividing by 100,000 (5 zeros).',
      'Sustainable resource planning balances extraction with natural regeneration rates.',
    ],
    workedExample: {
      prompt: 'On a 1 : 50,000 map, two towns are 6 cm apart. Real distance?',
      solution: '6 × 50,000 = 300,000 cm = 3 km.',
    },
  },
  {
    id: 'social-resource-data',
    domain: 'social',
    topic: 'Resource & Demographic Data',
    summary:
      'Demographic and resource charts track population density, literacy, dependency ratios, and renewable energy mixes across regions and decades.',
    keyRule: 'Density = Population / Area (persons/km²)   |   Growth Rate = Births − Deaths + Net Migration',
    takeaways: [
      'Always check whether a table shows absolute totals or per-capita / percentage shares.',
      'Age pyramids with wide bases signal rapid young population growth; narrow bases signal aging populations.',
      'Comparing two regions requires normalizing by area or total population.',
    ],
    workedExample: {
      prompt: 'District A has 450,000 people across 1,500 km². Population density?',
      solution: '450,000 / 1,500 = 300 persons per km².',
    },
  },
  {
    id: 'social-civics',
    domain: 'social',
    topic: 'Constitutional Civics',
    summary:
      'Constitutional democracy distributes authority across three independent branches—Legislature, Executive, and Judiciary—while guaranteeing Fundamental Rights enforceable by courts.',
    keyRule: 'Legislature (Makes Laws) · Executive (Implements Laws) · Judiciary (Interprets & Protects Rights)',
    takeaways: [
      'Federalism divides governance between Union (Centre) and State levels with clear lists.',
      'An independent judiciary can strike down laws that violate Fundamental Rights.',
      'Secularism ensures the state treats all religions equally with freedom of conscience.',
    ],
    workedExample: {
      prompt: 'Which branch reviews whether a newly passed statute violates Fundamental Rights?',
      solution: 'The independent Judiciary (High Courts and Supreme Court) exercises judicial review.',
    },
  },
  {
    id: 'social-timelines',
    domain: 'social',
    topic: 'Historical Timelines & Cause-Effect',
    summary:
      'Historical reasoning links chronological milestones—such as colonial land settlements, industrial shifts, and reform movements—to their economic and social consequences.',
    keyRule: 'Cause → Policy / Event → Social & Economic Impact   (Always verify sequence order)',
    takeaways: [
      'Permanent Settlement (1793) taxed via zamindars; Ryotwari collected directly from cultivators; Mahalwari via village headmen.',
      'Chronology questions often test which reform or movement preceded another across decades.',
      'Distinguish primary source accounts from later historical interpretations.',
    ],
    workedExample: {
      prompt: 'Order chronologically: Revolt of 1857, Permanent Settlement (1793), Indigo Revolt (1859).',
      solution: '1793 (Permanent Settlement) → 1857 (Revolt) → 1859 (Indigo Revolt).',
    },
  },
];
