import { DomainId, StudentProgress } from '../types/aptitude';
import { getDomainMetrics } from '../utils/storage';

export const CHECKPOINT_QUESTION_INTERVAL = 4;

export interface KnowledgeCheckpointQuestion {
  id: string;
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
    {
      id: 'kc-math-1',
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
  ],
  mental: [
    {
      id: 'kc-mental-1',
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
  ],
  science: [
    {
      id: 'kc-science-1',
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
      domain: 'science',
      conceptTitle: 'Plant vs. Animal Cells',
      prompt:
        'Which structure gives plant cells a rigid outer boundary to withstand turgor pressure that animal cells lack?',
      options: ['Cell membrane', 'Nucleus', 'Cell wall', 'Mitochondrion'],
      correctIndex: 2,
      reinforcementNote:
        'Both plant and animal cells have a flexible cell membrane, while plant cells add an outer cellulose cell wall for structural rigidity.',
    },
  ],
  social: [
    {
      id: 'kc-social-1',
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
  seenCheckpointIds: Set<string>
): KnowledgeCheckpointQuestion {
  const pool = CHECKPOINT_BANK[domain];
  const unseen = pool.filter((q) => !seenCheckpointIds.has(q.id));
  if (unseen.length > 0) {
    return unseen[0];
  }
  return pool[seenCheckpointIds.size % pool.length];
}

export function getCheckpointBankForDomain(domain: DomainId): KnowledgeCheckpointQuestion[] {
  return CHECKPOINT_BANK[domain];
}
