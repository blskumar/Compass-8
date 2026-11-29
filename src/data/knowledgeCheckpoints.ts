import { ClassTrackId, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';
import { GRADE_LEVELS } from './syllabusCatalog';
import { getDomainMetrics } from '../utils/storage';

export const CHECKPOINT_QUESTION_INTERVAL = 4;

export interface KnowledgeCheckpointQuestion {
  id: string;
  grade?: GradeLevel;
  domain: DomainId;
  conceptTitle: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  reinforcementNote: string;
}

export interface CheckpointTrigger {
  domain: DomainId;
  milestoneCount: number;
}

const CHECKPOINT_BANK: Record<DomainId, KnowledgeCheckpointQuestion[]> = {
  math: [
    // Class 6
    {
      id: 'kc-c6-math-1',
      grade: 6,
      domain: 'math',
      conceptTitle: 'Prime Numbers & HCF-LCM',
      prompt: 'In NCERT Class 6 Ganita Prakash, which statement about prime numbers is ALWAYS true?',
      options: [
        '1 is the smallest prime number',
        '2 is the only even prime number',
        'Every odd number is a prime number',
        'Two prime numbers can never have LCM equal to their product',
      ],
      correctIndex: 1,
      reinforcementNote:
        '2 has exactly two factors (1 and 2); every larger even number is divisible by 2 and therefore composite.',
    },
    // Class 7
    {
      id: 'kc-c7-math-1',
      grade: 7,
      domain: 'math',
      conceptTitle: 'Triangle Exterior Angle Property',
      prompt:
        'When one side of a triangle is extended outward, the exterior angle formed always equals:',
      options: [
        'Half of the adjacent interior angle',
        'The sum of the two non-adjacent interior opposite angles',
        '180° minus the shortest side',
        'Always 90°',
      ],
      correctIndex: 1,
      reinforcementNote:
        'In NCERT Class 7 Triangles, an exterior angle pairs with the adjacent interior angle to 180°, so it equals the sum of the two opposite interior angles.',
    },
    // Class 8
    {
      id: 'kc-math-1',
      grade: 8,
      domain: 'math',
      conceptTitle: 'Direct vs. Inverse Proportion',
      prompt:
        'When two quantities x and y vary in direct proportion, which value always stays constant as x and y change?',
      options: ['Their sum (x + y)', 'Their difference (x - y)', 'Their ratio (x / y)', 'Their product (x × y)'],
      correctIndex: 2,
      reinforcementNote:
        'In direct proportion, multiplying x by a factor multiplies y by the same factor, keeping x / y constant. Inverse proportion keeps the product x × y constant.',
    },
    {
      id: 'kc-math-2',
      grade: 8,
      domain: 'math',
      conceptTitle: 'Successive Percentage Change',
      prompt:
        'A notebook price increases by 20% and is later discounted by 20% on the new price. How does the final price compare to the original?',
      options: [
        'It returns to the exact original price',
        'It is 4% lower than the original price',
        'It is 4% higher than the original price',
        'It is 2% lower than the original price',
      ],
      correctIndex: 1,
      reinforcementNote:
        'The 20% discount applies to the larger post-increase price (120% × 0.8 = 96%), leaving a net decrease of 4%.',
    },
    {
      id: 'kc-math-3',
      grade: 8,
      domain: 'math',
      conceptTitle: 'Linear Equation Balance',
      prompt:
        'In solving 3x - 7 = 2x + 5, moving 2x across the equals sign to get x - 7 = 5 works because we are really:',
      options: [
        'Multiplying both sides by 2',
        'Subtracting 2x from both sides equally',
        'Dividing both sides by x',
        'Swapping coefficients across terms',
      ],
      correctIndex: 1,
      reinforcementNote:
        'An equation behaves like a balanced scale—applying the exact same operation to both sides preserves equality.',
    },
    {
      id: 'kc-math-4',
      grade: 8,
      domain: 'math',
      conceptTitle: 'Geometric Scaling Law',
      prompt:
        'If every side of a square is doubled, what happens to its perimeter and its area?',
      options: [
        'Perimeter doubles; area doubles',
        'Perimeter doubles; area quadruples (4×)',
        'Perimeter quadruples; area doubles',
        'Both perimeter and area quadruple',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Perimeter scales linearly with side length (2×), while area depends on two dimensions (2 × 2 = 4×).',
    },
    {
      id: 'kc-math-5',
      grade: 8,
      domain: 'math',
      conceptTitle: 'Compound Interest vs. Simple Interest',
      prompt:
        'For the same principal and positive annual rate over 2 years, why is compound interest higher than simple interest?',
      options: [
        'Compound interest uses a higher interest rate in year 2',
        'Year 2 interest is calculated on principal plus year 1 interest',
        'Simple interest skips the first year',
        'Compound interest doubles the principal each year',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Compounding earns interest on previously accumulated interest, creating curved growth over multiple periods.',
    },
    // Class 9
    {
      id: 'kc-c9-math-1',
      grade: 9,
      domain: 'math',
      conceptTitle: 'Factor Theorem Test',
      prompt:
        'By the NCERT Class 9 Factor Theorem, when is (x − a) guaranteed to be a factor of polynomial p(x)?',
      options: [
        'When p(a) = 0',
        'When p(0) = a',
        'Only when all coefficients are positive',
        'When p(−a) = 1',
      ],
      correctIndex: 0,
      reinforcementNote:
        'Since the remainder upon dividing p(x) by (x − a) equals p(a), zero remainder means p(a) = 0.',
    },
    // Class 10
    {
      id: 'kc-c10-math-1',
      grade: 10,
      domain: 'math',
      conceptTitle: 'Quadratic Discriminant',
      prompt:
        'For a quadratic equation ax² + bx + c = 0, what does a discriminant b² − 4ac = 0 tell you about its roots?',
      options: [
        'Two distinct irrational roots',
        'Two real and equal roots',
        'No real roots exist',
        'One root must always be zero',
      ],
      correctIndex: 1,
      reinforcementNote:
        'When Δ = b² − 4ac equals zero, the quadratic formula collapses to x = −b / 2a twice (real and equal roots).',
    },
  ],
  mental: [
    // Class 6
    {
      id: 'kc-c6-mental-1',
      grade: 6,
      domain: 'mental',
      conceptTitle: 'Line Symmetry & Mirror Logic',
      prompt: 'How many lines of symmetry does an equilateral triangle have?',
      options: ['1', '2', '3', '6'],
      correctIndex: 2,
      reinforcementNote:
        'Each of the 3 altitudes from a vertex to the midpoint of the opposite side forms a line of symmetry.',
    },
    // Class 7
    {
      id: 'kc-c7-mental-1',
      grade: 7,
      domain: 'mental',
      conceptTitle: 'Reverse Alphabet Pairs',
      prompt:
        'If A=1 and Z=26 form a reverse-alphabet mirror pair, what always holds true for the position numbers of opposite pairs (A↔Z, B↔Y, G↔T)?',
      options: [
        'Their difference is always 13',
        'Their sum is always 27',
        'Their product is always 100',
        'Both letters must be vowels',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Opposite alphabet positions always add up to 27 (e.g. A=1 & Z=26, G=7 & T=20), letting you decode mirror ciphers instantly.',
    },
    // Class 8
    {
      id: 'kc-mental-1',
      grade: 8,
      domain: 'mental',
      conceptTitle: 'Second-Order Differences',
      prompt:
        'When the first differences between consecutive terms in a sequence grow by a constant step (e.g., +2, +4, +6, +8), the sequence follows:',
      options: [
        'A constant arithmetic pattern',
        'A quadratic (n²-type) growth pattern',
        'A pure prime-number list',
        'A repeating 2-term cycle',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Checking a second layer of differences immediately reveals quadratic progressions when the first differences aren’t equal.',
    },
    {
      id: 'kc-mental-2',
      grade: 8,
      domain: 'mental',
      conceptTitle: 'Cardinal Net Displacement',
      prompt:
        'A walker moves 8 m North, 5 m East, 8 m South, and 2 m West. Without drawing a full grid, why is the final North-South offset zero?',
      options: [
        'East and West cancel North and South',
        'Equal distances along opposite North and South axes cancel out',
        'Turning right always returns to the start',
        'Only the last two legs determine position',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Grouping perpendicular axes (N−S and E−W) reduces multi-turn path problems to two quick subtractions plus Pythagoras if needed.',
    },
    {
      id: 'kc-mental-3',
      grade: 8,
      domain: 'mental',
      conceptTitle: 'Syllogism Validity',
      prompt:
        'If "All squares are rectangles" and "All rectangles have four right angles", which statement MUST be true?',
      options: [
        'All rectangles are squares',
        'Some rectangles are not polygons',
        'All squares have four right angles',
        'No rectangle can be a square',
      ],
      correctIndex: 2,
      reinforcementNote:
        'Category inclusion flows downward (Squares ⊂ Rectangles ⊂ Right-angled shapes), never automatically in reverse.',
    },
    {
      id: 'kc-mental-4',
      grade: 8,
      domain: 'mental',
      conceptTitle: 'Positional Cipher Verification',
      prompt:
        'When decoding a word cipher where letter shifts vary (e.g., +1, +2, +3, ...), why should you test at least three letters before locking the rule?',
      options: [
        'Vowels never shift in ciphers',
        'A single pair only shows one gap and hides progressive or alternating shifts',
        'The alphabet wraps backward after M',
        'Odd-length words always reverse order',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Verifying 3+ letter positions catches progressive increments (+1, +2, +3) and alternating signs (+2, −1) early.',
    },
    {
      id: 'kc-mental-5',
      grade: 8,
      domain: 'mental',
      conceptTitle: 'Interleaved Sequences',
      prompt:
        'If a number series swings up and down repeatedly (e.g., 10, 22, 13, 25, 16, ...), the fastest strategy is to inspect:',
      options: [
        'Only prime numbers in the list',
        'Separate odd-positioned and even-positioned sub-sequences',
        'The product of the first two terms',
        'Reversing the entire list',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Oscillating sequences commonly interleave two independent rules on alternate indices (1st, 3rd, 5th and 2nd, 4th, 6th).',
    },
    // Class 9
    {
      id: 'kc-c9-mental-1',
      grade: 9,
      domain: 'mental',
      conceptTitle: 'Painted Cube Edge Formula',
      prompt:
        'When an n × n × n painted cube is sliced into 1 × 1 × 1 unit cubes, where are the unit cubes with EXACTLY TWO painted faces located?',
      options: [
        'At the 8 corners',
        'Along the middle of the 12 edges — count equals 12(n − 2)',
        'At the centre of the 6 faces',
        'Completely hidden inside the interior',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Corners have 3 painted faces (always 8), edge middles have 2 painted faces (12(n−2)), and face centres have 1 painted face (6(n−2)²).',
    },
    // Class 10
    {
      id: 'kc-c10-mental-1',
      grade: 10,
      domain: 'mental',
      conceptTitle: 'Contrapositive Equivalence',
      prompt:
        'Whenever a rule states "If P happens, then Q must follow", which other statement is ALWAYS 100% logically equivalent?',
      options: [
        'If Q happens, then P happened',
        'If Q does NOT happen, then P did NOT happen',
        'If P does NOT happen, Q cannot happen',
        'P and Q never occur together',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Only the contrapositive (¬Q → ¬P) shares the exact truth value of an implication (P → Q); the converse (Q → P) can be false.',
    },
  ],
  science: [
    // Class 6
    {
      id: 'kc-c6-science-1',
      grade: 6,
      domain: 'science',
      conceptTitle: 'Separation of Mixtures',
      prompt: 'Which NCERT Class 6 method separates heavier grains from lighter chaff using blowing air?',
      options: ['Evaporation', 'Winnowing', 'Filtration', 'Condensation'],
      correctIndex: 1,
      reinforcementNote:
        'Winnowing uses wind to carry lighter husk farther away while heavier grains fall straight down.',
    },
    // Class 7
    {
      id: 'kc-c7-science-1',
      grade: 7,
      domain: 'science',
      conceptTitle: 'Neutralisation in Daily Life',
      prompt:
        'In NCERT Class 7 Science, why does adding baking soda or calamine lotion relieve the sting of an ant bite?',
      options: [
        'It freezes nerve endings permanently',
        'A mild base neutralises the formic acid injected by the ant',
        'It turns formic acid into hydrochloric acid',
        'It blocks oxygen around the skin',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Acid + Base → Salt + Water (neutralisation). Mild bases safely counteract irritating acids like formic acid.',
    },
    // Class 8
    {
      id: 'kc-science-1',
      grade: 8,
      domain: 'science',
      conceptTitle: 'Force vs. Pressure',
      prompt:
        'Why does a sharp knife cut vegetables much more easily than a blunt knife using the same hand force?',
      options: [
        'The sharp edge multiplies the total downward force',
        'Concentrating the force on a smaller contact area sharply increases pressure (P = F / A)',
        'Blunt knives experience less gravity',
        'Sharp edges eliminate friction completely',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Pressure equals Force divided by Area. Reducing contact area concentrates the same force into much higher pressure.',
    },
    {
      id: 'kc-science-2',
      grade: 8,
      domain: 'science',
      conceptTitle: 'Law of Reflection Reference',
      prompt:
        'In optics, the angle of incidence and angle of reflection are equal when both are measured between each ray and:',
      options: [
        'The flat mirror surface itself',
        'The normal line perpendicular to the mirror at the point of contact',
        'The horizontal floor',
        'The incoming ray only',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Optical angles are always measured relative to the perpendicular normal line—if a ray hits at 30° to the mirror surface, the incidence angle is 60°.',
    },
    {
      id: 'kc-science-3',
      grade: 8,
      domain: 'science',
      conceptTitle: 'Sound Frequency vs. Amplitude',
      prompt:
        'If a violin string vibrates faster (higher frequency) with the same plucking amplitude, what changes in the sound heard?',
      options: [
        'It becomes louder only',
        'Its pitch becomes higher (shriller)',
        'Its speed in air doubles',
        'Its loudness drops to zero',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Frequency determines pitch (high vs. low tone), whereas vibration amplitude determines loudness.',
    },
    {
      id: 'kc-science-4',
      grade: 8,
      domain: 'science',
      conceptTitle: 'Electrolytic Conduction',
      prompt:
        'Why is an LED preferred over an ordinary filament bulb when testing whether lemon juice or vinegar conducts electricity?',
      options: [
        'LEDs work without completing a circuit',
        'LEDs glow even when a very weak electric current flows through the liquid',
        'LEDs increase the voltage of the battery',
        'Filament bulbs only work in pure distilled water',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Weak electrolytes carry small currents that may not heat a filament enough to glow, whereas an LED responds to microamp/milliamp currents.',
    },
    {
      id: 'kc-science-5',
      grade: 8,
      domain: 'science',
      conceptTitle: 'Plant vs. Animal Cells',
      prompt:
        'Which structure gives plant cells a rigid outer boundary to withstand turgor pressure that animal cells lack?',
      options: ['Cell membrane', 'Nucleus', 'Cell wall', 'Mitochondrion'],
      correctIndex: 2,
      reinforcementNote:
        'Both plant and animal cells have a flexible cell membrane, while plant cells add an outer cellulose cell wall for structural rigidity.',
    },
    // Class 9
    {
      id: 'kc-c9-science-1',
      grade: 9,
      domain: 'science',
      conceptTitle: 'Newton’s First Law & Inertia',
      prompt:
        'When a moving bus brakes suddenly, standing passengers tend to lurch forward primarily because of:',
      options: [
        'Gravity suddenly reversing direction',
        'Inertia of motion keeping their upper bodies moving forward',
        'Friction pulling their heads backward',
        'Air pressure inside the bus pushing them forward',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Inertia resists changes in motion: brakes stop the bus and your feet first, while your upper body continues forward until balanced.',
    },
    // Class 10
    {
      id: 'kc-c10-science-1',
      grade: 10,
      domain: 'science',
      conceptTitle: 'Parallel Circuit Resistance',
      prompt:
        'In household wiring, why are appliances connected in parallel across 220 V rather than in a single series loop?',
      options: [
        'Parallel branches share voltage equally and let each appliance switch on/off independently',
        'Series circuits have lower total resistance than parallel branches',
        'Parallel wiring doubles voltage at every outlet',
        'Fuses only melt in parallel circuits if voltage is zero',
      ],
      correctIndex: 0,
      reinforcementNote:
        'Parallel connections supply full rated voltage to every appliance, reduce net resistance, and allow independent switches.',
    },
  ],
  social: [
    // Class 6
    {
      id: 'kc-c6-social-1',
      grade: 6,
      domain: 'social',
      conceptTitle: 'Locating Places on Earth',
      prompt: 'Which line of latitude lies at 0° and splits Earth into Northern and Southern Hemispheres?',
      options: ['Prime Meridian', 'The Equator', 'Tropic of Cancer', 'International Date Line'],
      correctIndex: 1,
      reinforcementNote:
        'The Equator is 0° latitude; the Prime Meridian is 0° longitude dividing East and West.',
    },
    // Class 7
    {
      id: 'kc-c7-social-1',
      grade: 7,
      domain: 'social',
      conceptTitle: 'Atmospheric Pressure & Winds',
      prompt:
        'How does uneven solar heating across Earth create surface winds in NCERT Class 7 Geography?',
      options: [
        'Air flows horizontally from high-pressure belts toward low-pressure zones',
        'Air always flows from low-pressure centres toward high-pressure zones',
        'Cold polar air rises rapidly at the poles',
        'Winds blow only over oceans and never over continents',
      ],
      correctIndex: 0,
      reinforcementNote:
        'Warm air rises leaving low pressure behind; cooler denser air moves horizontally from high pressure to low pressure as wind.',
    },
    // Class 8
    {
      id: 'kc-social-1',
      grade: 8,
      domain: 'social',
      conceptTitle: 'Longitude & Solar Time',
      prompt:
        'Earth rotates 360° in 24 hours. How much local solar time corresponds to every 1° change in longitude?',
      options: ['1 minute', '4 minutes', '15 minutes', '60 minutes'],
      correctIndex: 1,
      reinforcementNote:
        '15° per hour equals 60 ÷ 15 = 4 minutes per degree. Moving eastward adds 4 minutes per degree; moving westward subtracts 4 minutes.',
    },
    {
      id: 'kc-social-2',
      grade: 8,
      domain: 'social',
      conceptTitle: 'Map Scale Interpretation',
      prompt:
        'Between a 1 : 10,000 town plan and a 1 : 1,000,000 country map, which is the larger-scale map showing finer street detail?',
      options: [
        '1 : 1,000,000 because the number is bigger',
        '1 : 10,000 because the fraction 1/10,000 is larger',
        'Both show identical detail',
        'Neither represents real-world distance',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Scale is a fraction—1/10,000 is 100 times larger than 1/1,000,000, so each centimetre represents less ground and reveals finer detail.',
    },
    {
      id: 'kc-social-3',
      grade: 8,
      domain: 'social',
      conceptTitle: 'Constitutional Separation of Powers',
      prompt:
        'Under the Indian Constitution, why are powers divided across the Legislature, Executive, and Judiciary?',
      options: [
        'So only one ministry runs every court',
        'To prevent concentration of power and maintain checks and balances',
        'To replace state governments completely',
        'So laws never need judicial review',
      ],
      correctIndex: 1,
      reinforcementNote:
        'The Legislature makes laws, the Executive implements them, and an independent Judiciary interprets laws and safeguards fundamental rights.',
    },
    {
      id: 'kc-social-4',
      grade: 8,
      domain: 'social',
      conceptTitle: 'Colonial Revenue Systems',
      prompt:
        'Unlike the Permanent Settlement that collected land revenue through zamindars, the Ryotwari system collected revenue directly from:',
      options: [
        'British factory owners in London',
        'Individual cultivators (ryots)',
        'Village temple trusts only',
        'Princely state armies',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Introduced by Thomas Munro and Alexander Read in southern/western India, Ryotwari settled taxes directly with cultivators rather than intermediaries.',
    },
    {
      id: 'kc-social-5',
      grade: 8,
      domain: 'social',
      conceptTitle: 'Resource Sustainability',
      prompt:
        'Why can renewable resources like groundwater still become scarce if used carelessly?',
      options: [
        'They instantly turn into fossil fuels',
        'Extraction can exceed their natural rate of replenishment',
        'They are completely absent from tropical regions',
        'They cannot be measured over time',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Renewable resources remain sustainable only when human consumption stays at or below the natural recharge cycle.',
    },
    // Class 9
    {
      id: 'kc-c9-social-1',
      grade: 9,
      domain: 'social',
      conceptTitle: 'Disguised Unemployment',
      prompt:
        'In NCERT Class 9 Economics, what happens when workers experiencing "disguised unemployment" move off a family farm to new jobs?',
      options: [
        'Total crop production drops in half',
        'Total farm output stays virtually unchanged because extra hands added zero marginal product',
        'Monsoon rainfall ceases',
        'Taxes double automatically',
      ],
      correctIndex: 1,
      reinforcementNote:
        'Disguised unemployment exists when more people work than required; shifting surplus workers boosts productivity elsewhere without cutting farm yield.',
    },
    // Class 10
    {
      id: 'kc-c10-social-1',
      grade: 10,
      domain: 'social',
      conceptTitle: 'Federal Constitutional Lists',
      prompt:
        'Under Indian Federalism, what happens if a State law and a Union Parliament law conflict on a Concurrent List subject like Education?',
      options: [
        'Both laws are cancelled permanently',
        'The Union law prevails over the conflicting State provision',
        'The State law overrides Parliament automatically',
        'The municipal corporation decides',
      ],
      correctIndex: 1,
      reinforcementNote:
        'On Concurrent List subjects, both Centre and States can legislate, with Union Parliamentary law prevailing in case of conflict.',
    },
  ],
};

const DOMAIN_ORDER: DomainId[] = ['math', 'mental', 'science', 'social'];

export function detectCheckpointTrigger(
  prevProgress: StudentProgress,
  nextProgress: StudentProgress,
  preferredDomain?: DomainId,
  alreadyTriggeredKeys?: Set<string>
): CheckpointTrigger | null {
  const candidates: { domain: DomainId; milestoneCount: number; attempts: number }[] = [];

  for (const domain of DOMAIN_ORDER) {
    const prevAttempts = getDomainMetrics(prevProgress, domain).attempts;
    const nextAttempts = getDomainMetrics(nextProgress, domain).attempts;
    const prevBucket = Math.floor(prevAttempts / CHECKPOINT_QUESTION_INTERVAL);
    const nextBucket = Math.floor(nextAttempts / CHECKPOINT_QUESTION_INTERVAL);

    if (nextBucket > prevBucket) {
      const milestoneCount = nextBucket * CHECKPOINT_QUESTION_INTERVAL;
      const key = `${domain}:${milestoneCount}`;
      if (!alreadyTriggeredKeys?.has(key)) {
        candidates.push({ domain, milestoneCount, attempts: nextAttempts });
      }
    }
  }

  if (candidates.length === 0) return null;

  if (preferredDomain) {
    const preferred = candidates.find((c) => c.domain === preferredDomain);
    if (preferred) {
      return { domain: preferred.domain, milestoneCount: preferred.milestoneCount };
    }
  }

  candidates.sort((a, b) => b.attempts - a.attempts);
  return { domain: candidates[0].domain, milestoneCount: candidates[0].milestoneCount };
}

export function pickCheckpointQuestion(
  domain: DomainId,
  seenCheckpointIds: Set<string>,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): KnowledgeCheckpointQuestion {
  const fullPool = CHECKPOINT_BANK[domain];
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

  const scopedPool = fullPool.filter((q) => allowedGrades.includes(q.grade ?? 8));
  const pool = scopedPool.length > 0 ? scopedPool : fullPool;

  const unseen = pool.filter((q) => !seenCheckpointIds.has(q.id));
  if (unseen.length > 0) {
    return unseen[0];
  }
  return pool[seenCheckpointIds.size % pool.length];
}

export function getCheckpointBankForDomain(
  domain: DomainId,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): KnowledgeCheckpointQuestion[] {
  const fullPool = CHECKPOINT_BANK[domain];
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

  const scopedPool = fullPool.filter((q) => allowedGrades.includes(q.grade ?? 8));
  return scopedPool.length > 0 ? scopedPool : fullPool;
}
