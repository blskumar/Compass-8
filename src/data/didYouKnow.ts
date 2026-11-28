import { DomainId } from '../types/aptitude';

export type DidYouKnowKind = 'Aptitude Tip' | 'Science Fact' | 'History & Atlas Note';

export interface DidYouKnowEntry {
  id: string;
  domain: DomainId;
  kind: DidYouKnowKind;
  title: string;
  body: string;
  takeaway: string;
}

export const DID_YOU_KNOW_ENTRIES: DidYouKnowEntry[] = [
  {
    id: 'math-percent-symmetry',
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Percentages work in both directions',
    body: 'Because multiplication is commutative, x% of y is always identical to y% of x. Swapping the numbers turns awkward decimals into instant mental fractions.',
    takeaway: '16% of 25  =  25% of 16  =  4',
  },
  {
    id: 'math-square-ending-5',
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Square any number ending in 5 in two seconds',
    body: 'Take the leading digit n, multiply it by (n + 1), and attach 25 to the end. It works for every two- and three-digit number because (10n + 5)² = 100n(n + 1) + 25.',
    takeaway: '65²  →  6 × 7 = 42, append 25  →  4,225',
  },
  {
    id: 'math-divisibility-11',
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'The alternating-sum test for 11',
    body: 'To test whether a large number divides cleanly by 11, sum its odd-positioned digits and subtract the sum of its even-positioned digits. If the gap is 0 or a multiple of 11, it divides evenly.',
    takeaway: '9,185  →  (9 + 8) − (1 + 5) = 11  →  Divisible by 11',
  },
  {
    id: 'math-pythagorean-scaling',
    domain: 'math',
    kind: 'Aptitude Tip',
    title: 'Scale one right triangle to solve dozens',
    body: 'Most Class 8 mensuration and direction problems hide multiples of the 3-4-5 or 5-12-13 right triangles. Spot the common factor first to skip squaring large numbers.',
    takeaway: '15, 20, ?  =  5 × (3, 4, 5)  →  Hypotenuse = 25',
  },
  {
    id: 'mental-second-difference',
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Two rows of subtraction crack quadratic series',
    body: 'When a number sequence grows faster than a fixed step, write the gaps between consecutive terms and then the gaps between those gaps. A flat second row immediately reveals the next jump.',
    takeaway: '3, 6, 11, 18, 27  →  Δ₁: +3, +5, +7, +9  →  Δ₂: +2',
  },
  {
    id: 'mental-clock-angle-rule',
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Hour hands never wait for the minute hand',
    body: 'Every minute, the minute hand sweeps 6° while the hour hand creeps 0.5° forward. That 5.5° closing rate per minute lets you compute any clock angle without drawing a dial.',
    takeaway: 'Angle = |30H − 5.5M|   (e.g. 3:20 → |90 − 110| = 20°)',
  },
  {
    id: 'mental-compass-net-displacement',
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Cancel opposite walks before drawing a path',
    body: 'In multi-turn direction puzzles, pair North against South and East against West first. Only the leftover perpendicular legs determine the shortest straight-line distance.',
    takeaway: '10 km N, 6 km E, 2 km S  →  Net 8 km N & 6 km E  →  10 km',
  },
  {
    id: 'mental-mirror-alphabet',
    domain: 'mental',
    kind: 'Aptitude Tip',
    title: 'Opposite letter pairs always sum to 27',
    body: 'In reverse-alphabet cipher questions (A↔Z, B↔Y, C↔X), the position numbers of each paired letter add up to 27. Subtract any letter’s rank from 27 to decode instantly.',
    takeaway: 'G (7) ↔ T (20)   |   7 + 20 = 27',
  },
  {
    id: 'science-pascals-barrel',
    domain: 'science',
    kind: 'Science Fact',
    title: 'Blaise Pascal burst a wooden barrel with one jug of water',
    body: 'In 1646, Pascal fitted a tall, narrow tube onto a sealed oak cask. Because fluid pressure depends on column height rather than total volume, pouring a small jug down the tube split the barrel staves.',
    takeaway: 'P = F / A   &   Hydrostatic pressure rises strictly with depth',
  },
  {
    id: 'science-kaleidoscope-mirrors',
    domain: 'science',
    kind: 'Science Fact',
    title: 'Why two mirrors at 60° form exactly five images',
    body: 'Light bounces back and forth between inclined plane mirrors until rays travel parallel to both surfaces. Dividing 360° by the angle and subtracting 1 predicts every reflection.',
    takeaway: 'n = (360° / θ) − 1   →   θ = 60° yields 5 images',
  },
  {
    id: 'science-sound-in-water',
    domain: 'science',
    kind: 'Science Fact',
    title: 'Sound sprints more than four times faster underwater',
    body: 'Water molecules sit far closer together than air molecules, passing mechanical vibrations along at roughly 1,480 m/s versus 343 m/s in air—allowing whales to signal across ocean basins.',
    takeaway: 'Air ≈ 343 m/s  ·  Water ≈ 1,480 m/s  ·  Steel ≈ 5,960 m/s',
  },
  {
    id: 'science-electroplating-faraday',
    domain: 'science',
    kind: 'Science Fact',
    title: 'A thin coat of chromium protects steel from rust',
    body: 'Chromium is costly as a solid metal yet resists scratches and corrosion. Electroplating passes direct current through a salt solution so metal ions bond atom-by-atom onto bicycle rims and taps.',
    takeaway: 'Anode supplies ions  →  Cathode receives the protective layer',
  },
  {
    id: 'social-eratosthenes-earth',
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Eratosthenes measured Earth with a stick and a ratio',
    body: 'Around 240 BCE, the librarian of Alexandria noticed the noon solstice sun lit a deep well in Syene while casting a 7.2° shadow in Alexandria—1/50th of a circle—and multiplied the distance by 50.',
    takeaway: '7.2° / 360° = 1/50   →   Circumference ≈ 40,000 km',
  },
  {
    id: 'social-ist-mirzapur',
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Why Indian Standard Time sits on 82.5° East',
    body: 'India spans nearly 30° of longitude—almost two full hours of sunrise difference between Arunachal Pradesh and Gujarat. Choosing 82.5°E near Mirzapur splits the gap cleanly at +5h 30m from GMT.',
    takeaway: '82.5° × 4 min/degree  =  330 minutes  =  UTC +5:30',
  },
  {
    id: 'social-map-scale-ratio',
    domain: 'social',
    kind: 'Aptitude Tip',
    title: 'Drop five zeros to turn centimetres into kilometres',
    body: 'Because 1 kilometre equals 100,000 centimetres, reading a representative-fraction map scale like 1 : 500,000 becomes effortless: strike five zeros to see that 1 cm equals 5 km on the ground.',
    takeaway: '1 : 500,000   →   Strike 5 zeros   →   1 cm = 5 km',
  },
  {
    id: 'social-constitutional-checks',
    domain: 'social',
    kind: 'History & Atlas Note',
    title: 'Why the Indian Constitution divides power three ways',
    body: 'Adopted on 26 November 1949 and enforced on 26 January 1950, the Constitution separates the Legislature, Executive, and Judiciary so each branch can audit the others without concentrating authority.',
    takeaway: 'Law-making (Legislature) · Execution (Executive) · Review (Judiciary)',
  },
];

export function pickRandomDidYouKnow(
  excludeId?: string,
  domainFilter: DomainId | 'all' = 'all'
): DidYouKnowEntry {
  const pool =
    domainFilter === 'all'
      ? DID_YOU_KNOW_ENTRIES
      : DID_YOU_KNOW_ENTRIES.filter((entry) => entry.domain === domainFilter);

  const candidates =
    excludeId && pool.length > 1 ? pool.filter((entry) => entry.id !== excludeId) : pool;

  const index = Math.floor(Math.random() * candidates.length);
  return candidates[index] ?? DID_YOU_KNOW_ENTRIES[0];
}
