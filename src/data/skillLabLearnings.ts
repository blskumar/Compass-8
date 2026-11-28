import { DomainId } from '../types/aptitude';

export interface SkillLabLearningItem {
  id: string;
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

function generateDynamicTimedLearning(
  domain: DomainId,
  seq: number
): SkillLabLearningItem {
  const seed = seq + 1;
  if (domain === 'math') {
    const a = 2 + (seed % 3);
    const b = a + 2;
    const mult = 6 + (seed % 7) * 2;
    const total = (a + b) * mult;
    const ans = b * mult;
    return {
      id: `dyn-math-${seq}-${Date.now()}`,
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
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] + gap);
      gap += 2;
    }
    const next = terms[4] + gap;
    return {
      id: `dyn-mental-${seq}-${Date.now()}`,
      domain: 'mental',
      topic: 'Number Series',
      title: 'Live Finite-Difference Series',
      difficulty: seed % 2 === 0 ? 'Challenging' : 'Core',
      prompt: `Find the next term in this growing-gap sequence: ${terms.join(', ')}, ?`,
      options: [`${next - 2}`, `${next}`, `${next + 2}`, `${next + 4}`],
      correctIndex: 1,
      keyLearning: `Layer-1 gaps grow by +2 each step (Δ₂ = +2), so the next gap after +${gap - 2} is +${gap}.`,
      hint: `Write down the gaps between adjacent terms and add +2 to the last gap.`,
      reasoningSteps: [
        `Gaps grow by +2 each step up to +${gap - 2}.`,
        `Next gap = ${gap - 2} + 2 = +${gap}.`,
        `Next term = ${terms[4]} + ${gap} = ${next}.`,
      ],
    };
  }

  if (domain === 'science') {
    const force = (8 + (seed % 6) * 2) * 10; // 80..180 N
    const areaCm2 = 50 + (seed % 3) * 50; // 50, 100, 150 cm² -> wait pick clean divisors
    const cleanArea = [50, 100, 200][seed % 3];
    const kPa = Math.round((force / (cleanArea / 10000)) / 1000);
    return {
      id: `dyn-sci-${seq}-${Date.now()}`,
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

  const deg = 30 + (seed % 5) * 15; // 30, 45, 60, 75, 90
  const mins = deg * 4;
  return {
    id: `dyn-soc-${seq}-${Date.now()}`,
    domain: 'social',
    topic: 'Longitude & Time Zones',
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

export function pickNextSkillLearning(
  domainScope: DomainId | 'all',
  seenIds: Set<string>,
  sequenceIndex: number
): SkillLabLearningItem {
  const targetDomain =
    domainScope === 'all' ? DOMAIN_CYCLE[sequenceIndex % DOMAIN_CYCLE.length] : domainScope;

  const domainUnread = SKILL_LAB_LEARNINGS.filter(
    (item) => item.domain === targetDomain && !seenIds.has(item.id)
  );
  if (domainUnread.length > 0) {
    return domainUnread[0];
  }

  if (domainScope === 'all') {
    const anyUnread = SKILL_LAB_LEARNINGS.filter((item) => !seenIds.has(item.id));
    if (anyUnread.length > 0) {
      return anyUnread[0];
    }
  }

  return generateDynamicTimedLearning(targetDomain, sequenceIndex);
}
