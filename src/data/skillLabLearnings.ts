import { ClassTrackId, DomainId, GradeLevel } from '../types/aptitude';
import { GRADE_LEVELS } from './syllabusCatalog';

export interface SkillLabLearningItem {
  id: string;
  grade?: GradeLevel;
  domain: DomainId;
  topic: string;
  title: string;
  difficulty: 'Core' | 'Challenging';
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  keyLearning: string;
  hint: string;
  reasoningSteps: string[];
}

export function getTargetLearningsForMinutes(focusMinutes: number): number {
  if (focusMinutes <= 15) return 12;
  if (focusMinutes <= 25) return 20;
  return 34;
}

export const SKILL_LAB_LEARNINGS: SkillLabLearningItem[] = [
  // =========================================================================
  // MATHEMATICS (8 curated core + challenging applied learnings)
  // =========================================================================
  {
    id: 'learn-math-ratio-invariant',
    domain: 'math',
    topic: 'Ratio & Proportion',
    title: 'Constant Quantity Anchor in Mixture Shifts',
    difficulty: 'Challenging',
    prompt:
      'A 56-litre alloy solution has Zinc and Copper in the ratio 3 : 5. How many litres of Copper must be added so the ratio becomes 3 : 7?',
    options: ['10 litres', '14 litres', '16 litres', '21 litres'],
    correctIndex: 1,
    keyLearning:
      'When only one component is added to a mixture, anchor on the unchanged component to lock the value of 1 ratio part.',
    hint: 'Zinc stays unchanged at 3 parts both before and after adding Copper.',
    reasoningSteps: [
      'Initial parts = 3 + 5 = 8 parts, so 1 part = 56 ÷ 8 = 7 litres.',
      'Zinc stays fixed at 3 parts (21 L), while Copper grows from 5 parts to 7 parts.',
      'Extra Copper needed = (7 − 5) × 7 = 14 litres.',
    ],
  },
  {
    id: 'learn-math-succ-pct',
    domain: 'math',
    topic: 'Percentages & Profit-Loss',
    title: 'Successive Markup & Discount Net Change',
    difficulty: 'Challenging',
    prompt:
      'A merchant marks goods 50% above cost price and allows a 20% discount on the marked price. What is the net profit percentage?',
    options: ['20% profit', '25% profit', '30% profit', '15% profit'],
    correctIndex: 0,
    keyLearning:
      'Markup +a% followed by discount −b% yields net % = a − b − (a × b)/100, never simply a − b.',
    hint: 'Test with Cost Price = ₹100: Marked Price = ₹150, then subtract 20% of ₹150.',
    reasoningSteps: [
      'Assume CP = ₹100 ⇒ Marked Price = ₹150.',
      '20% discount on ₹150 = ₹30, giving Selling Price = ₹120.',
      'Net gain = ₹120 − ₹100 = 20% profit (formula: 50 − 20 − 10 = 20%).',
    ],
  },
  {
    id: 'learn-math-ci-diff',
    domain: 'math',
    topic: 'Percentages & Profit-Loss',
    title: 'Compound vs Simple Interest Gap in Year 2',
    difficulty: 'Core',
    prompt:
      'At 12% per annum on ₹5,000, how much more interest does annual compounding earn in Year 2 compared to Year 1?',
    options: ['₹60', '₹72', '₹120', '₹600'],
    correctIndex: 1,
    keyLearning:
      'In annual compounding, the extra Year-2 interest is simply r% of Year-1 interest.',
    hint: 'Find Year-1 interest (12% of ₹5,000 = ₹600), then take 12% of ₹600.',
    reasoningSteps: [
      'Year-1 interest = 12% of ₹5,000 = ₹600.',
      'Year-2 earns 12% on the ₹5,000 principal plus 12% on Year-1’s ₹600 interest.',
      'Extra interest = 12% of ₹600 = ₹72.',
    ],
  },
  {
    id: 'learn-math-linear-both',
    domain: 'math',
    topic: 'Linear Equations',
    title: 'Balancing Variables on Both Sides',
    difficulty: 'Core',
    prompt:
      'Seven times a number minus 9 equals four times the same number plus 18. What is the number?',
    options: ['7', '8', '9', '11'],
    correctIndex: 2,
    keyLearning:
      'For ax + b = cx + d, group coefficients immediately: x = (d − b) ÷ (a − c).',
    hint: 'Translate into 7x − 9 = 4x + 18 and collect x terms on the left.',
    reasoningSteps: [
      'Write the equation: 7x − 9 = 4x + 18.',
      'Subtract 4x from both sides: 3x − 9 = 18.',
      'Add 9: 3x = 27 ⇒ x = 9.',
    ],
  },
  {
    id: 'learn-math-alg-identity',
    domain: 'math',
    topic: 'Algebraic Identities',
    title: 'Difference of Squares Mental Shortcut',
    difficulty: 'Core',
    prompt: 'Without multiplying 104 × 104, evaluate 104² − 96² mentally.',
    options: ['800', '1,600', '1,200', '1,664'],
    correctIndex: 1,
    keyLearning:
      'Factoring a² − b² into (a + b)(a − b) turns heavy squaring into a 2-second mental product.',
    hint: 'Use a = 104, b = 96 in (a + b)(a − b).',
    reasoningSteps: [
      'Sum: 104 + 96 = 200.',
      'Difference: 104 − 96 = 8.',
      'Multiply: 200 × 8 = 1,600.',
    ],
  },
  {
    id: 'learn-math-mensuration-scale',
    domain: 'math',
    topic: 'Mensuration & Geometry',
    title: 'Area & Volume Scaling Law',
    difficulty: 'Challenging',
    prompt:
      'If both the radius and height of a right circular cylinder are doubled, how many times larger does its volume become?',
    options: ['2 times', '4 times', '6 times', '8 times'],
    correctIndex: 3,
    keyLearning:
      'Scaling all 3D linear dimensions by factor k multiplies perimeter by k, area by k², and volume by k³.',
    hint: 'Volume of a cylinder is πr²h: substitute 2r for r and 2h for h.',
    reasoningSteps: [
      'Original volume V = πr²h.',
      'New volume = π(2r)²(2h) = π(4r²)(2h) = 8πr²h.',
      'Volume increases by 2³ = 8 times.',
    ],
  },
  {
    id: 'learn-math-train-bridge',
    domain: 'math',
    topic: 'Speed, Distance & Time',
    title: 'Train Crossing Platform Total Path',
    difficulty: 'Challenging',
    prompt:
      'A 140 m train travels at 72 km/h. How many seconds does it take to completely cross a 220 m platform?',
    options: ['11 seconds', '16 seconds', '18 seconds', '20 seconds'],
    correctIndex: 2,
    keyLearning:
      'Multiply km/h by 5/18 to get m/s (72 km/h = 20 m/s), and add Train + Platform lengths.',
    hint: '72 km/h equals 20 m/s; total distance is 140 + 220 m.',
    reasoningSteps: [
      'Convert speed: 72 × (5/18) = 20 m/s.',
      'Total distance to clear platform = 140 + 220 = 360 m.',
      'Time = 360 ÷ 20 = 18 seconds.',
    ],
  },
  {
    id: 'learn-math-pie-sector',
    domain: 'math',
    topic: 'Data Interpretation',
    title: 'Converting Pie Angles to Shares',
    difficulty: 'Core',
    prompt:
      'In a school survey of 540 students, the "Robotics Club" sector covers 60° on the pie chart. How many students chose Robotics?',
    options: ['60 students', '90 students', '108 students', '135 students'],
    correctIndex: 1,
    keyLearning:
      'Every pie sector angle represents the fraction (Angle ÷ 360°) of the total survey count.',
    hint: 'Simplify 60° / 360° into a unit fraction first.',
    reasoningSteps: [
      'Fraction of circle = 60° ÷ 360° = 1/6.',
      'Count = (1/6) × 540 = 90 students.',
    ],
  },

  // =========================================================================
  // MENTAL ABILITY (8 curated learnings)
  // =========================================================================
  {
    id: 'learn-mental-second-diff',
    domain: 'mental',
    topic: 'Number Series',
    title: 'Constant Second-Difference Law (Δ₂)',
    difficulty: 'Core',
    prompt: 'Find the missing next term in the series: 4, 7, 13, 22, 34, ?',
    options: ['46', '49', '51', '52'],
    correctIndex: 1,
    keyLearning:
      'When Layer-1 gaps grow steadily (+3, +6, +9, +12), Layer-2 (Δ₂) is constant and predicts the next gap immediately.',
    hint: 'Compute gaps between adjacent pairs: +3, +6, +9, +12...',
    reasoningSteps: [
      'Layer-1 gaps: +3, +6, +9, +12.',
      'Layer-2 constant difference is Δ₂ = +3, so next gap is 12 + 3 = +15.',
      'Next term = 34 + 15 = 49.',
    ],
  },
  {
    id: 'learn-mental-double-offset',
    domain: 'mental',
    topic: 'Number Series',
    title: 'Doubling-Plus-Offset Recurrence',
    difficulty: 'Challenging',
    prompt: 'What replaces the question mark: 3, 8, 18, 38, 78, ?',
    options: ['148', '156', '158', '160'],
    correctIndex: 2,
    keyLearning:
      'When numbers roughly double each step, test Tₙ₊₁ = 2·Tₙ + k or check doubling Layer-1 gaps.',
    hint: 'Compare 2 × 3 vs 8, 2 × 8 vs 18, and 2 × 18 vs 38.',
    reasoningSteps: [
      'Observe the rule: 2×3 + 2 = 8, 2×8 + 2 = 18, 2×18 + 2 = 38, 2×38 + 2 = 78.',
      'Apply to 78: 2 × 78 + 2 = 156 + 2 = 158.',
    ],
  },
  {
    id: 'learn-mental-direction-cancel',
    domain: 'mental',
    topic: 'Direction Sense',
    title: 'Axis Cancellation & Right-Triangle Shortcut',
    difficulty: 'Challenging',
    prompt:
      'A cyclist rides 14 km East, turns left for 12 km North, turns left for 9 km West. How far is the cyclist from the start in a straight line?',
    options: ['13 km', '17 km', '23 km', '15 km'],
    correctIndex: 0,
    keyLearning:
      'Cancel opposite North–South and East–West moves first, then apply Pythagoras on the net perpendicular legs.',
    hint: 'Net East = 14 − 9 = 5 km; North = 12 km.',
    reasoningSteps: [
      'Horizontal net displacement = 14 km East − 9 km West = 5 km East.',
      'Vertical net displacement = 12 km North.',
      'Straight-line distance = √(5² + 12²) = √169 = 13 km.',
    ],
  },
  {
    id: 'learn-mental-clock-angle',
    domain: 'mental',
    topic: 'Clocks & Spatial Reasoning',
    title: 'Relative Angular Speed of Clock Hands',
    difficulty: 'Challenging',
    prompt:
      'What is the smaller angle between the hour and minute hands of a clock at 4:20?',
    options: ['0°', '10°', '20°', '15°'],
    correctIndex: 1,
    keyLearning:
      'Because the hour hand advances 0.5° per minute, clock-hand angle is |30H − 5.5M|°, never frozen on the hour mark.',
    hint: 'At 4:20, the minute hand is on 4 (120°), while the hour hand crept past 4.',
    reasoningSteps: [
      'Minute hand position = 20 × 6° = 120°.',
      'Hour hand position = 4 × 30° + 20 × 0.5° = 120° + 10° = 130°.',
      'Angle between them = 130° − 120° = 10°.',
    ],
  },
  {
    id: 'learn-mental-cipher-prog',
    domain: 'mental',
    topic: 'Coding & Decoding',
    title: 'Progressive Alphabet Shifts (+1, +2, +3, +4)',
    difficulty: 'Challenging',
    prompt:
      'In a variable cipher, "PLAN" is coded as "QNDR". Following the same letter-by-letter pattern, how is "TASK" coded?',
    options: ['UBVO', 'UCVO', 'UCVP', 'UBTO'],
    correctIndex: 1,
    keyLearning:
      'Always verify at least three letters in a cipher word to catch +1, +2, +3, +4 progressive shifts.',
    hint: 'Compare letter shifts step by step: P→Q (+1), L→N (+2), A→D (+3), N→R (+4).',
    reasoningSteps: [
      'Inspect PLAN → QNDR: P(+1)=Q, L(+2)=N, A(+3)=D, N(+4)=R.',
      'Apply the exact +1, +2, +3, +4 shift sequence to TASK:',
      'T(+1)=U, A(+2)=C, S(+3)=V, K(+4)=O → UCVO.',
    ],
  },
  {
    id: 'learn-mental-syllogism',
    domain: 'mental',
    topic: 'Syllogisms & Deduction',
    title: 'Containment Boundaries in "All" Rules',
    difficulty: 'Core',
    prompt:
      'Premises: (1) All prime numbers greater than 2 are odd. (2) No even number is odd. Which conclusion MUST hold?',
    options: [
      'All odd numbers are prime',
      'No prime greater than 2 is even',
      'Some even numbers are greater than 2 and odd',
      '2 is an odd prime',
    ],
    correctIndex: 1,
    keyLearning:
      'In Venn logic, "All A are B" and "No B is C" strictly guarantees "No A is C" by complete separation.',
    hint: 'Place the "Primes > 2" circle inside "Odd", completely separate from "Even".',
    reasoningSteps: [
      'All primes > 2 lie inside the Odd circle.',
      'The Even circle has zero overlap with Odd.',
      'Therefore no prime > 2 can ever be even.',
    ],
  },
  {
    id: 'learn-mental-ranking',
    domain: 'mental',
    topic: 'Ranking & Order Logic',
    title: 'Double-Count Correction in Line Ranks',
    difficulty: 'Core',
    prompt:
      'In a single queue of students, Ananya is 9th from the front and 14th from the back. How many students are in the queue?',
    options: ['21', '22', '23', '24'],
    correctIndex: 1,
    keyLearning:
      'Adding front rank + back rank counts the person twice, so Total = Front + Back − 1.',
    hint: 'Add 9 + 14, then subtract 1 because Ananya was counted from both ends.',
    reasoningSteps: [
      'Students ahead of Ananya = 8; students behind Ananya = 13.',
      'Total = 9 + 14 − 1 = 22 students.',
    ],
  },
  {
    id: 'learn-mental-shadow',
    domain: 'mental',
    topic: 'Direction Sense',
    title: 'Solar Shadow Orientation Rule',
    difficulty: 'Core',
    prompt:
      'At sunrise, Kabir stands facing due North. Toward which direction does his shadow fall?',
    options: ['East', 'West', 'North', 'South'],
    correctIndex: 1,
    keyLearning:
      'At sunrise the Sun is East so shadows always point West; at sunset the Sun is West so shadows point East—regardless of which way you face.',
    hint: 'Shadows always fall directly opposite the Sun’s position in the sky.',
    reasoningSteps: [
      'At sunrise, the Sun is in the East.',
      'Light travels East-to-West, casting shadows toward the West.',
    ],
  },

  // =========================================================================
  // SCIENCE (8 curated learnings)
  // =========================================================================
  {
    id: 'learn-sci-pressure-scale',
    domain: 'science',
    topic: 'Force & Pressure',
    title: 'Simultaneous Force & Area Scaling',
    difficulty: 'Challenging',
    prompt:
      'A wooden crate exerts 16 kPa of pressure on the floor. If you double the weight on top and rest it on half the contact area, what is the new pressure?',
    options: ['16 kPa', '32 kPa', '48 kPa', '64 kPa'],
    correctIndex: 3,
    keyLearning:
      'Because P = F / A, doubling Force (×2) and halving Area (÷2) multiplies pressure by 2 ÷ 0.5 = 4×.',
    hint: 'Track numerator ×2 and denominator ×0.5 inside P = F ÷ A.',
    reasoningSteps: [
      'Doubling Force multiplies P by 2 (16 → 32 kPa).',
      'Halving Area multiplies P by another 2 (32 → 64 kPa).',
      'Total pressure = 4 × 16 = 64 kPa.',
    ],
  },
  {
    id: 'learn-sci-liquid-depth',
    domain: 'science',
    topic: 'Force & Pressure',
    title: 'Hydrostatic Pressure & Depth',
    difficulty: 'Core',
    prompt:
      'Three identical holes are punched vertically along a water tank at 20 cm, 50 cm, and 80 cm below the water surface. From which hole does water shoot furthest horizontally?',
    options: [
      'The 20 cm hole',
      'The 50 cm hole',
      'The 80 cm hole',
      'All three travel equal distance',
    ],
    correctIndex: 2,
    keyLearning:
      'Liquid pressure depends directly on depth below the free surface, pushing deeper jets out fastest.',
    hint: 'More water column weight sits above the deepest hole.',
    reasoningSteps: [
      'Liquid pressure P increases linearly with depth h.',
      'At 80 cm depth, pressure is highest, giving the deepest water jet the greatest horizontal range.',
    ],
  },
  {
    id: 'learn-sci-mirror-normal',
    domain: 'science',
    topic: 'Light & Reflection',
    title: 'Surface Angle vs Normal Angle Trap',
    difficulty: 'Core',
    prompt:
      'A light ray strikes a flat mirror making a 32° angle with the mirror surface itself. What is the angle of reflection?',
    options: ['32°', '58°', '64°', '116°'],
    correctIndex: 1,
    keyLearning:
      'Incidence and reflection angles are always measured from the perpendicular normal (90° − surface angle).',
    hint: 'Subtract 32° from 90° to find the angle of incidence first.',
    reasoningSteps: [
      'Normal is at 90° to the mirror surface.',
      '∠i = 90° − 32° = 58°.',
      'By Law of Reflection, ∠r = ∠i = 58°.',
    ],
  },
  {
    id: 'learn-sci-two-mirrors',
    domain: 'science',
    topic: 'Light & Reflection',
    title: 'Multiple Reflections in Hinged Mirrors',
    difficulty: 'Challenging',
    prompt:
      'Two plane mirrors are set at 45° to each other in an optics periscope test. How many images of a candle between them appear?',
    options: ['6 images', '7 images', '8 images', '9 images'],
    correctIndex: 1,
    keyLearning:
      'For hinged mirrors at angle θ, n = (360° / θ) − 1 distinct images form.',
    hint: 'Divide 360° by 45°, then subtract 1.',
    reasoningSteps: [
      '360° ÷ 45° = 8 (an even integer).',
      'Number of distinct images = 8 − 1 = 7 images.',
    ],
  },
  {
    id: 'learn-sci-sound-pitch',
    domain: 'science',
    topic: 'Sound & Frequency',
    title: 'Frequency vs Amplitude Separation',
    difficulty: 'Core',
    prompt:
      'A violinist plucks a string with twice the force (amplitude) without changing its vibrating length or tension (frequency). How does the sound change?',
    options: [
      'Higher pitch and louder',
      'Same pitch, 4× louder energy',
      'Twice the pitch, same loudness',
      'Lower pitch and softer',
    ],
    correctIndex: 1,
    keyLearning:
      'Frequency controls pitch (shrillness), while Amplitude² controls loudness—plucking harder makes it louder at the same musical note.',
    hint: 'Frequency stays constant so pitch does not change; check what amplitude controls.',
    reasoningSteps: [
      'Unchanged vibrating length & tension keep frequency constant → same pitch.',
      'Doubling amplitude increases sound intensity by 2² = 4× → louder sound.',
    ],
  },
  {
    id: 'learn-sci-electroplating',
    domain: 'science',
    topic: 'Chemical Effects of Current',
    title: 'Cathode & Anode Polarity in Electroplating',
    difficulty: 'Core',
    prompt:
      'To electroplate an iron key with a uniform layer of copper using copper sulphate solution, how must the iron key be connected?',
    options: [
      'To the positive terminal (Anode)',
      'To the negative terminal (Cathode)',
      'To an AC mains socket',
      'In pure distilled water with no battery',
    ],
    correctIndex: 1,
    keyLearning:
      'Positive metal ions (Cu²⁺) migrate toward the negative electrode (Cathode), depositing onto the target object.',
    hint: 'Opposite charges attract: positively charged copper ions move toward the negative terminal.',
    reasoningSteps: [
      'Dissolved CuSO₄ splits into Cu²⁺ cations and SO₄²⁻ anions.',
      'Positive Cu²⁺ ions are attracted to the negative Cathode, plating the iron key.',
    ],
  },
  {
    id: 'learn-sci-friction-order',
    domain: 'science',
    topic: 'Friction & Motion',
    title: 'Why Ball Bearings Cut Mechanical Wear',
    difficulty: 'Core',
    prompt:
      'Which friction ranking from greatest to smallest explains why steel ball bearings are placed inside bicycle wheel hubs?',
    options: [
      'Rolling > Sliding > Static',
      'Sliding > Rolling > Static',
      'Static > Sliding > Rolling',
      'Rolling > Static > Sliding',
    ],
    correctIndex: 2,
    keyLearning:
      'Static friction > Sliding friction > Rolling friction; bearings replace high sliding drag with low rolling drag.',
    hint: 'Think whether pushing a crate from rest is harder than keeping it rolling on wheels.',
    reasoningSteps: [
      'Starting motion overcomes maximum Static friction.',
      'Sliding friction is slightly lower once moving.',
      'Rolling friction is dramatically smaller than both, saving energy.',
    ],
  },
  {
    id: 'learn-sci-rhizobium',
    domain: 'science',
    topic: 'Cells & Microorganisms',
    title: 'Symbiotic Nitrogen Fixation',
    difficulty: 'Core',
    prompt:
      'Why do farmers rotate wheat or rice crops with pulses (peas, lentils) to restore soil fertility naturally?',
    options: [
      'Pulse roots absorb extra oxygen',
      'Rhizobium bacteria in legume root nodules convert N₂ gas into usable nitrates',
      'Legumes generate photosynthesis in darkness',
      'Pulse leaves block all weeds from germinating',
    ],
    correctIndex: 1,
    keyLearning:
      'Plants cannot use atmospheric N₂ directly; Rhizobium bacteria in legume root nodules fix N₂ into soluble nitrogen compounds.',
    hint: 'Remember the symbiotic bacterium living inside legume root nodules.',
    reasoningSteps: [
      'Air is 78% nitrogen (N₂), which crops cannot absorb directly.',
      'Rhizobium bacteria convert atmospheric nitrogen into soil nitrates shared with future crops.',
    ],
  },

  // =========================================================================
  // SOCIAL STUDIES (8 curated learnings)
  // =========================================================================
  {
    id: 'learn-soc-opposite-hemispheres',
    domain: 'social',
    topic: 'Longitude & Time Zones',
    title: 'Crossing 0° GMT Across Hemispheres',
    difficulty: 'Challenging',
    prompt:
      'How much ahead in solar time is Tokyo (135°E) compared to New York (75°W)?',
    options: ['4 hours', '10 hours', '14 hours', '15 hours'],
    correctIndex: 2,
    keyLearning:
      'When two longitudes lie on opposite sides of 0° GMT, add their degrees before dividing by 15°/hour.',
    hint: 'Add 75° (West of 0°) + 135° (East of 0°) = 210° total span.',
    reasoningSteps: [
      'Total longitude separation across Greenwich = 75° + 135° = 210°.',
      'Convert at 15° per hour: 210° ÷ 15° = 14 hours ahead.',
    ],
  },
  {
    id: 'learn-soc-ist-offset',
    domain: 'social',
    topic: 'Longitude & Time Zones',
    title: 'Why India Uses 82.5°E (IST)',
    difficulty: 'Core',
    prompt:
      'When a cricket match begins at 10:30 AM GMT in London (0°), what time is it on clocks across India (IST 82.5°E)?',
    options: ['3:30 PM', '4:00 PM', '4:30 PM', '5:00 AM'],
    correctIndex: 1,
    keyLearning:
      '82.5° × 4 min/degree = 330 minutes = +5 hours 30 minutes ahead of GMT.',
    hint: 'Add 5 hours 30 minutes to 10:30 AM (East Gain Add).',
    reasoningSteps: [
      '82.5° East is 82.5 × 4 = 330 min (+5h 30m) ahead of Greenwich.',
      '10:30 AM + 5h 30m = 4:00 PM IST.',
    ],
  },
  {
    id: 'learn-soc-map-scale',
    domain: 'social',
    topic: 'Map Scale & Resources',
    title: 'Large-Scale vs Small-Scale Map Precision',
    difficulty: 'Core',
    prompt:
      'Two districts sit 8 cm apart on a 1 : 50,000 map. What is the real ground distance between them?',
    options: ['0.4 km', '4 km', '40 km', '400 m'],
    correctIndex: 1,
    keyLearning:
      'Multiply map cm by the scale denominator and divide by 100,000 (1 km = 100,000 cm).',
    hint: '8 × 50,000 = 400,000 cm; divide by 100,000.',
    reasoningSteps: [
      'Ground cm = 8 × 50,000 = 400,000 cm.',
      'Convert to km: 400,000 ÷ 100,000 = 4 km.',
    ],
  },
  {
    id: 'learn-soc-scale-compare',
    domain: 'social',
    topic: 'Map Scale & Resources',
    title: 'Comparing Map Scale Fractions',
    difficulty: 'Challenging',
    prompt:
      'Which map shows finer street-level detail of a neighbourhood?',
    options: [
      '1 : 1,000,000 atlas map',
      '1 : 250,000 regional map',
      '1 : 50,000 district map',
      '1 : 10,000 town plan',
    ],
    correctIndex: 3,
    keyLearning:
      'A smaller scale denominator represents a larger fraction (1/10,000 > 1/1,000,000), showing greater local detail.',
    hint: 'Compare fractions: which is larger, 1/10,000 or 1/250,000?',
    reasoningSteps: [
      '1 cm represents only 100 m on a 1 : 10,000 map, versus 10 km on 1 : 1,000,000.',
      'Smallest denominator = largest scale = richest local detail.',
    ],
  },
  {
    id: 'learn-soc-pop-density',
    domain: 'social',
    topic: 'Resource & Demographic Data',
    title: 'Normalizing Population by Land Area',
    difficulty: 'Core',
    prompt:
      'Region X has 640,000 residents on 1,600 km²; Region Y has 450,000 residents on 900 km². Which region is more densely populated?',
    options: [
      'Region X (400 /km²)',
      'Region Y (500 /km²)',
      'Both have equal density',
      'Cannot tell without birth rate',
    ],
    correctIndex: 1,
    keyLearning:
      'Total population alone misleads—always compute Density = Population ÷ Area before comparing crowding.',
    hint: 'Divide 640,000 ÷ 1,600 and compare with 450,000 ÷ 900.',
    reasoningSteps: [
      'Region X density = 640,000 ÷ 1,600 = 400 persons/km².',
      'Region Y density = 450,000 ÷ 900 = 500 persons/km².',
      'Region Y is denser even though its total population is smaller.',
    ],
  },
  {
    id: 'learn-soc-civics-review',
    domain: 'social',
    topic: 'Constitutional Civics',
    title: 'Separation of Constitutional Powers',
    difficulty: 'Core',
    prompt:
      'If Parliament passes a statute that restricts a citizen’s Fundamental Rights arbitrarily, which organ holds authority to strike it down?',
    options: [
      'The Union Cabinet',
      'The Independent Judiciary',
      'The District Collector',
      'The Election Commission',
    ],
    correctIndex: 1,
    keyLearning:
      'Judicial Review allows the independent Judiciary (High Courts and Supreme Court) to invalidate laws violating the Constitution.',
    hint: 'Think which branch interprets the Constitution and protects Fundamental Rights.',
    reasoningSteps: [
      'Legislature makes laws; Executive implements them.',
      'The independent Judiciary reviews constitutionality and protects Fundamental Rights.',
    ],
  },
  {
    id: 'learn-soc-land-revenue',
    domain: 'social',
    topic: 'Historical Timelines & Cause-Effect',
    title: 'Colonial Land Revenue Systems Contrast',
    difficulty: 'Challenging',
    prompt:
      'Which colonial revenue system fixed permanent tax assessments through hereditary zamindars in Bengal (1793)?',
    options: [
      'Ryotwari System',
      'Mahalwari System',
      'Permanent Settlement',
      'Subsidiary Alliance',
    ],
    correctIndex: 2,
    keyLearning:
      'Permanent Settlement (1793) collected via zamindars; Ryotwari collected directly from cultivators (ryots); Mahalwari collected via village estates (mahals).',
    hint: 'Lord Cornwallis introduced this 1793 Bengal assessment using zamindars.',
    reasoningSteps: [
      'Permanent Settlement (1793): fixed revenue collected by zamindars.',
      'Ryotwari: direct assessment on individual cultivators; Mahalwari: village-level collection.',
    ],
  },
  {
    id: 'learn-soc-chronology',
    domain: 'social',
    topic: 'Historical Timelines & Cause-Effect',
    title: '19th-Century Reform & Revolt Chronology',
    difficulty: 'Challenging',
    prompt:
      'Which chronological sequence correctly orders these milestone events from earliest to latest?',
    options: [
      'Indigo Revolt → Permanent Settlement → Revolt of 1857',
      'Permanent Settlement → Revolt of 1857 → Indigo Revolt',
      'Revolt of 1857 → Permanent Settlement → Indigo Revolt',
      'Permanent Settlement → Indigo Revolt → Revolt of 1857',
    ],
    correctIndex: 1,
    keyLearning:
      'Anchor key dates: Permanent Settlement (1793) → Revolt of 1857 → Indigo Revolt (1859).',
    hint: 'The 1793 Bengal settlement came more than half a century before 1857.',
    reasoningSteps: [
      'Permanent Settlement was enacted in 1793.',
      'The Great Revolt broke out in 1857, followed closely by the Indigo Revolt in 1859–60.',
    ],
  },
];

