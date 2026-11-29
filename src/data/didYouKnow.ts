import { ClassTrackId, DomainId, GradeLevel } from '../types/aptitude';
import { GRADE_LEVELS } from './syllabusCatalog';

export type DidYouKnowKind = 'Aptitude Tip' | 'Science Fact' | 'History & Atlas Note';

export interface DidYouKnowEntry {
  id: string;
  grade?: GradeLevel;
  domain: DomainId;
  kind: DidYouKnowKind;
  title: string;
  body: string;
  takeaway: string;
}

export const DID_YOU_KNOW_ENTRIES: DidYouKnowEntry[] = [
  // --- CLASS 7 NCERT HIGHLIGHTS ---
  {
    id: 'c7-math-exterior-angle',
    grade: 7,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Add two inside corners to get the outside angle instantly',
    body: 'In NCERT Class 7 Triangles, extending one side forms an exterior angle that always equals the sum of the two non-adjacent interior angles—saving a subtraction from 180°.',
    takeaway: 'Exterior ∠  =  Opposite ∠A + Opposite ∠B',
  },
  {
    id: 'c7-sci-sea-breeze',
    grade: 7,
    domain: 'science',
    kind: 'Science Fact',
    title: 'Coastal winds flip direction between afternoon and midnight',
    body: 'Soil heats up and cools down much faster than ocean water. Warm land air rises during sunny afternoons to pull in cool sea breeze, then reverses as land breeze at night.',
    takeaway: 'Day = Sea → Land breeze  ·  Night = Land → Sea breeze',
  },
  {
    id: 'c7-soc-barter-coinage',
    grade: 7,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Standardised coins solved the barter double-coincidence puzzle',
    body: 'Before money, a potter wanting wheat had to find a farmer who specifically wanted clay pots. Metallic punch-marked and stamped coins allowed empires to tax and trade across continents.',
    takeaway: 'Money = Portable medium of exchange + unit of account',
  },

  // --- CLASS 8 CORE HIGHLIGHTS ---
  {
    id: 'math-percent-symmetry',
    grade: 8,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Percentages work in both directions',
    body: 'Because multiplication is commutative, x% of y is always identical to y% of x. Swapping the numbers turns awkward decimals into instant mental fractions.',
    takeaway: '16% of 25  =  25% of 16  =  4',
  },
  {
    id: 'math-square-ending-5',
    grade: 8,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Square any number ending in 5 in two seconds',
    body: 'Take the leading digit n, multiply it by (n + 1), and attach 25 to the end. It works for every two- and three-digit number because (10n + 5)² = 100n(n + 1) + 25.',
    takeaway: '65²  →  6 × 7 = 42, append 25  →  4,225',
  },
  {
    id: 'math-divisibility-11',
    grade: 8,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'The alternating-sum test for 11',
    body: 'To test whether a large number divides cleanly by 11, sum its odd-positioned digits and subtract the sum of its even-positioned digits. If the gap is 0 or a multiple of 11, it divides evenly.',
    takeaway: '9,185  →  (9 + 8) − (1 + 5) = 11  →  Divisible by 11',
  },
  {
    id: 'math-pythagorean-scaling',
    grade: 8,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Scale one right triangle to solve dozens',
    body: 'Most middle-school mensuration and direction problems hide multiples of the 3-4-5 or 5-12-13 right triangles. Spot the common factor first to skip squaring large numbers.',
    takeaway: '15, 20, ?  =  5 × (3, 4, 5)  →  Hypotenuse = 25',
  },
  {
    id: 'mental-second-difference',
    grade: 8,
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Two rows of subtraction crack quadratic series',
    body: 'When a number sequence grows faster than a fixed step, write the gaps between consecutive terms and then the gaps between those gaps. A flat second row immediately reveals the next jump.',
    takeaway: '3, 6, 11, 18, 27  →  Δ₁: +3, +5, +7, +9  →  Δ₂: +2',
  },
  {
    id: 'mental-clock-angle-rule',
    grade: 8,
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Hour hands never wait for the minute hand',
    body: 'Every minute, the minute hand sweeps 6° while the hour hand creeps 0.5° forward. That 5.5° closing rate per minute lets you compute any clock angle without drawing a dial.',
    takeaway: 'Angle = |30H − 5.5M|   (e.g. 3:20 → |90 − 110| = 20°)',
  },
  {
    id: 'mental-compass-net-displacement',
    grade: 8,
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Cancel opposite walks before drawing a path',
    body: 'In multi-turn direction puzzles, pair North against South and East against West first. Only the leftover perpendicular legs determine the shortest straight-line distance.',
    takeaway: '10 km N, 6 km E, 2 km S  →  Net 8 km N & 6 km E  →  10 km',
  },
  {
    id: 'mental-mirror-alphabet',
    grade: 8,
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Opposite letter pairs always sum to 27',
    body: 'In reverse-alphabet cipher questions (A↔Z, B↔Y, C↔X), the position numbers of each paired letter add up to 27. Subtract any letter’s rank from 27 to decode instantly.',
    takeaway: 'G (7) ↔ T (20)   |   7 + 20 = 27',
  },
  {
    id: 'science-pascals-barrel',
    grade: 8,
    domain: 'science',
    kind: 'Science Fact',
    title: 'Blaise Pascal burst a wooden barrel with one jug of water',
    body: 'In 1646, Pascal fitted a tall, narrow tube onto a sealed oak cask. Because fluid pressure depends on column height rather than total volume, pouring a small jug down the tube split the barrel staves.',
    takeaway: 'P = F / A   &   Hydrostatic pressure rises strictly with depth',
  },
  {
    id: 'science-kaleidoscope-mirrors',
    grade: 8,
    domain: 'science',
    kind: 'Science Fact',
    title: 'Why two mirrors at 60° form exactly five images',
    body: 'Light bounces back and forth between inclined plane mirrors until rays travel parallel to both surfaces. Dividing 360° by the angle and subtracting 1 predicts every reflection.',
    takeaway: 'n = (360° / θ) − 1   →   θ = 60° yields 5 images',
  },
  {
    id: 'science-sound-in-water',
    grade: 8,
    domain: 'science',
    kind: 'Science Fact',
    title: 'Sound sprints more than four times faster underwater',
    body: 'Water molecules sit far closer together than air molecules, passing mechanical vibrations along at roughly 1,480 m/s versus 343 m/s in air—allowing whales to signal across ocean basins.',
    takeaway: 'Air ≈ 343 m/s  ·  Water ≈ 1,480 m/s  ·  Steel ≈ 5,960 m/s',
  },
  {
    id: 'science-electroplating-faraday',
    grade: 8,
    domain: 'science',
    kind: 'Science Fact',
    title: 'A thin coat of chromium protects steel from rust',
    body: 'Chromium is costly as a solid metal yet resists scratches and corrosion. Electroplating passes direct current through a salt solution so metal ions bond atom-by-atom onto bicycle rims and taps.',
    takeaway: 'Anode supplies ions  →  Cathode receives the protective layer',
  },
  {
    id: 'social-eratosthenes-earth',
    grade: 8,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Eratosthenes measured Earth with a stick and a ratio',
    body: 'Around 240 BCE, the librarian of Alexandria noticed the noon solstice sun lit a deep well in Syene while casting a 7.2° shadow in Alexandria—1/50th of a circle—and multiplied the distance by 50.',
    takeaway: '7.2° / 360° = 1/50   →   Circumference ≈ 40,000 km',
  },
  {
    id: 'social-ist-mirzapur',
    grade: 8,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Why Indian Standard Time sits on 82.5° East',
    body: 'India spans nearly 30° of longitude—almost two full hours of sunrise difference between Arunachal Pradesh and Gujarat. Choosing 82.5°E near Mirzapur splits the gap cleanly at +5h 30m from GMT.',
    takeaway: '82.5° × 4 min/degree  =  330 minutes  =  UTC +5:30',
  },
  {
    id: 'social-map-scale-ratio',
    grade: 8,
    domain: 'social',
    kind: 'Aptitude Tip',
    title: 'Drop five zeros to turn centimetres into kilometres',
    body: 'Because 1 kilometre equals 100,000 centimetres, reading a representative-fraction map scale like 1 : 500,000 becomes effortless: strike five zeros to see that 1 cm equals 5 km on the ground.',
    takeaway: '1 : 500,000   →   Strike 5 zeros   →   1 cm = 5 km',
  },
  {
    id: 'social-constitutional-checks',
    grade: 8,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Why the Indian Constitution divides power three ways',
    body: 'Adopted on 26 November 1949 and enforced on 26 January 1950, the Constitution separates the Legislature, Executive, and Judiciary so each branch can audit the others without concentrating authority.',
    takeaway: 'Law-making (Legislature) · Execution (Executive) · Review (Judiciary)',
  },

  // --- CLASS 9 NCERT HIGHLIGHTS ---
  {
    id: 'c9-math-heron-shortcut',
    grade: 9,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Test for a right triangle before crunching Heron’s square root',
    body: 'Before computing √(s(s−a)(s−b)(s−c)), check if a² + b² = c². Whenever three sides form a scaled 3-4-5 or 5-12-13 triple, Area = ½ × base × height solves in two seconds.',
    takeaway: '9² + 12² = 15²  →  Area = ½ × 9 × 12 = 54 cm²',
  },
  {
    id: 'c9-sci-avogadro-mole',
    grade: 9,
    domain: 'science',
    kind: 'Science Fact',
    title: 'One teaspoon of water holds more molecules than stars in the Milky Way',
    body: 'Just 18 grams of pure water contains one Avogadro mole—roughly 6.022 × 10²³ H₂O molecules—linking invisible atomic masses straight to laboratory gram balances.',
    takeaway: '18 g H₂O  =  1 mole  =  6.022 × 10²³ molecules',
  },
  {
    id: 'c9-soc-western-ghats',
    grade: 9,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Mountains decide which farm valley stays green or dry',
    body: 'As humid Arabian Sea monsoon winds climb the steep Western Ghats, cooling condenses torrential rain on Konkan and Malabar—leaving leeward Deccan valleys in a rain-shadow.',
    takeaway: 'Windward ascent = heavy rain  ·  Leeward descent = rain-shadow',
  },

  // --- CLASS 10 NCERT HIGHLIGHTS ---
  {
    id: 'c10-math-vieta-roots',
    grade: 10,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Find sum and product of quadratic roots without solving for x',
    body: 'For any ax² + bx + c = 0, Vieta’s relations guarantee α + β = −b/a and αβ = c/a—letting you calculate α² + β² = (α + β)² − 2αβ even when roots are ugly surds.',
    takeaway: 'x² − 7x + 10 = 0  →  α + β = 7,  αβ = 10',
  },
  {
    id: 'c10-sci-parallel-wiring',
    grade: 10,
    domain: 'science',
    kind: 'Science Fact',
    title: 'Adding parallel branches actually lowers total circuit resistance',
    body: 'Each new parallel path opens an extra highway for electrons between the same two voltage points, lowering equivalent resistance R_eq below the smallest individual resistor.',
    takeaway: 'Two equal R in parallel  =  R / 2  (current doubles!)',
  },
  {
    id: 'c10-soc-gdp-final-goods',
    grade: 10,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Why GDP counts the loaf of bread, never the wheat flour twice',
    body: 'In NCERT Class 10 Economics, intermediate goods like wheat and flour are already priced inside the final retail loaf. Counting only final goods and services prevents double-counting output.',
    takeaway: 'GDP = Market value of all FINAL goods + services in a year',
  },
  {
    id: 'c6-math-kaprekar',
    grade: 6,
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Class 6 Number Play: 6174 is Kaprekar’s magic constant',
    body: 'Featured in NCERT Class 6 Ganita Prakash, pick any 4-digit number with at least two different digits, subtract ascending digits from descending digits, and repeat — you always land on 6174 within 7 steps!',
    takeaway: 'Largest − Smallest digit rearrangement → always locks onto 6174',
  },
  {
    id: 'c6-mental-palindrome',
    grade: 6,
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Regular polygons always match their symmetry count to their sides',
    body: 'An equilateral triangle has 3 lines of symmetry, a square has 4, and a regular hexagon has 6 — whenever all sides and angles are equal, symmetry count equals the number of sides.',
    takeaway: 'Regular n-gon  ⇒  exactly n lines of reflection symmetry',
  },
  {
    id: 'c6-sci-compass-north',
    grade: 6,
    domain: 'science',
    kind: 'Science Fact',
    title: 'A freely suspended magnet aligns with Earth’s magnetic field',
    body: 'In NCERT Class 6 Curiosity (Exploring Magnets), ancient sailors navigated oceans using lodestone needles because Earth itself behaves like a giant bar magnet pointing compasses along North–South.',
    takeaway: 'Like poles repel · Unlike poles attract · Earth guides every compass',
  },
  {
    id: 'c6-soc-dholavira-water',
    grade: 6,
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Dholavira built giant stone water reservoirs over 4,000 years ago',
    body: 'In arid Kutch (Gujarat), Harappan engineers featured in NCERT Class 6 Exploring Society channelled seasonal streams into interconnected stone reservoirs — proving how ancient urban design solved drought.',
    takeaway: 'Harappan cities combined grid streets, covered drains & rainwater storage',
  },
];

export function pickRandomDidYouKnow(
  excludeId?: string,
  domainFilter: DomainId | 'all' = 'all',
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): DidYouKnowEntry {
  const allowedGrades: GradeLevel[] =
    classTrack === 'combined'
      ? combinedGrades.length > 0
        ? combinedGrades
        : [...GRADE_LEVELS]
      : [
          classTrack === 'class6'
            ? 6
            : classTrack === 'class7'
              ? 7
              : classTrack === 'class9'
                ? 9
                : classTrack === 'class10'
                  ? 10
                  : 8,
        ];

  const domainPool =
    domainFilter === 'all'
      ? DID_YOU_KNOW_ENTRIES
      : DID_YOU_KNOW_ENTRIES.filter((entry) => entry.domain === domainFilter);

  const classPool = domainPool.filter((entry) => allowedGrades.includes(entry.grade ?? 8));
  const pool = classPool.length > 0 ? classPool : domainPool;

  const candidates =
    excludeId && pool.length > 1 ? pool.filter((entry) => entry.id !== excludeId) : pool;

  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index] ?? DID_YOU_KNOW_ENTRIES[0];
}