export const MULTI_CLASS_SKILL_LAB_LEARNINGS: SkillLabLearningItem[] = [
  // ==================== CLASS 7 ====================
  {
    id: 'learn-c7-math-eq',
    grade: 7,
    domain: 'math',
    topic: 'Simple Equations',
    title: 'Reverse-Order Equation Balancing',
    difficulty: 'Core',
    prompt: 'If 5 times a number increased by 9 equals 54, what is the number?',
    options: ['7', '9', '11', '12'],
    correctIndex: 1,
    keyLearning: 'Isolate the variable in reverse order: undo +9 first (54 − 9 = 45), then divide by 5 to get 9.',
    hint: 'Write 5x + 9 = 54 and subtract 9 from both sides first.',
    reasoningSteps: [
      'Translate sentence: 5x + 9 = 54.',
      'Subtract 9: 5x = 45.',
      'Divide by 5: x = 9.',
    ],
  },
  {
    id: 'learn-c7-math-tri',
    grade: 7,
    domain: 'math',
    topic: 'Triangles & Angle Properties',
    title: 'Exterior Angle Shortcut in Triangles',
    difficulty: 'Challenging',
    prompt:
      'An exterior angle of a triangle measures 125°. If one of the two interior opposite angles is 58°, what is the other interior opposite angle?',
    options: ['55°', '67°', '72°', '122°'],
    correctIndex: 1,
    keyLearning: 'Exterior Angle = Sum of two interior opposite angles, saving you from finding the 3rd linear-pair angle first.',
    hint: 'Subtract 58° directly from 125°.',
    reasoningSteps: [
      'By Exterior Angle Property: 125° = 58° + unknown angle.',
      'Unknown angle = 125° − 58° = 67°.',
    ],
  },
  {
    id: 'learn-c7-mental-seq',
    grade: 7,
    domain: 'mental',
    topic: 'Arithmetic Pattern Series',
    title: 'Constant-Step Difference Check',
    difficulty: 'Core',
    prompt: 'Find the missing term in the arithmetic pattern: 14, 21, 28, 35, ?, 49',
    options: ['40', '42', '43', '44'],
    correctIndex: 1,
    keyLearning: 'Verify the common difference across two pairs (+7) before predicting the missing middle term.',
    hint: 'Each consecutive number rises by +7.',
    reasoningSteps: [
      'Check gaps: 21 − 14 = +7, 28 − 21 = +7, 35 − 28 = +7.',
      'Missing term = 35 + 7 = 42 (and 42 + 7 = 49 confirms).',
    ],
  },
  {
    id: 'learn-c7-mental-dir',
    grade: 7,
    domain: 'mental',
    topic: 'Cardinal Direction Sense',
    title: '90° Clockwise Turn Mapping',
    difficulty: 'Core',
    prompt:
      'A cyclist rides North, turns right at a junction, rides 200 m, and turns right again. Which direction is she facing now?',
    options: ['East', 'West', 'South', 'North'],
    correctIndex: 2,
    keyLearning: 'Two consecutive right (90° clockwise) turns always reverse your starting direction (North → East → South).',
    hint: 'From North, one right turn faces East; a second right turn faces South.',
    reasoningSteps: [
      'Start facing North.',
      'First right turn (+90° CW) → East.',
      'Second right turn (+90° CW) → South.',
    ],
  },
  {
    id: 'learn-c7-sci-heat',
    grade: 7,
    domain: 'science',
    topic: 'Heat & Temperature Scales',
    title: 'Convection & Coastal Sea Breeze',
    difficulty: 'Core',
    prompt:
      'During sunny afternoons along a coast, why does cool breeze blow from the sea toward the land?',
    options: [
      'Land heats faster than water, causing warm land air to rise and cooler sea air to rush inward',
      'Sea water boils faster and pushes air inland',
      'Cold air sinks over the sea and warms the ocean surface',
      'Land cools faster during noon than sea water',
    ],
    correctIndex: 0,
    keyLearning: 'Land warms quicker than water by day: rising warm air over land drops pressure, pulling cool sea air onshore.',
    hint: 'Compare specific heat capacity: soil/land warms up faster under noon sunlight than sea water.',
    reasoningSteps: [
      'Land heats up faster than ocean water during daytime.',
      'Air above warm land becomes less dense and rises.',
      'Cooler, denser air over the sea flows inland to take its place (sea breeze).',
    ],
  },
  {
    id: 'learn-c7-sci-acid',
    grade: 7,
    domain: 'science',
    topic: 'Acids, Bases & Indicators',
    title: 'Neutralization & Turmeric Indicator Test',
    difficulty: 'Challenging',
    prompt:
      'A yellow turmeric paper strip turns reddish-brown when dipped in Solution X. Adding excess lemon juice turns it yellow again. What is Solution X?',
    options: ['A basic (alkaline) solution like soap water', 'Strong vinegar', 'Distilled water', 'Salt brine'],
    correctIndex: 0,
    keyLearning: 'Turmeric turns reddish-brown only in bases and snaps back to yellow once neutralized by an acid.',
    hint: 'Remember: turmeric + base = reddish-brown; acid restores yellow.',
    reasoningSteps: [
      'Turmeric stays yellow in neutral and acidic solutions.',
      'Reddish-brown colour proves Solution X is basic.',
      'Lemon juice (citric acid) neutralizes the base, restoring yellow.',
    ],
  },
  {
    id: 'learn-c7-soc-state',
    grade: 7,
    domain: 'social',
    topic: 'State Government & Equality',
    title: 'Majority Formation in State Assemblies',
    difficulty: 'Core',
    prompt:
      'A State Legislative Assembly has 120 elected seats. How many MLAs must a party or coalition hold at minimum to form a simple majority government?',
    options: ['60 MLAs', '61 MLAs', '75 MLAs', '41 MLAs'],
    correctIndex: 1,
    keyLearning: 'Simple majority requires strictly MORE than half of total seats: (Total ÷ 2) + 1.',
    hint: 'Half of 120 is 60 — a tie is not a majority.',
    reasoningSteps: [
      'Half of 120 seats = 60 seats.',
      'Minimum majority = 60 + 1 = 61 MLAs.',
    ],
  },
  {
    id: 'learn-c7-soc-atmo',
    grade: 7,
    domain: 'social',
    topic: 'Earth Interior & Atmosphere',
    title: 'Troposphere Weather Layer Rule',
    difficulty: 'Core',
    prompt:
      'Which layer of Earth’s atmosphere contains almost all clouds, rainfall, and storms, and where does the protective ozone layer sit?',
    options: [
      'Weather in Troposphere; Ozone in Stratosphere',
      'Weather in Stratosphere; Ozone in Troposphere',
      'Weather in Thermosphere; Ozone in Mesosphere',
      'Both occur exclusively in the Exosphere',
    ],
    correctIndex: 0,
    keyLearning: 'Troposphere (~13 km) hosts weather; Stratosphere right above it houses the UV-absorbing ozone layer.',
    hint: 'Airliners climb into the lower Stratosphere to cruise smoothly above Troposphere clouds.',
    reasoningSteps: [
      'Troposphere is the lowest atmospheric layer containing nearly all water vapour and weather.',
      'Stratosphere lies just above it and contains the ozone layer.',
    ],
  },

  // ==================== CLASS 9 ====================
  {
    id: 'learn-c9-math-poly',
    grade: 9,
    domain: 'math',
    topic: 'Polynomials & Factorisation',
    title: 'Remainder & Factor Theorem Speed Check',
    difficulty: 'Challenging',
    prompt: 'What is the remainder when polynomial P(x) = x³ − 4x² + 5x − 2 is divided by (x − 2)?',
    options: ['0', '2', '4', '−2'],
    correctIndex: 0,
    keyLearning: 'By Remainder Theorem, dividing P(x) by (x − a) gives remainder P(a) directly without long division.',
    hint: 'Evaluate P(2) by substituting x = 2 into x³ − 4x² + 5x − 2.',
    reasoningSteps: [
      'Set divisor x − 2 = 0 ⇒ x = 2.',
      'Compute P(2) = 2³ − 4(2²) + 5(2) − 2 = 8 − 16 + 10 − 2 = 0.',
      'Remainder = 0 (so x − 2 is a factor of P(x)).',
    ],
  },
  {
    id: 'learn-c9-math-heron',
    grade: 9,
    domain: 'math',
    topic: "Heron's Formula & Triangles",
    title: 'Heron’s Formula Triangle Area',
    difficulty: 'Core',
    prompt: 'A triangular garden plot has sides 13 m, 14 m, and 15 m. Using Heron’s formula, what is its area?',
    options: ['84 m²', '91 m²', '78 m²', '105 m²'],
    correctIndex: 0,
    keyLearning: 'Compute semi-perimeter s = (a+b+c)/2 first, then take √[s(s−a)(s−b)(s−c)] before multiplying large products.',
    hint: 'Here s = (13+14+15)/2 = 21 m. Factor 21, 8, 7, 6 inside the square root.',
    reasoningSteps: [
      's = (13 + 14 + 15) ÷ 2 = 21 m.',
      'Area = √(21 × 8 × 7 × 6) = √((7×3) × (4×2) × 7 × (3×2)) = 7 × 3 × 4 = 84 m².',
    ],
  },
  {
    id: 'learn-c9-mental-seq',
    grade: 9,
    domain: 'mental',
    topic: 'Second-Order & Square Series',
    title: 'Square-Minus-One Pattern Recognition',
    difficulty: 'Challenging',
    prompt: 'Identify the next number in the sequence: 3, 8, 15, 24, 35, ?',
    options: ['46', '48', '49', '50'],
    correctIndex: 1,
    keyLearning: 'Compare fast-growing sequences against n² ± 1 benchmarks: 3 = 2²−1, 8 = 3²−1, 15 = 4²−1...',
    hint: 'Add 1 to each term: 4, 9, 16, 25, 36...',
    reasoningSteps: [
      'Each term equals k² − 1 for k = 2, 3, 4, 5, 6.',
      'Next term uses k = 7: 7² − 1 = 49 − 1 = 48.',
    ],
  },
  {
    id: 'learn-c9-mental-venn',
    grade: 9,
    domain: 'mental',
    topic: 'Logical Venn & Syllogisms',
    title: 'Contrapositive Validity Check',
    difficulty: 'Challenging',
    prompt:
      'Premise: "All prime numbers greater than 2 are odd." Which statement MUST be logically equivalent?',
    options: [
      'Every even number greater than 2 is composite (not prime)',
      'Every odd number is prime',
      'Some primes greater than 2 are even',
      'No odd number is composite',
    ],
    correctIndex: 0,
    keyLearning: 'The statement "All P are Q" is always logically identical to its contrapositive "Anything not Q is not P".',
    hint: 'Reverse and negate both halves: Not-Odd (Even) ⇒ Not-Prime.',
    reasoningSteps: [
      'Premise: Prime (>2) ⇒ Odd.',
      'Contrapositive: Not Odd (Even >2) ⇒ Not Prime.',
      'So every even number > 2 is composite.',
    ],
  },
  {
    id: 'learn-c9-sci-force',
    grade: 9,
    domain: 'science',
    topic: 'Laws of Motion & Momentum',
    title: 'Newton’s Second Law Acceleration Ratio',
    difficulty: 'Core',
    prompt:
      'A net force of 45 N acts on a 15 kg trolley initially at rest for 4 seconds. What speed does the trolley reach?',
    options: ['8 m/s', '12 m/s', '15 m/s', '18 m/s'],
    correctIndex: 1,
    keyLearning: 'Find acceleration a = F ÷ m first, then multiply by time using v = u + at.',
    hint: 'a = 45 ÷ 15 = 3 m/s². Multiply by 4 seconds.',
    reasoningSteps: [
      'a = F ÷ m = 45 ÷ 15 = 3 m/s².',
      'With u = 0, v = u + at = 0 + 3 × 4 = 12 m/s.',
    ],
  },
  {
    id: 'learn-c9-sci-mole',
    grade: 9,
    domain: 'science',
    topic: 'Atoms, Molecules & Mole Concept',
    title: 'Gram-to-Mole Conversion Anchor',
    difficulty: 'Challenging',
    prompt: 'How many moles are present in 72 grams of pure water (H₂O, molar mass = 18 g/mol)?',
    options: ['2 moles', '3 moles', '4 moles', '6 moles'],
    correctIndex: 2,
    keyLearning: 'Moles (n) = Given Mass (m) ÷ Molar Mass (M); compute H₂O = 2(1) + 16 = 18 g/mol.',
    hint: 'Divide 72 g by 18 g/mol.',
    reasoningSteps: [
      'Molar mass of H₂O = 2 × 1 + 16 = 18 g/mol.',
      'Number of moles = 72 ÷ 18 = 4 moles.',
    ],
  },
  {
    id: 'learn-c9-soc-geo',
    grade: 9,
    domain: 'social',
    topic: 'India Physical Features & Drainage',
    title: 'Orographic Rain-Shadow on the Deccan',
    difficulty: 'Core',
    prompt:
      'Why does coastal Konkan receive over 250 cm of monsoon rain while interior Pune/Deccan just east of the Western Ghats stays much drier?',
    options: [
      'Moist winds drop heavy rain climbing the windward Western Ghats and descend warm/dry on the leeward side',
      'Ocean currents reverse flow in July before reaching Pune',
      'The Bay of Bengal blocks clouds from entering Maharashtra',
      'High altitude freezes moisture permanently at the crest',
    ],
    correctIndex: 0,
    keyLearning: 'Windward slopes force moist air upward to cool and condense, creating a dry leeward rain-shadow.',
    hint: 'Think about moist Arabian Sea monsoon winds hitting the steep Western Ghats wall.',
    reasoningSteps: [
      'Southwest monsoon winds rise up the steep Western Ghats, cooling and raining heavily on Konkan.',
      'After crossing the crest, air descends and warms, leaving the leeward Deccan Plateau in a rain-shadow.',
    ],
  },
  {
    id: 'learn-c9-soc-hist',
    grade: 9,
    domain: 'social',
    topic: 'French Revolution & Democratic Rights',
    title: '1789 Estates-General Voting Deadlock',
    difficulty: 'Core',
    prompt:
      'At the May 1789 Estates-General in France, why did Third Estate representatives demand voting "by head" instead of "by order"?',
    options: [
      'Each Estate had 1 block vote, letting Clergy + Nobility outvote the 600-member Third Estate 2–1',
      'The Third Estate had fewer representatives than the First Estate',
      'The King wanted only the Nobility to pay land taxes',
      'Voting by head eliminated all taxes permanently',
    ],
    correctIndex: 0,
    keyLearning: 'Block voting (1 vote per Estate) always gave Clergy + Nobility a 2:1 veto over the Third Estate.',
    hint: 'The Third Estate had 600 deputies equal to First (300) + Second (300) combined.',
    reasoningSteps: [
      'Under old rules, First and Second Estates each got 1 collective vote (2 votes combined).',
      'Third Estate (600 deputies) demanded 1 vote per individual member so tax reform could pass.',
    ],
  },

  // ==================== CLASS 10 ====================
  {
    id: 'learn-c10-math-ap',
    grade: 10,
    domain: 'math',
    topic: 'Arithmetic Progressions',
    title: 'Nth Term & Sum Shortcut in APs',
    difficulty: 'Core',
    prompt: 'In an AP where first term a = 7 and common difference d = 5, what is the 15th term (a₁₅)?',
    options: ['72', '75', '77', '82'],
    correctIndex: 2,
    keyLearning: 'The nth term has (n − 1) jumps of d, never n jumps: a_n = a + (n − 1)d.',
    hint: 'Take 14 jumps of +5 starting from 7.',
    reasoningSteps: [
      'a₁₅ = a + (15 − 1)d = 7 + 14 × 5.',
      '14 × 5 = 70 → 7 + 70 = 77.',
    ],
  },
  {
    id: 'learn-c10-math-quad',
    grade: 10,
    domain: 'math',
    topic: 'Quadratic Equations',
    title: 'Vieta Sum & Product of Roots Without Solving',
    difficulty: 'Challenging',
    prompt: 'If α and β are the roots of 2x² − 10x + 6 = 0, what is the value of α + β + αβ?',
    options: ['8', '13', '−2', '5'],
    correctIndex: 0,
    keyLearning: 'For ax² + bx + c = 0, α + β = −b/a and αβ = c/a directly—never waste time factoring or using √(b²−4ac).',
    hint: 'Here a = 2, b = −10, c = 6. Compute −(−10)/2 and 6/2.',
    reasoningSteps: [
      'Sum of roots α + β = −b/a = −(−10)/2 = 5.',
      'Product of roots αβ = c/a = 6/2 = 3.',
      'α + β + αβ = 5 + 3 = 8.',
    ],
  },
  {
    id: 'learn-c10-mental-seq',
    grade: 10,
    domain: 'mental',
    topic: 'Arithmetic & Geometric Coded Series',
    title: 'Alternating Multiplier-Offset Sequence',
    difficulty: 'Challenging',
    prompt: 'Find the next number in the board-prep sequence: 2, 5, 11, 23, 47, ?',
    options: ['91', '94', '95', '96'],
    correctIndex: 2,
    keyLearning: 'When terms roughly double each step, check ×2 + k immediately: 2×2+1=5, 5×2+1=11, 11×2+1=23.',
    hint: 'Double the previous term and add 1.',
    reasoningSteps: [
      'Rule: next = 2 × current + 1.',
      '2×2+1=5, 5×2+1=11, 11×2+1=23, 23×2+1=47.',
      'Next = 2 × 47 + 1 = 95.',
    ],
  },
  {
    id: 'learn-c10-mental-logic',
    grade: 10,
    domain: 'mental',
    topic: 'Conditional Ranking & Syllogisms',
    title: 'Dual-End Overlap & Exclusivity Check',
    difficulty: 'Core',
    prompt:
      'In a batch of 45 Class 10 finalists, Kavya ranks 18th from the top. What is her rank from the bottom?',
    options: ['27th', '28th', '29th', '26th'],
    correctIndex: 1,
    keyLearning: 'Bottom Rank = Total − Top Rank + 1 (adding 1 puts Kavya back into her own count).',
    hint: 'Subtract 18 from 45 to count students below her, then add 1 for Kavya.',
    reasoningSteps: [
      'Students strictly below Kavya = 45 − 18 = 27.',
      'Kavya’s rank from bottom = 27 + 1 = 28th.',
    ],
  },
  {
    id: 'learn-c10-sci-ohm',
    grade: 10,
    domain: 'science',
    topic: "Electricity & Ohm's Law",
    title: 'Parallel Equal-Resistor Equivalence',
    difficulty: 'Core',
    prompt:
      'Three identical 12 Ω resistors are connected in parallel across a 12 V battery. What total current leaves the battery?',
    options: ['1 A', '2 A', '3 A', '4 A'],
    correctIndex: 2,
    keyLearning: 'n identical resistors R in parallel collapse instantly to R_eq = R ÷ n, so 12 Ω ÷ 3 = 4 Ω.',
    hint: 'Find R_eq = 12 ÷ 3 first, then apply I = V ÷ R_eq.',
    reasoningSteps: [
      'Equal parallel resistors: R_eq = 12 ÷ 3 = 4 Ω.',
      'By Ohm’s Law: I = V ÷ R_eq = 12 ÷ 4 = 3 A.',
    ],
  },
  {
    id: 'learn-c10-sci-lens',
    grade: 10,
    domain: 'science',
    topic: 'Refraction, Lenses & Eye',
    title: 'Dioptre Power & Myopia Correction',
    difficulty: 'Challenging',
    prompt:
      'An optometrist prescribes corrective glasses with power −2.5 D for a student. What lens type is used and what is its focal length?',
    options: [
      'Concave lens, focal length −40 cm',
      'Convex lens, focal length +40 cm',
      'Concave lens, focal length −25 cm',
      'Convex lens, focal length +2.5 m',
    ],
    correctIndex: 0,
    keyLearning: 'Convert Power P = 1 / f(in metres) directly: f = 1 / (−2.5) = −0.40 m = −40 cm (negative = concave).',
    hint: 'Negative power means concave (diverging) lens; calculate 100 cm ÷ 2.5.',
    reasoningSteps: [
      'Negative power (−2.5 D) indicates a concave lens correcting myopia.',
      'f = 1 / P = 1 / (−2.5) = −0.40 m = −40 cm.',
    ],
  },
  {
    id: 'learn-c10-soc-fed',
    grade: 10,
    domain: 'social',
    topic: 'Federalism & Power Sharing',
    title: 'Constitutional Three-List Jurisdiction',
    difficulty: 'Core',
    prompt:
      'Suppose a State Assembly and the Union Parliament pass conflicting laws on Education (a Concurrent List subject). Which law holds validity under India’s Constitution?',
    options: [
      'The Union Parliament’s law prevails over the conflicting State provision',
      'The State law automatically overrides Parliament',
      'Both laws are cancelled immediately',
      'The District Collector decides which law applies',
    ],
    correctIndex: 0,
    keyLearning: 'Union List = Centre only; State List = States only; Concurrent List = both, with Union prevailing on conflict.',
    hint: 'Education sits on the Concurrent List shared by Centre and States.',
    reasoningSteps: [
      'Education belongs to the Concurrent List under the Seventh Schedule.',
      'If a State law clashes with a Central law on a Concurrent subject, the Union law prevails.',
    ],
  },
  {
    id: 'learn-c10-soc-gdp',
    grade: 10,
    domain: 'social',
    topic: 'Economy Sectors & Globalisation',
    title: 'Avoiding Double-Counting in GDP',
    difficulty: 'Challenging',
    prompt:
      'A farmer sells wheat for ₹200 to a miller, who sells flour for ₹350 to a baker, who sells bread to families for ₹600. How much is added to GDP?',
    options: ['₹600', '₹1,150', '₹950', '₹550'],
    correctIndex: 0,
    keyLearning: 'GDP counts ONLY the market value of final goods (₹600 bread), because intermediate wheat and flour are embedded in it.',
    hint: 'Do not sum ₹200 + ₹350 + ₹600 — only the final consumer good enters GDP.',
    reasoningSteps: [
      'Wheat (₹200) and flour (₹350) are intermediate goods used to produce bread.',
      'Only the final good sold to end consumers (₹600 bread) counts in GDP.',
    ],
  },
  // ==================== CLASS 6 NCERT FOCUS STREAM ====================
  {
    id: 'learn-c6-math-hcflcm',
    grade: 6,
    domain: 'math',
    topic: 'Whole Numbers, Primes & HCF-LCM',
    title: 'Prime Factorisation for HCF & LCM',
    difficulty: 'Core',
    prompt:
      'Two school bells ring every 12 minutes and 18 minutes respectively. If both ring together at 9:00 AM, after how many minutes will they next ring together?',
    options: ['36 minutes', '6 minutes', '30 minutes', '72 minutes'],
    correctIndex: 0,
    keyLearning: 'Simultaneous repeat intervals always use the LCM: LCM(12, 18) = 36 minutes.',
    hint: 'Find the smallest multiple shared by both 12 and 18.',
    reasoningSteps: [
      'Multiples of 12: 12, 24, 36...; Multiples of 18: 18, 36...',
      'The first shared multiple is 36, so both bells ring together again at 9:36 AM.',
    ],
  },
  {
    id: 'learn-c6-math-peri',
    grade: 6,
    domain: 'math',
    topic: 'Perimeter & Area',
    title: 'Same Perimeter, Larger Area',
    difficulty: 'Core',
    prompt:
      'A 24 cm wire is bent first into a square (side 6 cm) and then into a rectangle of length 8 cm and breadth 4 cm. Which shape encloses more area?',
    options: [
      'The square (36 sq cm vs 32 sq cm)',
      'The rectangle (48 sq cm vs 36 sq cm)',
      'Both enclose the exact same area (24 sq cm)',
      'The rectangle (36 sq cm vs 24 sq cm)',
    ],
    correctIndex: 0,
    keyLearning: 'Among rectangles with equal perimeter, a square always encloses the maximum possible area.',
    hint: 'Multiply side × side for the square, and length × breadth for the rectangle.',
    reasoningSteps: [
      'Square area = 6 × 6 = 36 sq cm.',
      'Rectangle area = 8 × 4 = 32 sq cm → square is larger by 4 sq cm.',
    ],
  },
  {
    id: 'learn-c6-mental-pattern',
    grade: 6,
    domain: 'mental',
    topic: 'Number & Skip-Count Patterns',
    title: 'Growing-Step Pattern Recognition',
    difficulty: 'Core',
    prompt: 'What comes next in the sequence: 2, 5, 9, 14, 20, ?',
    options: ['27', '25', '26', '28'],
    correctIndex: 0,
    keyLearning: 'Write adjacent differences (+3, +4, +5, +6) to see the next jump (+7 → 27) instantly.',
    hint: 'Find the gap between each neighbouring pair: 5−2, 9−5, 14−9, 20−14.',
    reasoningSteps: [
      'The gaps increase by 1 each step: +3, +4, +5, +6.',
      'Add +7 to 20 to get 27.',
    ],
  },
  {
    id: 'learn-c6-mental-sym',
    grade: 6,
    domain: 'mental',
    topic: 'Mirror Images & Symmetry',
    title: 'Vertical Mirror Invariant Letters',
    difficulty: 'Core',
    prompt: 'Which capital word looks IDENTICAL when viewed in a vertical plane mirror?',
    options: ['MOM', 'DOG', 'PEN', 'SUN'],
    correctIndex: 0,
    keyLearning: 'A word looks unchanged in a vertical mirror only if it reads the same backwards AND every letter is left–right symmetric (M, O, M).',
    hint: 'Check which letters stay unchanged when flipped left to right and read backwards.',
    reasoningSteps: [
      'M and O are vertically symmetric letters.',
      'Reversing MOM still spells MOM with identical letter orientation.',
    ],
  },
  {
    id: 'learn-c6-sci-mag',
    grade: 6,
    domain: 'science',
    topic: 'Magnets & Simple Electric Circuits',
    title: 'Testing a True Magnet vs. an Iron Bar',
    difficulty: 'Core',
    prompt:
      'You have two identical grey metal bars — one is a bar magnet and the other is plain soft iron. What is the surest test to identify the magnet using another magnet?',
    options: [
      'Repulsion of one end proves it is a magnet',
      'Attraction alone proves it is a magnet',
      'Weighing both bars proves which is magnetic',
      'Placing both bars in cold water',
    ],
    correctIndex: 0,
    keyLearning: 'Repulsion is the sure test of magnetism because a magnet attracts plain iron from BOTH ends, but repels only a like magnetic pole.',
    hint: 'Plain iron is attracted by both N and S poles, whereas another magnet will push back on one pole.',
    reasoningSteps: [
      'Both magnets and plain iron get attracted to a test magnet.',
      'Only a true magnet can repel the like pole of the test magnet.',
    ],
  },
  {
    id: 'learn-c6-sci-sep',
    grade: 6,
    domain: 'science',
    topic: 'Materials, Water States & Separation',
    title: 'Condensation vs. Evaporation in Nature',
    difficulty: 'Core',
    prompt:
      'In NCERT Class 6 Curiosity (States of Water), which change of state forms clouds high up in the cooler sky?',
    options: [
      'Condensation of water vapour into tiny liquid droplets',
      'Melting of solid rocks into vapour',
      'Filtration of rainwater through soil',
      'Freezing of liquid oceans at the Equator',
    ],
    correctIndex: 0,
    keyLearning: 'Rising water vapour cools at higher altitudes and condenses onto dust particles to form visible clouds.',
    hint: 'Cloud formation turns invisible gas (vapour) back into tiny liquid droplets.',
    reasoningSteps: [
      'Air cools as it rises higher in the atmosphere.',
      'Cooling turns gaseous water vapour into liquid droplets via condensation, creating clouds.',
    ],
  },
  {
    id: 'learn-c6-soc-globe',
    grade: 6,
    domain: 'social',
    topic: 'Locating Places, Oceans & Landforms',
    title: 'Equator vs. Prime Meridian Grid',
    difficulty: 'Core',
    prompt:
      'If a ship sails from 10°S latitude to 10°N latitude while staying on 75°E longitude, which major imaginary line did it cross?',
    options: [
      'The Equator (0° latitude)',
      'The Prime Meridian (0° longitude)',
      'The Tropic of Capricorn (23.5°S)',
      'The Arctic Circle (66.5°N)',
    ],
    correctIndex: 0,
    keyLearning: 'Moving from South (°S) to North (°N) always crosses the 0° Equator.',
    hint: 'Look at which coordinate changed sign from S to N.',
    reasoningSteps: [
      'Longitude remained constant at 75°E, so the ship moved straight north.',
      'Passing from 10°S to 10°N crosses 0° latitude — the Equator.',
    ],
  },
  {
    id: 'learn-c6-soc-panchayat',
    grade: 6,
    domain: 'social',
    topic: 'Grassroots Democracy & Work Value',
    title: 'Three Tiers of Panchayati Raj',
    difficulty: 'Core',
    prompt:
      'Arrange India’s rural local self-government tiers from the village level upward to the district level:',
    options: [
      'Gram Panchayat → Panchayat Samiti (Block) → Zila Parishad (District)',
      'Zila Parishad → Gram Panchayat → Panchayat Samiti',
      'Municipal Corporation → Gram Sabha → Parliament',
      'Panchayat Samiti → Gram Sabha → Supreme Court',
    ],
    correctIndex: 0,
    keyLearning: 'Panchayati Raj scales from village (Gram Panchayat) to block (Panchayat Samiti) to district (Zila Parishad).',
    hint: 'Start with the smallest local unit (Gram = village) and end at the Zila (district).',
    reasoningSteps: [
      'Village level: Gram Panchayat.',
      'Block level: Panchayat Samiti; District level: Zila Parishad.',
    ],
  },
];

export const ALL_SKILL_LAB_LEARNINGS: SkillLabLearningItem[] = [
  ...SKILL_LAB_LEARNINGS.map((item) => ({ ...item, grade: (item.grade ?? 8) as GradeLevel })),
  ...MULTI_CLASS_SKILL_LAB_LEARNINGS,
];

function generateDynamicTimedLearning(
  domain: DomainId,
  seq: number,
  targetGrade: GradeLevel = 8
): SkillLabLearningItem {
  const seed = seq + 1;
  if (domain === 'math') {
    if (targetGrade === 7) {
      const x = 4 + (seed % 9);
      const a = 3 + (seed % 4);
      const b = 5 + (seed % 7);
      const rhs = a * x + b;
      return {
        id: `dyn-c7-math-${seq}-${Date.now()}`,
        grade: 7,
        domain: 'math',
        topic: 'Simple Equations',
        title: 'Live Class 7 Equation Balance Drill',
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `Solve the Class 7 linear equation for x: ${a}x + ${b} = ${rhs}`,
        options: [`${x - 1}`, `${x}`, `${x + 2}`, `${x + 4}`],
        correctIndex: 1,
        keyLearning: `Undo +${b} first (${rhs} − ${b} = ${a * x}), then divide by ${a} to isolate x = ${x}.`,
        hint: `Subtract ${b} from ${rhs} before dividing by ${a}.`,
        reasoningSteps: [
          `Subtract ${b} from both sides: ${a}x = ${a * x}.`,
          `Divide both sides by ${a}: x = ${x}.`,
        ],
      };
    }

    if (targetGrade === 9) {
      const r1 = 2 + (seed % 5);
      const r2 = 3 + (seed % 4);
      const valAtK = r1 + 1;
      const coeffB = r1 + r2;
      const coeffC = r1 * r2;
      const evalRes = (valAtK - r1) * (valAtK - r2);
      return {
        id: `dyn-c9-math-${seq}-${Date.now()}`,
        grade: 9,
        domain: 'math',
        topic: 'Polynomials & Factorisation',
        title: 'Live Class 9 Remainder Theorem Drill',
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `What is the remainder when P(x) = x² − ${coeffB}x + ${coeffC} is divided by (x − ${valAtK})?`,
        options: [`${evalRes - 2}`, `${evalRes}`, `${evalRes + 2}`, `${evalRes + 5}`],
        correctIndex: 1,
        keyLearning: `By Remainder Theorem, substituting x = ${valAtK} directly into P(x) gives remainder P(${valAtK}) = ${evalRes}.`,
        hint: `Evaluate (${valAtK})² − ${coeffB}(${valAtK}) + ${coeffC}.`,
        reasoningSteps: [
          `Set x − ${valAtK} = 0 ⇒ x = ${valAtK}.`,
          `P(${valAtK}) = ${valAtK * valAtK} − ${coeffB * valAtK} + ${coeffC} = ${evalRes}.`,
        ],
      };
    }

    if (targetGrade === 10) {
      const a = 4 + (seed % 6);
      const d = 3 + (seed % 5);
      const n = 9 + (seed % 6);
      const nth = a + (n - 1) * d;
      return {
        id: `dyn-c10-math-${seq}-${Date.now()}`,
        grade: 10,
        domain: 'math',
        topic: 'Arithmetic Progressions',
        title: 'Live Class 10 AP Term Drill',
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `In an Arithmetic Progression with first term a = ${a} and common difference d = ${d}, find the ${n}th term (a_${n}).`,
        options: [`${nth - d}`, `${nth}`, `${nth + d}`, `${nth + 2 * d}`],
        correctIndex: 1,
        keyLearning: `Apply a_${n} = a + (${n} − 1)d = ${a} + ${n - 1} × ${d} = ${nth}.`,
        hint: `Add (${n} − 1) jumps of ${d} to ${a}.`,
        reasoningSteps: [
          `Number of common-difference steps = ${n} − 1 = ${n - 1}.`,
          `a_${n} = ${a} + ${n - 1} × ${d} = ${nth}.`,
        ],
      };
    }

    const a = 2 + (seed % 3);
    const b = a + 2;
    const mult = 6 + (seed % 7) * 2;
    const total = (a + b) * mult;
    const ans = b * mult;
    return {
      id: `dyn-math-${seq}-${Date.now()}`,
      grade: 8,
      domain: 'math',
      topic: 'Ratio & Proportion',
      title: 'Live Quantitative Ratio Drill',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `A ${total}-gram metal batch combines silver and copper in the ratio ${a} : ${b}. How many grams of copper are in the batch?`,
      options: [
        `${ans - mult} g`,
        `${ans} g`,
        `${ans + mult} g`,
        `${a * mult} g`,
      ],
      correctIndex: 1,
      keyLearning: `1 ratio part = Total ÷ (${a} + ${b}) = ${mult} g, so copper (${b} parts) = ${ans} g.`,
      hint: `Divide ${total} by ${a + b} first to find 1 single part.`,
      reasoningSteps: [
        `Total parts = ${a} + ${b} = ${a + b}.`,
        `1 part = ${total} ÷ ${a + b} = ${mult} g.`,
        `Copper = ${b} × ${mult} = ${ans} g.`,
      ],
    };
  }

  if (domain === 'mental') {
    const start = 3 + (seed % 5);
    const firstGap = 2 + (seed % 4);
    const terms = [start];
    let gap = firstGap;
    const delta = targetGrade === 7 ? 0 : 2;
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] + gap);
      gap += delta;
    }
    const next = terms[4] + gap;
    return {
      id: `dyn-mental-${targetGrade}-${seq}-${Date.now()}`,
      grade: targetGrade,
      domain: 'mental',
      topic:
        targetGrade === 7
          ? 'Arithmetic Pattern Series'
          : targetGrade === 9
            ? 'Second-Order & Square Series'
            : targetGrade === 10
              ? 'Arithmetic & Geometric Coded Series'
              : 'Number Series',
      title:
        targetGrade === 7
          ? 'Live Arithmetic Sequence Check'
          : 'Live Finite-Difference Series',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `Find the next term in this sequence: ${terms.join(', ')}, ?`,
      options: [`${next - 2}`, `${next}`, `${next + 2}`, `${next + 4}`],
      correctIndex: 1,
      keyLearning:
        delta === 0
          ? `Constant step difference is +${gap}, so the next term is ${terms[4]} + ${gap} = ${next}.`
          : `Layer-1 gaps grow by +2 each step (Δ₂ = +2), so the next gap after +${gap - 2} is +${gap}.`,
      hint:
        delta === 0
          ? `Check the constant difference between adjacent terms.`
          : `Write down the gaps between adjacent terms and add +2 to the last gap.`,
      reasoningSteps: [
        delta === 0 ? `Constant gap = +${gap}.` : `Gaps grow by +2 each step up to +${gap - 2}.`,
        delta === 0
          ? `Next term = ${terms[4]} + ${gap} = ${next}.`
          : `Next gap = ${gap - 2} + 2 = +${gap}, giving ${terms[4]} + ${gap} = ${next}.`,
      ],
    };
  }

  if (domain === 'science') {
    if (targetGrade === 10) {
      const r1 = 4 + (seed % 4) * 2;
      const r2 = r1;
      const volts = 12 + (seed % 3) * 6;
      const rEq = r1 / 2;
      const amps = volts / rEq;
      return {
        id: `dyn-c10-sci-${seq}-${Date.now()}`,
        grade: 10,
        domain: 'science',
        topic: "Electricity & Ohm's Law",
        title: "Live Parallel Ohm's Law Drill",
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `Two ${r1} Ω resistors are connected in parallel across a ${volts} V battery. What total current flows from the battery?`,
        options: [`${Math.max(1, amps - 1)} A`, `${amps} A`, `${amps + 2} A`, `${amps * 2} A`],
        correctIndex: 1,
        keyLearning: `Equal parallel resistors give R_eq = ${r1} ÷ 2 = ${rEq} Ω, so I = ${volts} ÷ ${rEq} = ${amps} A.`,
        hint: `Halve ${r1} Ω to get parallel R_eq, then use I = V / R_eq.`,
        reasoningSteps: [
          `Parallel R_eq = ${r1} ÷ 2 = ${rEq} Ω (from ${r2} Ω pair).`,
          `I = ${volts} ÷ ${rEq} = ${amps} A.`,
        ],
      };
    }

    if (targetGrade === 9) {
      const mass = 4 + (seed % 5) * 2;
      const accel = 2 + (seed % 4);
      const force = mass * accel;
      return {
        id: `dyn-c9-sci-${seq}-${Date.now()}`,
        grade: 9,
        domain: 'science',
        topic: 'Laws of Motion & Momentum',
        title: 'Live Newton Force-Mass Drill',
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `What net horizontal force is required to accelerate a ${mass} kg cart at ${accel} m/s²?`,
        options: [`${Math.max(2, force - mass)} N`, `${force} N`, `${force + mass} N`, `${force * 2} N`],
        correctIndex: 1,
        keyLearning: `By Newton’s Second Law, F = m × a = ${mass} × ${accel} = ${force} N.`,
        hint: `Multiply mass (kg) by acceleration (m/s²).`,
        reasoningSteps: [
          `Apply F = m × a.`,
          `F = ${mass} kg × ${accel} m/s² = ${force} N.`,
        ],
      };
    }

    if (targetGrade === 7) {
      const celsius = 20 + (seed % 6) * 5;
      const fahrenheit = Math.round((celsius * 9) / 5 + 32);
      return {
        id: `dyn-c7-sci-${seq}-${Date.now()}`,
        grade: 7,
        domain: 'science',
        topic: 'Heat & Temperature Scales',
        title: 'Live Celsius-to-Fahrenheit Drill',
        difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
        prompt: `A science lab thermometer reads ${celsius}°C. What is this temperature on the Fahrenheit scale?`,
        options: [
          `${fahrenheit - 10}°F`,
          `${fahrenheit}°F`,
          `${fahrenheit + 9}°F`,
          `${celsius + 32}°F`,
        ],
        correctIndex: 1,
        keyLearning: `Use F = (9/5)C + 32: (${celsius} × 9 ÷ 5) + 32 = ${fahrenheit}°F.`,
        hint: `Multiply ${celsius} by 1.8 first, then add 32.`,
        reasoningSteps: [
          `9/5 × ${celsius} = ${(celsius * 9) / 5}.`,
          `Add 32: ${(celsius * 9) / 5} + 32 = ${fahrenheit}°F.`,
        ],
      };
    }

    const force = (8 + (seed % 6) * 2) * 10;
    const cleanArea = [50, 100, 200][seed % 3];
    const kPa = Math.round((force / (cleanArea / 10000)) / 1000);
    return {
      id: `dyn-sci-${seq}-${Date.now()}`,
      grade: 8,
      domain: 'science',
      topic: 'Force & Pressure',
      title: 'Live SI Pressure Conversion',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `A ${force} N force presses evenly onto a ${cleanArea} cm² base. What pressure is exerted in kPa?`,
      options: [`${Math.max(2, kPa - 4)} kPa`, `${kPa} kPa`, `${kPa + 4} kPa`, `${kPa * 2} kPa`],
      correctIndex: 1,
      keyLearning: `Convert ${cleanArea} cm² ÷ 10,000 = ${(cleanArea / 10000).toFixed(4)} m², then P = F ÷ A in Pa ÷ 1,000 = ${kPa} kPa.`,
      hint: `Remember 1 m² = 10,000 cm² and 1 kPa = 1,000 Pa.`,
      reasoningSteps: [
        `Area = ${cleanArea} ÷ 10,000 = ${(cleanArea / 10000).toFixed(4)} m².`,
        `P = ${force} ÷ ${(cleanArea / 10000).toFixed(4)} = ${(kPa * 1000).toLocaleString()} Pa.`,
        `In kilopascals = ${kPa} kPa.`,
      ],
    };
  }

  if (targetGrade === 7) {
    const seats = 80 + (seed % 5) * 20;
    const minMajority = seats / 2 + 1;
    return {
      id: `dyn-c7-soc-${seq}-${Date.now()}`,
      grade: 7,
      domain: 'social',
      topic: 'State Government & Equality',
      title: 'Live Assembly Majority Check',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `A State Legislative Assembly has ${seats} total constituencies. What is the minimum number of MLAs needed for a simple majority?`,
      options: [`${seats / 2}`, `${minMajority}`, `${minMajority + 5}`, `${seats / 2 - 1}`],
      correctIndex: 1,
      keyLearning: `A simple majority requires strictly more than half: (${seats} ÷ 2) + 1 = ${minMajority} MLAs.`,
      hint: `Divide ${seats} by 2 and add 1.`,
      reasoningSteps: [
        `Half of ${seats} = ${seats / 2}.`,
        `Simple majority = ${seats / 2} + 1 = ${minMajority} MLAs.`,
      ],
    };
  }

  if (targetGrade === 10) {
    const rawValue = 150 + (seed % 4) * 50;
    const finalValue = rawValue + 250;
    return {
      id: `dyn-c10-soc-${seq}-${Date.now()}`,
      grade: 10,
      domain: 'social',
      topic: 'Economy Sectors & Globalisation',
      title: 'Live GDP Final-Goods Check',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `A cotton grower sells raw cotton for ₹${rawValue} to a textile mill, which sells finished shirts to consumers for ₹${finalValue}. How much enters GDP?`,
      options: [`₹${rawValue}`, `₹${finalValue}`, `₹${rawValue + finalValue}`, `₹${finalValue - rawValue}`],
      correctIndex: 1,
      keyLearning: `Only the final consumer shirt value (₹${finalValue}) counts toward GDP to prevent double-counting raw cotton.`,
      hint: `Exclude intermediate raw materials when calculating GDP.`,
      reasoningSteps: [
        `Raw cotton (₹${rawValue}) is an intermediate input included in the shirt price.`,
        `GDP contribution = final good value = ₹${finalValue}.`,
      ],
    };
  }

  const deg = 30 + (seed % 5) * 15;
  const mins = deg * 4;
  return {
    id: `dyn-soc-${targetGrade}-${seq}-${Date.now()}`,
    grade: targetGrade,
    domain: 'social',
    topic: targetGrade === 9 ? 'India Physical Features & Drainage' : 'Longitude & Time Zones',
    title: 'Live Solar Meridian Calculation',
    difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
    prompt: `By how many minutes is a city at ${deg}° East ahead of Greenwich Mean Time (0°)?`,
    options: [`${mins - 30} min`, `${mins} min`, `${mins + 30} min`, `${deg * 2} min`],
    correctIndex: 1,
    keyLearning: `Earth rotates 4 minutes per degree of longitude, so ${deg}° East is ${mins} minutes (${mins / 60}h) ahead of GMT.`,
    hint: `Multiply ${deg}° by 4 minutes per degree.`,
    reasoningSteps: [
      `Angular separation from 0° GMT = ${deg}°.`,
      `Solar offset = ${deg} × 4 = ${mins} minutes ahead.`,
    ],
  };
}

const DOMAIN_CYCLE: DomainId[] = ['math', 'mental', 'science', 'social'];

function resolveAllowedGrades(
  classTrack: ClassTrackId,
  combinedGrades: GradeLevel[]
): GradeLevel[] {
  if (classTrack === 'class6') return [6];
  if (classTrack === 'class7') return [7];
  if (classTrack === 'class8') return [8];
  if (classTrack === 'class9') return [9];
  if (classTrack === 'class10') return [10];
  return combinedGrades.length > 0 ? combinedGrades : [...GRADE_LEVELS];
}

export function pickNextSkillLearning(
  domainScope: DomainId | 'all',
  seenIds: Set<string>,
  sequenceIndex: number,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): SkillLabLearningItem {
  const targetDomain =
    domainScope === 'all' ? DOMAIN_CYCLE[sequenceIndex % DOMAIN_CYCLE.length] : domainScope;

  if (classTrack === 'class8') {
    const domainUnread = SKILL_LAB_LEARNINGS.filter(
      (item) => item.domain === targetDomain && !seenIds.has(item.id)
    );
    if (domainUnread.length > 0) {
      return { ...domainUnread[0], grade: 8 };
    }

    if (domainScope === 'all') {
      const anyUnread = SKILL_LAB_LEARNINGS.filter((item) => !seenIds.has(item.id));
      if (anyUnread.length > 0) {
        return { ...anyUnread[0], grade: 8 };
      }
    }

    return generateDynamicTimedLearning(targetDomain, sequenceIndex, 8);
  }

  const allowedGrades = new Set<GradeLevel>(resolveAllowedGrades(classTrack, combinedGrades));
  const classPool = ALL_SKILL_LAB_LEARNINGS.filter((item) =>
    allowedGrades.has((item.grade ?? 8) as GradeLevel)
  );

  const domainUnread = classPool.filter(
    (item) => item.domain === targetDomain && !seenIds.has(item.id)
  );
  if (domainUnread.length > 0) {
    return domainUnread[0];
  }

  if (domainScope === 'all') {
    const anyUnread = classPool.filter((item) => !seenIds.has(item.id));
    if (anyUnread.length > 0) {
      return anyUnread[0];
    }
  }

  const gradesArr = Array.from(allowedGrades);
  const pickedGrade = gradesArr[sequenceIndex % gradesArr.length] ?? 8;
  return generateDynamicTimedLearning(targetDomain, sequenceIndex, pickedGrade);
}
