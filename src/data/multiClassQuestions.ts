import { AptitudeQuestion, DifficultyLevel, DomainId, GradeLevel } from '../types/aptitude';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildOptions(
  correctVal: string,
  distractors: string[]
): { options: [string, string, string, string]; correctIndex: number } {
  const uniqueDistractors: string[] = [];
  for (const d of distractors) {
    if (d !== correctVal && !uniqueDistractors.includes(d)) {
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }
  const pool = [correctVal, ...uniqueDistractors];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return {
    options: [pool[0], pool[1], pool[2], pool[3]],
    correctIndex: pool.indexOf(correctVal),
  };
}

// ============================================================================
// 1. ALGORITHMIC MATH GENERATORS — NCERT CLASS 6, CLASS 7, CLASS 9, AND CLASS 10
// ============================================================================

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function generateClass6MathQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const choice = randInt(0, 4);

  if (choice === 0) {
    // NCERT Class 6 Ganita Prakash: Prime Time (HCF & LCM)
    const factor = pickOne(difficulty === 1 ? [4, 6, 8] : [6, 9, 12, 15]);
    const m1 = pickOne([2, 3, 5]);
    const m2 = pickOne([3, 4, 7].filter((n) => gcd(n, m1) === 1));
    const a = factor * m1;
    const b = factor * m2;
    const lcmVal = (a * b) / factor;
    const askHcf = difficulty === 1 || Math.random() < 0.5;
    const ans = askHcf ? factor : lcmVal;
    const { options, correctIndex } = buildOptions(`${ans}`, [
      `${askHcf ? factor * 2 : lcmVal + factor}`,
      `${askHcf ? Math.max(2, factor - 2) : Math.max(a, b)}`,
      `${askHcf ? Math.min(a, b) : a * b}`,
    ]);
    return {
      id: `gen-c6-hcflcm-${Date.now()}-${Math.random()}`,
      grade: 6,
      domain: 'math',
      topic: 'Whole Numbers, Primes & HCF-LCM',
      axis: 'quantitative',
      difficulty,
      prompt: askHcf
        ? `Find the Highest Common Factor (HCF) of ${a} and ${b}.`
        : `Find the Lowest Common Multiple (LCM) of ${a} and ${b}.`,
      options,
      correctIndex,
      hint: askHcf
        ? `List the prime factors shared by both ${a} and ${b}.`
        : `Use the relation LCM(a, b) = (a × b) ÷ HCF(a, b), where HCF(${a}, ${b}) = ${factor}.`,
      shortcutTrick: askHcf
        ? `Both ${a} = ${factor}×${m1} and ${b} = ${factor}×${m2}; since ${m1} and ${m2} share no common factor, HCF = ${factor}.`
        : `LCM = ${factor} × ${m1} × ${m2} = ${lcmVal}.`,
      explanationSteps: [
        `Factorise both numbers: ${a} = ${factor} × ${m1} and ${b} = ${factor} × ${m2}.`,
        askHcf
          ? `Greatest shared factor is ${factor}.`
          : `Lowest common multiple is ${factor} × ${m1} × ${m2} = ${lcmVal}.`,
      ],
      targetSeconds: 22,
    };
  }

  if (choice === 1) {
    // NCERT Class 6 Ganita Prakash: Perimeter and Area
    const length = randInt(7, 16);
    const breadth = randInt(4, 10);
    const askPerimeter = Math.random() < 0.5;
    const perimeter = 2 * (length + breadth);
    const area = length * breadth;
    const ans = askPerimeter ? `${perimeter} m` : `${area} sq m`;
    const { options, correctIndex } = buildOptions(ans, [
      askPerimeter ? `${length + breadth} m` : `${perimeter} sq m`,
      askPerimeter ? `${area} m` : `${area + length} sq m`,
      askPerimeter ? `${perimeter + 4} m` : `${Math.max(6, area - breadth)} sq m`,
    ]);
    return {
      id: `gen-c6-peri-${Date.now()}-${Math.random()}`,
      grade: 6,
      domain: 'math',
      topic: 'Perimeter & Area',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: askPerimeter
        ? `A rectangular school garden is ${length} m long and ${breadth} m wide. How many metres of fencing are needed to enclose its boundary?`
        : `A rectangular classroom floor is ${length} m long and ${breadth} m wide. What is its total floor area?`,
      options,
      correctIndex,
      hint: askPerimeter
        ? `Fencing goes around the outer boundary: Perimeter = 2 × (length + breadth).`
        : `Floor coverage is interior space: Area = length × breadth.`,
      shortcutTrick: askPerimeter
        ? `Add length + breadth first (${length + breadth}), then double it → ${perimeter} m.`
        : `Multiply ${length} × ${breadth} = ${area} sq m.`,
      explanationSteps: [
        askPerimeter
          ? `Perimeter of rectangle = 2 × (${length} + ${breadth}) = 2 × ${length + breadth} = ${perimeter} m.`
          : `Area of rectangle = ${length} × ${breadth} = ${area} sq m.`,
      ],
      targetSeconds: 18,
    };
  }

  if (choice === 2) {
    // NCERT Class 6 Ganita Prakash: Fractions
    const denom = pickOne([4, 5, 6, 8, 10]);
    const whole = denom * randInt(3, 8);
    const num = randInt(1, denom - 1);
    const ans = (whole / denom) * num;
    const { options, correctIndex } = buildOptions(`${ans}`, [
      `${whole - ans}`,
      `${ans + denom}`,
      `${Math.max(1, ans - num)}`,
    ]);
    return {
      id: `gen-c6-frac-${Date.now()}-${Math.random()}`,
      grade: 6,
      domain: 'math',
      topic: 'Fractions & Number Play',
      axis: 'quantitative',
      difficulty,
      prompt: `In a library shelf of ${whole} NCERT storybooks, ${num}/${denom} of the books are in Hindi. How many Hindi books are on the shelf?`,
      options,
      correctIndex,
      hint: `Divide ${whole} into ${denom} equal parts first, then take ${num} of those parts.`,
      shortcutTrick: `One part = ${whole} ÷ ${denom} = ${whole / denom}; multiply by ${num} → ${ans}.`,
      explanationSteps: [
        `Find 1/${denom} of ${whole}: ${whole} ÷ ${denom} = ${whole / denom}.`,
        `Multiply by ${num}: ${whole / denom} × ${num} = ${ans} books.`,
      ],
      targetSeconds: 20,
    };
  }

  if (choice === 3) {
    // NCERT Class 6 Ganita Prakash: Lines and Angles
    const angle = randInt(25, 78);
    const isRight = Math.random() < 0.5;
    const total = isRight ? 90 : 180;
    const complement = total - angle;
    const { options, correctIndex } = buildOptions(`${complement}°`, [
      `${Math.abs(180 - total + angle)}°`,
      `${complement + 10}°`,
      `${Math.max(5, complement - 12)}°`,
    ]);
    return {
      id: `gen-c6-ang-${Date.now()}-${Math.random()}`,
      grade: 6,
      domain: 'math',
      topic: 'Lines, Angles & Symmetry',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: isRight
        ? `A right angle (90°) is split into two smaller angles. If one angle measures ${angle}°, what is the measure of the other angle?`
        : `Two angles lie side by side on a straight line (180°). If one angle measures ${angle}°, what is the measure of the other angle?`,
      options,
      correctIndex,
      hint: isRight
        ? `A right angle always totals 90°.`
        : `Angles forming a straight line always total 180°.`,
      shortcutTrick: `Subtract directly from ${total}°: ${total}° − ${angle}° = ${complement}°.`,
      explanationSteps: [
        `Required angle = ${total}° − ${angle}° = ${complement}°.`,
      ],
      targetSeconds: 16,
    };
  }

  // Choice 4: NCERT Class 6 Ganita Prakash Ch 10 — The Other Side of Zero (Integers)
  const floorStart = randInt(2, 6);
  const goDown = randInt(floorStart + 1, floorStart + 4);
  const finalFloor = floorStart - goDown;
  const { options, correctIndex } = buildOptions(`${finalFloor}`, [
    `${Math.abs(finalFloor)}`,
    `${finalFloor - 1}`,
    `${floorStart + goDown}`,
  ]);
  return {
    id: `gen-c6-int-${Date.now()}-${Math.random()}`,
    grade: 6,
    domain: 'math',
    topic: 'Data Handling & Integers',
    axis: 'quantitative',
    difficulty,
    prompt: `A lift starts at floor +${floorStart} above ground (0) and goes down ${goDown} floors into the basement levels. Which integer marks the lift's new floor?`,
    options,
    correctIndex,
    hint: `Move ${floorStart} steps down to reach 0, then count the remaining steps below zero as negative.`,
    shortcutTrick: `Compute +${floorStart} − ${goDown} = ${finalFloor}.`,
    explanationSteps: [
      `Moving down ${floorStart} floors reaches ground floor 0.`,
      `Moving ${goDown - floorStart} more floors below ground reaches floor ${finalFloor}.`,
    ],
    targetSeconds: 18,
  };
}

function generateClass6MentalQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const mode = randInt(0, 1);
  if (mode === 0) {
    const start = randInt(3, 14);
    const step = randInt(3, difficulty === 1 ? 7 : 12);
    const seq = [start, start + step, start + 2 * step, start + 3 * step];
    const nextVal = start + 4 * step;
    const { options, correctIndex } = buildOptions(`${nextVal}`, [
      `${nextVal + step}`,
      `${nextVal - 2}`,
      `${nextVal + 3}`,
    ]);
    return {
      id: `gen-c6-seq-${Date.now()}-${Math.random()}`,
      grade: 6,
      domain: 'mental',
      topic: 'Number & Skip-Count Patterns',
      axis: 'logicalPatterns',
      difficulty,
      prompt: `Find the next number in this Class 6 pattern sequence: ${seq.join(', ')}, ?`,
      options,
      correctIndex,
      hint: `Subtract each term from the next to discover the constant skip-count jump.`,
      shortcutTrick: `Every step adds +${step}, so ${seq[3]} + ${step} = ${nextVal}.`,
      explanationSteps: [
        `Constant difference = ${seq[1]} − ${seq[0]} = +${step}.`,
        `Next term = ${seq[3]} + ${step} = ${nextVal}.`,
      ],
      targetSeconds: 16,
      diagram: { type: 'series-arcs', terms: [...seq, '?'] },
    };
  }

  // Simple +1 / +2 Alphabet Shift Coding
  const words = ['MAP', 'SUN', 'CAT', 'PEN', 'BOX', 'RED'];
  const word = pickOne(words);
  const shift = difficulty === 1 ? 1 : 2;
  const encode = (w: string, s: number) =>
    w
      .split('')
      .map((ch) => String.fromCharCode(((ch.charCodeAt(0) - 65 + s) % 26) + 65))
      .join('');
  const sampleWord = words.find((w) => w !== word) ?? 'DOG';
  const sampleCoded = encode(sampleWord, shift);
  const targetCoded = encode(word, shift);
  const { options, correctIndex } = buildOptions(targetCoded, [
    encode(word, shift + 1),
    encode(word, shift + 2),
    word.split('').reverse().join(''),
  ]);
  return {
    id: `gen-c6-code-${Date.now()}-${Math.random()}`,
    grade: 6,
    domain: 'mental',
    topic: 'Alphabet Order & Simple Coding',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `In a simple alphabet code, ${sampleWord} is written as ${sampleCoded}. Using the same rule, how is ${word} written?`,
    options,
    correctIndex,
    hint: `Count how many letters forward each letter of ${sampleWord} shifts to become ${sampleCoded}.`,
    shortcutTrick: `Each letter moves +${shift} step(s) forward in A–Z → ${word} becomes ${targetCoded}.`,
    explanationSteps: [
      `Comparing ${sampleWord} → ${sampleCoded} shows a +${shift} letter shift.`,
      `Applying +${shift} to every letter in ${word} yields ${targetCoded}.`,
    ],
    targetSeconds: 20,
  };
}

function generateClass7MathQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const choice = randInt(0, 4);

  if (choice === 0) {
    // NCERT Class 7 Simple Equations (Ganita Prakash: Finding the Unknown)
    const a = randInt(2, difficulty === 1 ? 5 : 8);
    const x = randInt(3, 15);
    const b = randInt(4, 19);
    const c = a * x + b;
    const { options, correctIndex } = buildOptions(`x = ${x}`, [
      `x = ${x + 2}`,
      `x = ${Math.max(1, x - 2)}`,
      `x = ${x + a}`,
    ]);
    return {
      id: `gen-c7-eq-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'math',
      topic: 'Simple Equations',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `Solve the Class 7 simple equation for x: ${a}x + ${b} = ${c}`,
      options,
      correctIndex,
      hint: `Subtract ${b} from both sides first, then divide by ${a}.`,
      shortcutTrick: `Work backwards mentally: (${c} − ${b}) ÷ ${a} = ${x}.`,
      explanationSteps: [
        `Subtract ${b} from both sides: ${a}x = ${c - b}.`,
        `Divide by ${a}: x = ${c - b} ÷ ${a} = ${x}.`,
      ],
      targetSeconds: 20,
    };
  }

  if (choice === 1) {
    // NCERT Class 7 Triangles & Angle Properties (A Tale of Three Intersecting Lines)
    const a1 = randInt(35, 75);
    const a2 = randInt(40, 80);
    const ext = a1 + a2;
    const { options, correctIndex } = buildOptions(`${ext}°`, [
      `${180 - ext}°`,
      `${ext + 15}°`,
      `${Math.abs(a1 - a2) + 60}°`,
    ]);
    return {
      id: `gen-c7-tri-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'math',
      topic: 'Triangles & Angle Properties',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `Two interior opposite angles of a triangle measure ${a1}° and ${a2}°. What is the measure of the exterior angle formed by extending the third side?`,
      options,
      correctIndex,
      hint: `Use the Exterior Angle Property of a triangle.`,
      shortcutTrick: `Exterior angle always equals the sum of the two opposite interior angles: ${a1}° + ${a2}° = ${ext}°.`,
      explanationSteps: [
        `Third interior angle = 180° − (${a1}° + ${a2}°) = ${180 - ext}°.`,
        `Exterior angle = 180° − ${180 - ext}° = ${ext}°, which directly equals ${a1}° + ${a2}°.`,
      ],
      targetSeconds: 18,
    };
  }

  if (choice === 2) {
    // NCERT Class 7 Operations with Integers & Rational Fractions
    const startTemp = randInt(12, 24);
    const dropPerHour = randInt(3, 5);
    const hours = randInt(4, 7);
    const finalTemp = startTemp - dropPerHour * hours;
    const { options, correctIndex } = buildOptions(`${finalTemp}°C`, [
      `${finalTemp - dropPerHour}°C`,
      `${Math.abs(finalTemp)}°C`,
      `${startTemp - dropPerHour}°C`,
    ]);
    return {
      id: `gen-c7-int-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'math',
      topic: 'Integers & Rational Fractions',
      axis: 'quantitative',
      difficulty,
      prompt: `A cold-storage chamber starts at +${startTemp}°C and lowers its temperature by ${dropPerHour}°C every hour. What does the thermometer read after ${hours} hours?`,
      options,
      correctIndex,
      hint: `Multiply −${dropPerHour}°C by ${hours} hours, then add to +${startTemp}°C.`,
      shortcutTrick: `Net change = −${dropPerHour} × ${hours} = −${dropPerHour * hours}°C → ${startTemp} − ${dropPerHour * hours} = ${finalTemp}°C.`,
      explanationSteps: [
        `Temperature change in ${hours} hours = −${dropPerHour} × ${hours} = −${dropPerHour * hours}°C.`,
        `Final temperature = ${startTemp} + (−${dropPerHour * hours}) = ${finalTemp}°C.`,
      ],
      targetSeconds: 20,
    };
  }

  if (choice === 3) {
    // NCERT Class 7 Comparing Quantities & Simple Interest
    const principal = pickOne([2000, 3000, 4000, 5000, 8000]);
    const rate = pickOne([5, 6, 8, 10]);
    const years = randInt(2, 4);
    const si = (principal * rate * years) / 100;
    const { options, correctIndex } = buildOptions(`₹${si}`, [
      `₹${si + principal / 100}`,
      `₹${Math.round(si / years)}`,
      `₹${principal + si}`,
    ]);
    return {
      id: `gen-c7-pct-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'math',
      topic: 'Comparing Quantities & %',
      axis: 'quantitative',
      difficulty,
      prompt: `A student deposits ₹${principal} in a post-office savings account at ${rate}% per annum simple interest for ${years} years. How much total interest is earned?`,
      options,
      correctIndex,
      hint: `Use Simple Interest = (P × R × T) ÷ 100.`,
      shortcutTrick: `Drop two zeros from ₹${principal} (${principal / 100}) and multiply by ${rate} × ${years} = ${rate * years} → ₹${si}.`,
      explanationSteps: [
        `Simple Interest = (Principal × Rate × Time) / 100.`,
        `SI = (${principal} × ${rate} × ${years}) / 100 = ₹${si}.`,
      ],
      targetSeconds: 20,
    };
  }

  // NCERT Class 7 Perimeter & Area Basics
  const len = randInt(12, 24);
  const breadth = randInt(6, 11);
  const perimeter = 2 * (len + breadth);
  const area = len * breadth;
  const { options, correctIndex } = buildOptions(`${area} cm²`, [
    `${perimeter} cm²`,
    `${area + breadth} cm²`,
    `${2 * area} cm²`,
  ]);
  return {
    id: `gen-c7-area-${Date.now()}-${Math.random()}`,
    grade: 7,
    domain: 'math',
    topic: 'Perimeter & Area Basics',
    axis: 'geometryAlgebra',
    difficulty,
    prompt: `A rectangular wire frame has a perimeter of ${perimeter} cm and a breadth of ${breadth} cm. What area does the rectangle enclose?`,
    options,
    correctIndex,
    hint: `First find half-perimeter (length + breadth = ${perimeter / 2} cm) to get the length.`,
    shortcutTrick: `Length = (Perimeter ÷ 2) − Breadth = ${perimeter / 2} − ${breadth} = ${len} cm; Area = ${len} × ${breadth} = ${area} cm².`,
    explanationSteps: [
      `Half-perimeter = ${perimeter} ÷ 2 = ${len + breadth} cm.`,
      `Length = ${len + breadth} − ${breadth} = ${len} cm.`,
      `Area = ${len} × ${breadth} = ${area} cm².`,
    ],
    targetSeconds: 24,
  };
}

function generateClass9MathQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const choice = randInt(0, 4);

  if (choice === 0) {
    // NCERT Class 9 Polynomials: Remainder Theorem p(a)
    const a = randInt(1, 4);
    const k = randInt(2, 6);
    const c = randInt(3, 12);
    const val = a * a + k * a - c;
    const { options, correctIndex } = buildOptions(`${val}`, [
      `${val + 2 * a}`,
      `${a * a - k * a - c}`,
      `${val - 4}`,
    ]);
    return {
      id: `gen-c9-poly-${Date.now()}-${Math.random()}`,
      grade: 9,
      domain: 'math',
      topic: 'Polynomials & Factorisation',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `By the NCERT Remainder Theorem, what is the remainder when polynomial p(x) = x² + ${k}x − ${c} is divided by (x − ${a})?`,
      options,
      correctIndex,
      hint: `Set x − ${a} = 0 so x = ${a}, then evaluate p(${a}).`,
      shortcutTrick: `Substitute x = ${a} directly: (${a})² + ${k}(${a}) − ${c} = ${val}.`,
      explanationSteps: [
        `Zero of divisor (x − ${a}) is x = ${a}.`,
        `Remainder = p(${a}) = ${a * a} + ${k * a} − ${c} = ${val}.`,
      ],
      targetSeconds: 24,
    };
  }

  if (choice === 1) {
    // NCERT Class 9 Heron's Formula & Triangles
    const triples: [number, number, number][] = [
      [6, 8, 10],
      [9, 12, 15],
      [10, 24, 26],
      [12, 16, 20],
    ];
    const [a, b, c] = pickOne(triples);
    const area = (a * b) / 2;
    const s = (a + b + c) / 2;
    const { options, correctIndex } = buildOptions(`${area} cm²`, [
      `${area + s} cm²`,
      `${a * b} cm²`,
      `${Math.max(10, area - 12)} cm²`,
    ]);
    return {
      id: `gen-c9-heron-${Date.now()}-${Math.random()}`,
      grade: 9,
      domain: 'math',
      topic: "Heron's Formula & Triangles",
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `A triangular park has sides ${a} cm, ${b} cm, and ${c} cm. Using Heron's formula (semi-perimeter s = ${s} cm), find its area.`,
      options,
      correctIndex,
      hint: `Evaluate √(s(s − a)(s − b)(s − c)) with s = ${s}.`,
      shortcutTrick: `Check ${a}² + ${b}² = ${c}² first—it is a right triangle, so Area = ½ × ${a} × ${b} = ${area} cm².`,
      explanationSteps: [
        `Semi-perimeter s = (${a} + ${b} + ${c}) / 2 = ${s} cm.`,
        `Area = √(${s} × ${s - a} × ${s - b} × ${s - c}) = ${area} cm².`,
      ],
      targetSeconds: 28,
    };
  }

  if (choice === 2) {
    // NCERT Class 9 Surface Areas & Volumes (Right Circular Cone: 1/3 π r^2 h)
    const r = pickOne([3, 6, 7]);
    const h = pickOne([7, 14, 21]);
    const coneVol = Math.round(((1 / 3) * (22 / 7) * r * r * h));
    const cylVol = coneVol * 3;
    const { options, correctIndex } = buildOptions(`${coneVol} cm³`, [
      `${cylVol} cm³`,
      `${coneVol + 44} cm³`,
      `${Math.round(coneVol * 2)} cm³`,
    ]);
    return {
      id: `gen-c9-vol-${Date.now()}-${Math.random()}`,
      grade: 9,
      domain: 'math',
      topic: 'Surface Areas & Volumes',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `A right circular cone has base radius ${r} cm and height ${h} cm. Taking π = 22/7, what is its volume?`,
      options,
      correctIndex,
      hint: `Apply V = (1/3)πr²h and cancel 3 and 7 cleanly.`,
      shortcutTrick: `Cone volume is exactly one-third of cylinder πr²h: (1/3) × (22/7) × ${r}² × ${h} = ${coneVol} cm³.`,
      explanationSteps: [
        `Formula for cone volume: V = (1/3)πr²h.`,
        `V = (1/3) × (22/7) × ${r} × ${r} × ${h} = ${coneVol} cm³.`,
      ],
      targetSeconds: 28,
    };
  }

  if (choice === 3) {
    // NCERT Class 9 Number Systems & Surds (Fractional Exponents & Rationalisation)
    const base = pickOne([2, 3, 5]);
    const exp = pickOne([2, 3]);
    const inner = Math.pow(base, exp);
    const targetExp = pickOne([2, 3]);
    const ans = Math.pow(base, targetExp);
    const { options, correctIndex } = buildOptions(`${ans}`, [
      `${ans * base}`,
      `${base * targetExp}`,
      `${inner}`,
    ]);
    return {
      id: `gen-c9-num-${Date.now()}-${Math.random()}`,
      grade: 9,
      domain: 'math',
      topic: 'Number Systems & Surds',
      axis: 'quantitative',
      difficulty,
      prompt: `Using NCERT laws of exponents for real numbers, simplify (${inner})^(${targetExp}/${exp}).`,
      options,
      correctIndex,
      hint: `Rewrite ${inner} as ${base}^${exp}, then multiply exponents.`,
      shortcutTrick: `(${base}^${exp})^(${targetExp}/${exp}) cancels the ${exp} immediately, leaving ${base}^${targetExp} = ${ans}.`,
      explanationSteps: [
        `Express ${inner} as ${base}^${exp}.`,
        `Multiply powers: ${exp} × (${targetExp}/${exp}) = ${targetExp}.`,
        `Evaluate ${base}^${targetExp} = ${ans}.`,
      ],
      targetSeconds: 20,
    };
  }

  // NCERT Class 9 Coordinate Geometry
  const x = pickOne([-5, -3, 4, 6]);
  const y = pickOne([-4, 2, 5, -7]);
  const quadrant =
    x > 0 && y > 0
      ? 'Quadrant I (+, +)'
      : x < 0 && y > 0
        ? 'Quadrant II (−, +)'
        : x < 0 && y < 0
          ? 'Quadrant III (−, −)'
          : 'Quadrant IV (+, −)';
  const allQuads = [
    'Quadrant I (+, +)',
    'Quadrant II (−, +)',
    'Quadrant III (−, −)',
    'Quadrant IV (+, −)',
  ];
  const { options, correctIndex } = buildOptions(
    `${quadrant} · ${Math.abs(y)} units from x-axis`,
    allQuads
      .filter((q) => q !== quadrant)
      .map((q) => `${q} · ${Math.abs(x)} units from x-axis`)
  );
  return {
    id: `gen-c9-coord-${Date.now()}-${Math.random()}`,
    grade: 9,
    domain: 'math',
    topic: 'Coordinate Geometry',
    axis: 'geometryAlgebra',
    difficulty,
    prompt: `In the Cartesian plane, which quadrant contains point P(${x}, ${y}), and what is its perpendicular distance from the x-axis?`,
    options,
    correctIndex,
    hint: `Sign pair (${x > 0 ? '+' : '−'}, ${y > 0 ? '+' : '−'}) gives the quadrant; distance from x-axis equals |y|.`,
    shortcutTrick: `Perpendicular distance from the x-axis is always |y-coordinate| = |${y}| = ${Math.abs(y)} units.`,
    explanationSteps: [
      `Because x = ${x} and y = ${y}, the point lies in ${quadrant}.`,
      `Perpendicular distance from the x-axis is |y| = ${Math.abs(y)} units.`,
    ],
    targetSeconds: 20,
  };
}

function generateClass10MathQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const choice = randInt(0, 4);

  if (choice === 0) {
    // NCERT Class 10 Arithmetic Progressions: nth term
    const a = randInt(3, 12);
    const d = randInt(3, 8);
    const n = randInt(8, 16);
    const nth = a + (n - 1) * d;
    const { options, correctIndex } = buildOptions(`${nth}`, [
      `${a + n * d}`,
      `${nth - d}`,
      `${nth + a}`,
    ]);
    return {
      id: `gen-c10-ap-${Date.now()}-${Math.random()}`,
      grade: 10,
      domain: 'math',
      topic: 'Arithmetic Progressions',
      axis: 'quantitative',
      difficulty,
      prompt: `Find the ${n}th term of the Arithmetic Progression (AP): ${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}, ...`,
      options,
      correctIndex,
      hint: `Use aₙ = a + (n − 1)d with first term a = ${a} and common difference d = ${d}.`,
      shortcutTrick: `Count (n − 1) = ${n - 1} steps of +${d} from ${a}: ${a} + ${n - 1}×${d} = ${nth}.`,
      explanationSteps: [
        `First term a = ${a}, common difference d = ${d}.`,
        `a_${n} = ${a} + (${n} − 1) × ${d} = ${a} + ${(n - 1) * d} = ${nth}.`,
      ],
      targetSeconds: 22,
    };
  }

  if (choice === 1) {
    // NCERT Class 10 Quadratic Equations: sum & product of roots
    const r1 = randInt(2, 7);
    const r2 = randInt(r1 + 1, 10);
    const sum = r1 + r2;
    const prod = r1 * r2;
    const { options, correctIndex } = buildOptions(`Sum = ${sum}, Product = ${prod}`, [
      `Sum = −${sum}, Product = ${prod}`,
      `Sum = ${prod}, Product = ${sum}`,
      `Sum = ${sum}, Product = −${prod}`,
    ]);
    return {
      id: `gen-c10-quad-${Date.now()}-${Math.random()}`,
      grade: 10,
      domain: 'math',
      topic: 'Quadratic Equations',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `For the quadratic equation x² − ${sum}x + ${prod} = 0, what are the sum and product of its roots α and β?`,
      options,
      correctIndex,
      hint: `Compare with ax² + bx + c = 0 where α + β = −b/a and αβ = c/a.`,
      shortcutTrick: `With a = 1, α + β flips the middle sign (+${sum}) and αβ keeps the constant (+${prod}).`,
      explanationSteps: [
        `Here a = 1, b = −${sum}, c = ${prod}.`,
        `Sum of roots = −b/a = −(−${sum})/1 = ${sum}; Product = c/a = ${prod}/1 = ${prod}.`,
      ],
      targetSeconds: 20,
    };
  }

  if (choice === 2) {
    // NCERT Class 10 Applications of Trigonometry
    const dist = pickOne([15, 20, 30, 45]);
    const angle = pickOne([30, 45, 60]);
    const ans =
      angle === 45
        ? `${dist} m`
        : angle === 60
          ? `${dist}√3 m`
          : `${dist / 3 === Math.floor(dist / 3) ? `${dist / 3}√3` : `${dist}/√3`} m`;
    const { options, correctIndex } = buildOptions(ans, [
      `${dist * 2} m`,
      `${Math.round(dist / 2)} m`,
      `${dist}√2 m`,
    ]);
    return {
      id: `gen-c10-trig-${Date.now()}-${Math.random()}`,
      grade: 10,
      domain: 'math',
      topic: 'Trigonometry & Heights',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `From a point ${dist} m away from the foot of a vertical tower on level ground, the angle of elevation to its top is ${angle}°. What is the height of the tower?`,
      options,
      correctIndex,
      hint: `Use tan(${angle}°) = Height ÷ Base (${dist} m).`,
      shortcutTrick: `Height = Base × tan(${angle}°): tan 45° = 1, tan 60° = √3, tan 30° = 1/√3 = √3/3.`,
      explanationSteps: [
        `In the right triangle, tan(${angle}°) = h / ${dist}.`,
        `h = ${dist} × tan(${angle}°) = ${ans}.`,
      ],
      targetSeconds: 26,
    };
  }

  if (choice === 3) {
    // NCERT Class 10 Coordinate Distance & Circles (Tangent perpendicular to radius)
    const triples: [number, number, number][] = [
      [5, 12, 13],
      [6, 8, 10],
      [8, 15, 17],
      [9, 12, 15],
    ];
    const [r, tangentLen, opDist] = pickOne(triples);
    const { options, correctIndex } = buildOptions(`${r} cm`, [
      `${opDist - tangentLen} cm`,
      `${r + 2} cm`,
      `${Math.max(2, r - 2)} cm`,
    ]);
    return {
      id: `gen-c10-circle-${Date.now()}-${Math.random()}`,
      grade: 10,
      domain: 'math',
      topic: 'Coordinate Distance & Circles',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `From an external point Q, the length of the tangent to a circle is ${tangentLen} cm and the distance of Q from centre O is ${opDist} cm. What is the radius of the circle?`,
      options,
      correctIndex,
      hint: `A tangent at any point of a circle is perpendicular (90°) to the radius through the point of contact.`,
      shortcutTrick: `Centre O, contact point P, and Q form a right triangle: spot the (${r}, ${tangentLen}, ${opDist}) Pythagorean triple.`,
      explanationSteps: [
        `By NCERT Theorem 10.1, OP ⊥ PQ so ΔOPQ is right-angled at P.`,
        `r = √(${opDist}² − ${tangentLen}²) = √(${opDist * opDist - tangentLen * tangentLen}) = ${r} cm.`,
      ],
      targetSeconds: 22,
    };
  }

  // NCERT Class 10 Probability & Statistics
  const red = randInt(3, 6);
  const blue = randInt(4, 7);
  const green = randInt(2, 5);
  const total = red + blue + green;
  const { options, correctIndex } = buildOptions(`${blue}/${total}`, [
    `${red}/${total}`,
    `${green}/${total}`,
    `${red + blue}/${total}`,
  ]);
  return {
    id: `gen-c10-prob-${Date.now()}-${Math.random()}`,
    grade: 10,
    domain: 'math',
    topic: 'Probability & Statistics',
    axis: 'quantitative',
    difficulty,
    prompt: `A bag contains ${red} red, ${blue} blue, and ${green} green tokens. One token is drawn at random. What is P(blue)?`,
    options,
    correctIndex,
    hint: `Divide favourable blue outcomes (${blue}) by total outcomes (${red} + ${blue} + ${green}).`,
    shortcutTrick: `P(event) = Favourable ÷ Total = ${blue} ÷ ${total}.`,
    explanationSteps: [
      `Total tokens = ${red} + ${blue} + ${green} = ${total}.`,
      `Favourable blue tokens = ${blue}, so P(blue) = ${blue}/${total}.`,
    ],
    targetSeconds: 18,
  };
}

// ============================================================================
// 2. ALGORITHMIC MENTAL ABILITY GENERATORS FOR CLASSES 7, 9, AND 10
// ============================================================================

function generateClass7MentalQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const mode = randInt(0, 2);
  if (mode === 0) {
    const start = randInt(4, 15);
    const step = randInt(3, 8);
    const terms = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
    const next = start + 5 * step;
    const { options, correctIndex } = buildOptions(`${next}`, [
      `${next + step}`,
      `${next - 2}`,
      `${next + 2}`,
    ]);
    return {
      id: `gen-c7-men-ser-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'mental',
      topic: 'Arithmetic Pattern Series',
      axis: 'logicalPatterns',
      difficulty,
      prompt: `Find the missing next term in the Class 7 number pattern:`,
      options,
      correctIndex,
      hint: `Check the constant difference added from each term to the next.`,
      shortcutTrick: `Every step adds +${step}, so ${terms[4]} + ${step} = ${next}.`,
      explanationSteps: [
        `Constant difference = ${step}.`,
        `Next term = ${terms[4]} + ${step} = ${next}.`,
      ],
      targetSeconds: 18,
      diagram: { type: 'series-arcs', terms: [...terms, '?'] },
    };
  }

  if (mode === 1) {
    const shift = difficulty === 1 ? 1 : 2;
    const sample = 'LEAF';
    const target = 'HEAT';
    const enc = (w: string, s: number) =>
      w
        .split('')
        .map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + s) % 26) + 65))
        .join('');
    const codedSample = enc(sample, shift);
    const ans = enc(target, shift);
    const { options, correctIndex } = buildOptions(ans, [
      enc(target, shift + 1),
      enc(target, shift + 2),
      ans.slice(0, -1) + 'Z',
    ]);
    return {
      id: `gen-c7-men-code-${Date.now()}-${Math.random()}`,
      grade: 7,
      domain: 'mental',
      topic: 'Alphabet & Number Coding',
      axis: 'mentalSpeed',
      difficulty,
      prompt: `In a classroom cipher, "${sample}" is coded as "${codedSample}". How is "${target}" written in the same code?`,
      options,
      correctIndex,
      hint: `Compare how many letters forward "${sample[0]}" shifts to become "${codedSample[0]}".`,
      shortcutTrick: `Every letter shifts forward by +${shift}. Test the first and last letters to pick ${ans} rapidly.`,
      explanationSteps: [
        `Each letter moves +${shift} steps in the alphabet.`,
        `Applying +${shift} to "${target}" produces ${ans}.`,
      ],
      targetSeconds: 20,
    };
  }

  const east = pickOne([3, 6]);
  const north = east === 3 ? 4 : 8;
  const hyp = east === 3 ? 5 : 10;
  const { options, correctIndex } = buildOptions(`${hyp} km`, [
    `${east + north} km`,
    `${hyp + 2} km`,
    `${Math.max(2, hyp - 1)} km`,
  ]);
  return {
    id: `gen-c7-men-dir-${Date.now()}-${Math.random()}`,
    grade: 7,
    domain: 'mental',
    topic: 'Cardinal Direction Sense',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `A scout walks ${east} km East, turns left and walks ${north} km North. How far is the scout from the starting camp in a straight line?`,
    options,
    correctIndex,
    hint: `East and North form a 90° corner—spot the right-angled triangle.`,
    shortcutTrick: `Recognize the (${east}, ${north}, ${hyp}) right triangle immediately.`,
    explanationSteps: [
      `Distance = √(${east}² + ${north}²) = √(${east * east + north * north}) = ${hyp} km.`,
    ],
    targetSeconds: 20,
    diagram: {
      type: 'direction-grid',
      steps: [
        { dir: 'E', dist: east },
        { dir: 'N', dist: north },
      ],
    },
  };
}

function generateClass9MentalQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const start = randInt(2, 6);
  const d1 = randInt(3, 6);
  const inc = randInt(2, 4);
  const terms = [start];
  let gap = d1;
  for (let i = 0; i < 4; i++) {
    terms.push(terms[terms.length - 1] + gap);
    gap += inc;
  }
  const next = terms[4] + gap;
  const { options, correctIndex } = buildOptions(`${next}`, [
    `${next + inc}`,
    `${next - inc}`,
    `${terms[4] + d1}`,
  ]);
  return {
    id: `gen-c9-men-ser-${Date.now()}-${Math.random()}`,
    grade: 9,
    domain: 'mental',
    topic: 'Second-Order & Square Series',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `Inspect the growing second-order difference sequence below and predict the missing term:`,
    options,
    correctIndex,
    hint: `Write the gaps between terms (+${d1}, +${d1 + inc}, +${d1 + 2 * inc}, +${d1 + 3 * inc}...) and observe the second row.`,
    shortcutTrick: `Second difference is constant (+${inc}), so the next jump is ${gap}. Add ${gap} to ${terms[4]} = ${next}.`,
    explanationSteps: [
      `First differences: +${d1}, +${d1 + inc}, +${d1 + 2 * inc}, +${d1 + 3 * inc}.`,
      `Gap increases by +${inc} each step, giving next gap +${gap}.`,
      `Next term = ${terms[4]} + ${gap} = ${next}.`,
    ],
    targetSeconds: 24,
    diagram: { type: 'series-arcs', terms: [...terms, '?'] },
  };
}

function generateClass10MentalQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const start = randInt(2, 5);
  const k = pickOne([-1, 1, 2, 3]);
  const terms = [start];
  for (let i = 0; i < 4; i++) {
    terms.push(terms[terms.length - 1] * 2 + k);
  }
  const next = terms[4] * 2 + k;
  const kStr = k > 0 ? `+ ${k}` : `− ${Math.abs(k)}`;
  const { options, correctIndex } = buildOptions(`${next}`, [
    `${next + 2}`,
    `${next - 2}`,
    `${terms[4] * 2}`,
  ]);
  return {
    id: `gen-c10-men-ser-${Date.now()}-${Math.random()}`,
    grade: 10,
    domain: 'mental',
    topic: 'Compound Sequences & Matrices',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `This Class 10 compound sequence combines doubling with a constant offset. What replaces the question mark?`,
    options,
    correctIndex,
    hint: `Compare each term with double the previous term.`,
    shortcutTrick: `Rule is Next = (2 × Previous) ${kStr} → (2 × ${terms[4]}) ${kStr} = ${next}.`,
    explanationSteps: [
      `Each term satisfies Next = 2 × Previous ${kStr}.`,
      `Apply to ${terms[4]}: 2(${terms[4]}) ${kStr} = ${next}.`,
    ],
    targetSeconds: 24,
    diagram: { type: 'series-arcs', terms: [...terms, '?'] },
  };
}

// ============================================================================
// 3. NCERT CURATED BANK FOR CLASSES 7, 9, AND 10 (ALL 4 SUBJECTS)
// ============================================================================

export const MULTI_CLASS_CURATED_QUESTIONS: AptitudeQuestion[] = [
  // ==================== CLASS 7 (NCERT Ganita Prakash / Curiosity / Exploring Society) ====================
  {
    id: 'c7-men-sym-1',
    grade: 7,
    domain: 'mental',
    topic: 'Mirror Symmetry & Counting',
    axis: 'logicalPatterns',
    difficulty: 1,
    prompt: `Which capital English letter looks identical to itself after reflection in a vertical plane mirror held alongside it?`,
    options: ['M', 'N', 'R', 'S'],
    correctIndex: 0,
    hint: `Look for a letter with bilateral vertical symmetry down its centre line.`,
    shortcutTrick: `A, H, I, M, O, T, U, V, W, X, Y have vertical symmetry and stay unchanged in a vertical mirror.`,
    explanationSteps: [
      `Lateral inversion flips left and right.`,
      `Only M is symmetric left-to-right about its vertical centre axis.`,
    ],
    targetSeconds: 16,
  },
  {
    id: 'c7-men-count-1',
    grade: 7,
    domain: 'mental',
    topic: 'Mirror Symmetry & Counting',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `A staircase has 4 horizontal segments drawn side-by-side in a single straight row inside a large triangle from its top vertex to its base. How many total triangles are formed?`,
    options: ['10 triangles', '4 triangles', '8 triangles', '6 triangles'],
    correctIndex: 0,
    hint: `Count 1-unit, 2-unit, 3-unit, and 4-unit triangles by summing 1 + 2 + 3 + 4.`,
    shortcutTrick: `For n base segments joined to a shared top vertex, total triangles = n(n + 1) ÷ 2 = 4 × 5 ÷ 2 = 10.`,
    explanationSteps: [
      `4 single triangles + 3 pairs + 2 triples + 1 whole triangle = 10 triangles.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c7-sci-heat-1',
    grade: 7,
    domain: 'science',
    topic: 'Heat & Temperature Scales',
    axis: 'scientificInquiry',
    difficulty: 1,
    prompt: `Why do stainless steel cooking pans often have wooden or bakelite handles?`,
    options: [
      'Wood and bakelite are thermal insulators that slow heat conduction to the hand',
      'Wood conducts heat faster than steel to cool the food quickly',
      'Bakelite converts thermal energy directly into magnetic energy',
      'Steel cannot transfer heat by conduction',
    ],
    correctIndex: 0,
    hint: `Compare thermal conductivity of metals vs. wood/bakelite.`,
    shortcutTrick: `Metals conduct heat rapidly; insulators like bakelite block conduction to protect your hand.`,
    explanationSteps: [
      `Metals such as steel allow fast heat conduction from the stove.`,
      `Insulators trap heat transfer so handles remain safe to grip.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c7-sci-heat-2',
    grade: 7,
    domain: 'science',
    topic: 'Heat & Temperature Scales',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `During a sunny afternoon along the coast, why does cool breeze blow from the sea toward the land (sea breeze)?`,
    options: [
      'Land heats faster than seawater, causing warm air over land to rise and cooler air from the sea to rush in by convection',
      'Ocean waves mechanically push wind onto beaches',
      'Seawater heats up twice as fast as dry sand',
      'Air stops moving vertically above coastal land',
    ],
    correctIndex: 0,
    hint: `Recall NCERT Class 7 Heat Transfer in Nature: convection currents between land and sea.`,
    shortcutTrick: `Daytime: Land warms fast → air rises (low pressure) → Sea Breeze moves from Sea to Land.`,
    explanationSteps: [
      `Land absorbs solar heat faster than water, warming the air above it.`,
      `Warm land air rises and denser cool air over the sea flows inland to take its place.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c7-sci-acid-1',
    grade: 7,
    domain: 'science',
    topic: 'Acids, Bases & Indicators',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A drop of soap solution turns a turmeric indicator strip reddish-brown. When lemon juice is added on top, the colour reverts toward yellow. Why?`,
    options: [
      'Citric acid in lemon juice neutralises the basic soap solution',
      'Lemon juice increases the alkalinity of soap',
      'Turmeric only reacts permanently with pure water',
      'Soap turns acidic when exposed to sunlight',
    ],
    correctIndex: 0,
    hint: `Recall how turmeric behaves with bases vs. neutral/acidic solutions.`,
    shortcutTrick: `Base turns turmeric red; adding acid neutralises the base back toward yellow.`,
    explanationSteps: [
      `Soap solution is basic and turns turmeric reddish-brown.`,
      `Lemon juice contains citric acid, neutralising the base and restoring yellow.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c7-sci-change-1',
    grade: 7,
    domain: 'science',
    topic: 'Physical & Chemical Changes',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `When an iron nail is dipped into blue copper sulphate solution, the solution turns green and a brown deposit forms on the nail. How is this classified?`,
    options: [
      'A chemical change, because new substances (iron sulphate and copper) are formed',
      'A physical change, because only the temperature drops',
      'Pure evaporation of water crystals',
      'Reversible melting of iron',
    ],
    correctIndex: 0,
    hint: `Check whether new chemical substances appear (NCERT Class 7 Physical & Chemical Changes).`,
    shortcutTrick: `Colour change + new copper deposit = new chemical products → irreversible chemical change.`,
    explanationSteps: [
      `Iron displaces copper to form green iron sulphate solution and brown copper coating.`,
      `Formation of new substances defines a chemical change.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c7-sci-circuit-1',
    grade: 7,
    domain: 'science',
    topic: 'Electric Circuits & Heating',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `An electric fuse wire inside a household circuit melts and breaks when excess current flows. Which physical effect enables this safety mechanism?`,
    options: [
      'Heating effect of electric current on a low-melting-point alloy wire',
      'Magnetic repulsion pushing the copper wire apart',
      'Chemical electrolysis dissolving the plastic switch',
      'Static friction cooling the filament',
    ],
    correctIndex: 0,
    hint: `Think about why fuse wire uses a low-melting-point alloy.`,
    shortcutTrick: `High current → Joule heating → low-melting fuse melts first to protect appliances.`,
    explanationSteps: [
      `Current produces heat in conductors.`,
      `Fuse alloys melt promptly above safe current ratings, opening the circuit.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c7-sci-plant-1',
    grade: 7,
    domain: 'science',
    topic: 'Respiration & Plant Transport',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `Which pair of plant vascular tissues transports water/minerals upward from roots and food from leaves respectively?`,
    options: [
      'Xylem carries water & minerals upward; Phloem distributes food throughout the plant',
      'Phloem carries water upward; Xylem carries oxygen downward',
      'Stomata pump soil minerals into the stem',
      'Chlorophyll carries sugars directly to roots',
    ],
    correctIndex: 0,
    hint: `Remember NCERT Class 7 Life Processes in Plants.`,
    shortcutTrick: `Xylem = Water (Xy-W), Phloem = Food (Ph-F sound match!).`,
    explanationSteps: [
      `Xylem vessels form continuous channels for water and dissolved minerals from roots to leaves.`,
      `Phloem translocates sugars synthesized in leaves to growing and storage organs.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c7-soc-atmo-1',
    grade: 7,
    domain: 'social',
    topic: 'Earth Interior & Atmosphere',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Which layer of Earth's atmosphere contains almost all weather phenomena (clouds, rainfall, thunderstorms) and the highest air density?`,
    options: ['Troposphere', 'Stratosphere', 'Mesosphere', 'Thermosphere'],
    correctIndex: 0,
    hint: `It is the lowest atmospheric layer stretching up to roughly 13 km.`,
    shortcutTrick: `Troposphere = lowest layer where weather lives; Stratosphere sits above it with the ozone layer.`,
    explanationSteps: [
      `The troposphere holds most atmospheric water vapour and air mass.`,
      `Weather systems form and circulate inside the troposphere.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c7-soc-water-1',
    grade: 7,
    domain: 'social',
    topic: 'Water Cycle & Ocean Currents',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In NCERT Class 7 Geography, why do coastal areas where warm and cold ocean currents meet become some of the world's richest fishing grounds?`,
    options: [
      'Nutrient mixing supports abundant plankton growth, attracting large fish populations',
      'Cold currents boil seawater at the surface',
      'Tides stop completely where currents meet',
      'Salinity drops to zero near warm currents',
    ],
    correctIndex: 0,
    hint: `Think about plankton food supply where warm and cold waters converge.`,
    shortcutTrick: `Warm + Cold currents mix nutrients → booming plankton → thriving fisheries (plus foggy navigation).`,
    explanationSteps: [
      `Mixing warm and cold waters brings nutrients upward, boosting phytoplankton growth.`,
      `Dense plankton sustains rich marine ecosystems and commercial fisheries.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c7-soc-gov-1',
    grade: 7,
    domain: 'social',
    topic: 'State Government & Equality',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In an Indian State Legislative Assembly, citizens elect MLAs. Who forms the State Council of Ministers and leads executive decisions?`,
    options: [
      'The majority party or coalition MLAs led by the Chief Minister',
      'The District Magistrate appointed by the municipal board',
      'Only members of the Supreme Court bench',
      'The Governor acting without any elected MLAs',
    ],
    correctIndex: 0,
    hint: `Track how legislative majority translates into state executive leadership.`,
    shortcutTrick: `Voters elect MLAs → majority coalition selects Chief Minister + Council of Ministers.`,
    explanationSteps: [
      `MLAs from the majority party/coalition choose the Chief Minister.`,
      `The Chief Minister and ministers remain accountable to the State Legislative Assembly.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c7-soc-emp-1',
    grade: 7,
    domain: 'social',
    topic: 'Medieval Kingdoms & Heritage',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In NCERT Class 7 History & *Exploring Society*, why did transition "from Barter to Money" expand long-distance markets across empires?`,
    options: [
      'Standardised coins eliminated the need for a double coincidence of wants and eased transport',
      'Coins could only be spent inside a single village',
      'Barter required every merchant to carry gold scales for each loaf of bread',
      'Money stopped merchants from trading across regions',
    ],
    correctIndex: 0,
    hint: `Compare trading grain directly for pottery vs. using a widely accepted medium of exchange.`,
    shortcutTrick: `Money solves the "double coincidence of wants" problem and acts as a portable store of value.`,
    explanationSteps: [
      `Barter requires both traders to want exactly what the other offers.`,
      `Standardised coinage gave empires a portable, trusted medium for taxation and trade.`,
    ],
    targetSeconds: 20,
  },

  // ==================== CLASS 9 (NCERT Class 9 Maths / Science / Social) ====================
  {
    id: 'c9-men-venn-1',
    grade: 9,
    domain: 'mental',
    topic: 'Logical Venn & Syllogisms',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `Given: "All squares are rectangles" and "All rectangles are parallelograms." Which conclusion MUST follow logically?`,
    options: [
      'All squares are parallelograms',
      'All parallelograms are squares',
      'Some squares are not rectangles',
      'No parallelogram is a rectangle',
    ],
    correctIndex: 0,
    hint: `Draw nested Venn circles: Squares inside Rectangles inside Parallelograms.`,
    shortcutTrick: `Subset chain A ⊂ B ⊂ C guarantees A ⊂ C (All squares are parallelograms).`,
    explanationSteps: [
      `Every square belongs to Rectangles, and every rectangle belongs to Parallelograms.`,
      `Therefore every square is necessarily a parallelogram.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c9-men-blood-1',
    grade: 9,
    domain: 'mental',
    topic: 'Blood Relations & Coded Logic',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `Pointing to a photograph, Kabir says: "He is the only son of my grandfather's only daughter." If Kabir's mother has no brothers, how is the boy in the photograph related to Kabir?`,
    options: [
      'Kabir himself (or his brother)',
      'Kabir’s uncle',
      'Kabir’s grandfather',
      'Kabir’s nephew',
    ],
    correctIndex: 0,
    hint: `Start from "my grandfather's only daughter" — who is she to Kabir?`,
    shortcutTrick: `Grandfather's only daughter (with no brothers) = Kabir's mother → her son = Kabir himself (or brother).`,
    explanationSteps: [
      `Kabir's grandfather's only daughter is Kabir's mother.`,
      `The only son of Kabir's mother is Kabir himself.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c9-men-cube-1',
    grade: 9,
    domain: 'mental',
    topic: 'Cube Nets & Spatial Folding',
    axis: 'logicalPatterns',
    difficulty: 3,
    prompt: `A solid 3 cm × 3 cm × 3 cm cube painted blue on all outer faces is sliced into 27 unit cubes (1 cm × 1 cm × 1 cm). How many unit cubes have EXACTLY TWO faces painted blue?`,
    options: ['12 cubes', '8 cubes', '6 cubes', '1 cube'],
    correctIndex: 0,
    hint: `Two-face painted cubes sit strictly along the middle of the 12 edges (not at corners).`,
    shortcutTrick: `For an n × n × n cube, 2-face painted count = 12(n − 2) = 12(3 − 2) = 12 cubes.`,
    explanationSteps: [
      `A cube has 12 edges; on a 3×3×3 cube each edge has 1 middle unit cube between two corners.`,
      `12 edges × 1 middle cube per edge = 12 cubes.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'c9-sci-motion-1',
    grade: 9,
    domain: 'science',
    topic: 'Laws of Motion & Inertia',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A 4 kg trolley initially at rest experiences a constant unbalanced horizontal force of 24 N on a frictionless track. What is its speed after 3 seconds?`,
    options: ['18 m/s', '6 m/s', '12 m/s', '72 m/s'],
    correctIndex: 0,
    hint: `First find acceleration using a = F / m, then use v = u + at.`,
    shortcutTrick: `a = 24 ÷ 4 = 6 m/s² → speed after 3 s = 6 × 3 = 18 m/s.`,
    explanationSteps: [
      `By Newton's Second Law, a = F / m = 24 / 4 = 6 m/s².`,
      `Since u = 0, v = 0 + 6 × 3 = 18 m/s.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'c9-sci-work-1',
    grade: 9,
    domain: 'science',
    topic: 'Work, Energy & Power',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `According to NCERT Class 9 Work and Energy, a 2 kg ball is moving at 6 m/s. What is its kinetic energy (KE = ½mv²)?`,
    options: ['36 J', '12 J', '72 J', '18 J'],
    correctIndex: 0,
    hint: `Square velocity first (6² = 36), then multiply by ½ × 2 kg.`,
    shortcutTrick: `½ × 2 × 6² = 1 × 36 = 36 Joules.`,
    explanationSteps: [
      `KE = ½ m v² = ½ × 2 × 6² = 36 J.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c9-sci-mole-1',
    grade: 9,
    domain: 'science',
    topic: 'Atoms, Molecules & Mole Concept',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `What is the molar mass of water (H₂O), given atomic masses H = 1 u and O = 16 u, and how many moles are in 54 g of water?`,
    options: ['18 g/mol · 3 moles', '17 g/mol · 3 moles', '18 g/mol · 2 moles', '34 g/mol · 1.5 moles'],
    correctIndex: 0,
    hint: `Add 2(1) + 16 for H₂O, then divide 54 g by that molar mass.`,
    shortcutTrick: `H₂O = 2 + 16 = 18 g/mol → 54 ÷ 18 = 3 moles.`,
    explanationSteps: [
      `Molecular mass of H₂O = 2×1 + 16 = 18 u → molar mass = 18 g/mol.`,
      `Number of moles n = Given mass / Molar mass = 54 / 18 = 3 moles.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'c9-sci-grav-1',
    grade: 9,
    domain: 'science',
    topic: 'Gravitation & Buoyancy',
    axis: 'scientificInquiry',
    difficulty: 3,
    prompt: `If the distance between two masses is doubled while keeping both masses constant, how does the gravitational force between them change?`,
    options: [
      'It becomes 1/4 of the original force',
      'It becomes 1/2 of the original force',
      'It doubles',
      'It remains unchanged',
    ],
    correctIndex: 0,
    hint: `Use Newton's Universal Law of Gravitation: F ∝ 1 / d².`,
    shortcutTrick: `Inverse-square law: doubling distance divides force by 2² = 4.`,
    explanationSteps: [
      `Gravitational force F = G m₁ m₂ / d².`,
      `Replacing d with 2d gives F' = F / 4.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c9-sci-cell-1',
    grade: 9,
    domain: 'science',
    topic: 'Cell Organelles & Tissues',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `In NCERT Class 9 Biology, why are mitochondria called the "powerhouses of the cell", and what energy molecule do they synthesize?`,
    options: [
      'They perform cellular respiration to release energy stored as ATP',
      'They store sunlight directly as green chlorophyll',
      'They digest worn-out cell parts with hydrolytic enzymes',
      'They pump water across the outer cellulose wall',
    ],
    correctIndex: 0,
    hint: `Distinguish mitochondria (ATP), chloroplasts (photosynthesis), and lysosomes (suicide bags).`,
    shortcutTrick: `Mitochondria → folded inner cristae → ATP synthesis.`,
    explanationSteps: [
      `Mitochondria oxidize food molecules using oxygen to generate ATP (Adenosine Triphosphate).`,
      `ATP acts as the cell's universal energy currency.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c9-soc-demo-1',
    grade: 9,
    domain: 'social',
    topic: 'Constitutional Design & Elections',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Why does India establish an independent Election Commission rather than letting the sitting government supervise ballot counting?`,
    options: [
      'To ensure free, fair elections without executive pressure or partisan bias',
      'So only candidates from the ruling party can contest Lok Sabha seats',
      'To abolish the need for a Secret Ballot',
      'Because Parliament cannot pass laws about roads and schools',
    ],
    correctIndex: 0,
    hint: `Consider what happens if the referee of a match belongs to one of the playing teams.`,
    shortcutTrick: `Independent oversight protects the Model Code of Conduct and voter fairness.`,
    explanationSteps: [
      `Free and fair elections require an impartial authority independent of the ruling government.`,
      `The Election Commission enforces rules, updates voter rolls, and oversees counting neutrally.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c9-soc-geo-1',
    grade: 9,
    domain: 'social',
    topic: 'India Size, Drainage & Monsoon',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Why does the western coast of India (windward side of the Western Ghats) receive heavy monsoon rain while regions just east of the Ghats stay much drier?`,
    options: [
      'Moist monsoon winds rise and cool on the windward slope, creating a rain-shadow zone behind the mountains',
      'Ocean currents freeze air along the Arabian Sea',
      'The eastern plateau sits directly on the equator',
      'Rivers flow uphill toward the coast',
    ],
    correctIndex: 0,
    hint: `Recall orographic rainfall and rain-shadow effects.`,
    shortcutTrick: `Windward ascent condenses moisture → dry descending air creates a leeward rain-shadow.`,
    explanationSteps: [
      `Southwest monsoon winds hit the Western Ghats, rise, cool, and drop heavy rain.`,
      `As air descends on the leeward Deccan side, it warms and holds moisture, reducing rainfall.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'c9-soc-hist-1',
    grade: 9,
    domain: 'social',
    topic: 'French Revolution & Modern History',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Why did the Third Estate representatives walk out of France's Estates-General in 1789 and form the National Assembly?`,
    options: [
      'Voting was conducted as "one vote per Estate", letting the First and Second Estates always outvote the Third 2-to-1',
      'The First Estate demanded equal taxes on nobles and clergy immediately',
      'France had already abolished the monarchy in 1785',
      'Only peasants were allowed inside the Palace of Versailles',
    ],
    correctIndex: 0,
    hint: `Recall NCERT Class 9 History Ch 1: each Estate had 1 collective vote instead of 1 vote per representative.`,
    shortcutTrick: `Third Estate (98% of France) demanded 1-member-1-vote; refused → Tennis Court Oath.`,
    explanationSteps: [
      `Although the Third Estate sent 600 delegates (matching the 300+300 of the Clergy and Nobility), voting by Estate kept power 2:1.`,
      `Walking out to form the National Assembly launched the French Revolution.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c9-soc-econ-1',
    grade: 9,
    domain: 'social',
    topic: 'People as Resource & Poverty',
    axis: 'socialData',
    difficulty: 2,
    prompt: `A family farm needs only 4 workers for maximum crop output, yet all 7 family members work on the same plot without increasing total yield. What is this called in NCERT Economics?`,
    options: [
      'Disguised unemployment',
      'Seasonal frictional surplus',
      'High-skill capital formation',
      'Monetary inflation',
    ],
    correctIndex: 0,
    hint: `More people appear employed than are actually needed productively.`,
    shortcutTrick: `Extra workers whose marginal contribution is zero = Disguised unemployment.`,
    explanationSteps: [
      `When removing 3 workers leaves total farm output unchanged, their contribution is zero.`,
      `NCERT Class 9 Economics identifies this widespread rural pattern as disguised unemployment.`,
    ],
    targetSeconds: 20,
  },

  // ==================== CLASS 10 (NCERT Rationalised 10th Board Syllabus) ====================
  {
    id: 'c10-men-cond-1',
    grade: 10,
    domain: 'mental',
    topic: 'Conditional Statement Deduction',
    axis: 'logicalPatterns',
    difficulty: 3,
    prompt: `Statement: "If a triangle is equilateral, then all three of its angles equal 60°." Which statement is logically guaranteed (the contrapositive)?`,
    options: [
      'If a triangle does not have all three angles equal to 60°, it is not equilateral',
      'If a triangle has one 60° angle, it must be equilateral',
      'If a triangle is not equilateral, none of its angles are 60°',
      'A triangle cannot have two equal sides',
    ],
    correctIndex: 0,
    hint: `Contrapositive of "If P then Q" is "If NOT Q then NOT P".`,
    shortcutTrick: `"If P → Q" is always logically identical to "If not Q → not P".`,
    explanationSteps: [
      `Let P = triangle is equilateral, Q = all angles are 60°.`,
      `Only the contrapositive (¬Q → ¬P) is guaranteed true whenever P → Q is true.`,
    ],
    targetSeconds: 26,
  },
  {
    id: 'c10-men-case-2',
    grade: 10,
    domain: 'mental',
    topic: 'Multi-Variable Analytical Caselets',
    axis: 'logicalPatterns',
    difficulty: 3,
    prompt: `Four subjects (Math, Physics, Chemistry, History) are scheduled from Period 1 to Period 4. Physics must come immediately before Chemistry. History cannot be Period 1 or Period 4. If Math is Period 4, what is Period 1?`,
    options: ['Physics', 'Chemistry', 'History', 'Math'],
    correctIndex: 0,
    hint: `Place Math at 4 first, then check where the consecutive pair (Physics, Chemistry) can sit without pushing History to 1.`,
    shortcutTrick: `Math = 4 leaves slots {1, 2, 3}. History ≠ 1 → History = 3, forcing Physics = 1 and Chemistry = 2.`,
    explanationSteps: [
      `Slot 4 = Math.`,
      `Physics must immediately precede Chemistry, so they occupy either (1,2) or (2,3).`,
      `Since History cannot be 1 or 4, History takes Slot 3, leaving Physics = Slot 1 and Chemistry = Slot 2.`,
    ],
    targetSeconds: 28,
  },
  {
    id: 'c10-men-bear-1',
    grade: 10,
    domain: 'mental',
    topic: 'Spatial Projection & Bearings',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `A ship sails from port on a clockwise compass bearing of 090° (due East) for 8 km, then turns clockwise by 90° to sail 6 km. What is its new compass direction and distance from port?`,
    options: [
      'Sailing due South (180°) · 10 km from port',
      'Sailing due North (000°) · 14 km from port',
      'Sailing due West (270°) · 10 km from port',
      'Sailing due South (180°) · 14 km from port',
    ],
    correctIndex: 0,
    hint: `Turning 90° clockwise from East (090°) points to 180°.`,
    shortcutTrick: `090° + 90° = 180° (South); (8, 6, 10) right triangle gives 10 km straight-line distance.`,
    explanationSteps: [
      `Clockwise 90° from East (090°) is South (180°).`,
      `Straight-line distance = √(8² + 6²) = 10 km.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c10-sci-ohm-1',
    grade: 10,
    domain: 'science',
    topic: "Electricity & Ohm's Law",
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `Two resistors of 4 Ω and 8 Ω are connected in series across a 24 V battery. Using Ohm's Law (V = IR), what current flows through the circuit?`,
    options: ['2 A', '3 A', '6 A', '0.5 A'],
    correctIndex: 0,
    hint: `In series, total resistance R_total = R₁ + R₂.`,
    shortcutTrick: `R_total = 4 + 8 = 12 Ω → I = V / R = 24 / 12 = 2 A.`,
    explanationSteps: [
      `Series total resistance R = 4 Ω + 8 Ω = 12 Ω.`,
      `Current I = V / R = 24 V / 12 Ω = 2 A.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c10-sci-ohm-2',
    grade: 10,
    domain: 'science',
    topic: "Electricity & Ohm's Law",
    axis: 'scientificInquiry',
    difficulty: 3,
    prompt: `Two identical 12 Ω resistors are connected in parallel across a 12 V supply. What is the total power dissipated (P = V² / R_eq)?`,
    options: ['24 W', '12 W', '6 W', '48 W'],
    correctIndex: 0,
    hint: `Find parallel equivalent resistance R_eq = 12 / 2 first.`,
    shortcutTrick: `Two equal 12 Ω in parallel = 6 Ω → P = 12² / 6 = 144 / 6 = 24 W.`,
    explanationSteps: [
      `Parallel R_eq = (12 × 12) / (12 + 12) = 6 Ω.`,
      `Total current I = 12 / 6 = 2 A, so P = V × I = 12 × 2 = 24 W.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'c10-sci-lens-1',
    grade: 10,
    domain: 'science',
    topic: 'Refraction, Lenses & Eye',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A convex lens has a focal length of +25 cm (+0.25 m). What is the optical power of this lens in dioptres (D)?`,
    options: ['+4 D', '+2.5 D', '−4 D', '+0.25 D'],
    correctIndex: 0,
    hint: `Convert focal length f to metres first, then use P = 1 / f.`,
    shortcutTrick: `P = 1 / (+0.25 m) = +4 D (convex converging lenses always have + power).`,
    explanationSteps: [
      `f = +25 cm = +0.25 m.`,
      `Power P = 1 / f = 1 / 0.25 = +4 D.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c10-sci-chem-1',
    grade: 10,
    domain: 'science',
    topic: 'Chemical Reactions & pH',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `Solution A has pH 3 and Solution B has pH 9. Which statement accurately identifies them and their reaction when mixed?`,
    options: [
      'A is acidic and B is basic; mixing them causes neutralisation producing salt and water',
      'Both A and B are strong bases',
      'A is neutral while B is strongly acidic',
      'Mixing them produces only pure oxygen gas',
    ],
    correctIndex: 0,
    hint: `On the 0–14 pH scale, values < 7 are acidic and > 7 are basic.`,
    shortcutTrick: `pH < 7 = Acid, pH > 7 = Base; Acid + Base → Salt + Water (neutralisation).`,
    explanationSteps: [
      `pH 3 < 7 (acidic) and pH 9 > 7 (basic).`,
      `Reacting an acid with a base drives a neutralisation reaction forming salt and water.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c10-sci-carb-1',
    grade: 10,
    domain: 'science',
    topic: 'Metals, Carbon & Reactivity',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `In NCERT Class 10 Carbon and its Compounds, which general formula represents saturated alkanes, and what is propane's formula (n = 3)?`,
    options: [
      'CₙH₂ₙ₊₂ · C₃H₈',
      'CₙH₂ₙ · C₃H₆',
      'CₙH₂ₙ₋₂ · C₃H₄',
      'CₙHₙ · C₃H₃',
    ],
    correctIndex: 0,
    hint: `Substitute n = 3 into the alkane formula with single covalent bonds only.`,
    shortcutTrick: `Alkanes: 2n + 2 hydrogens (3 carbons → 2×3 + 2 = 8 → C₃H₈).`,
    explanationSteps: [
      `Saturated hydrocarbons (alkanes) follow CₙH₂ₙ₊₂.`,
      `For n = 3 (propane): C₃H₂₍₃₎₊₂ = C₃H₈.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c10-sci-bio-1',
    grade: 10,
    domain: 'science',
    topic: 'Life Processes & Heredity',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `In Mendel's Class 10 monohybrid cross between tall (TT) and dwarf (tt) pea plants, what phenotypic ratio appears in the F₂ generation?`,
    options: [
      '3 Tall : 1 Dwarf',
      '1 Tall : 1 Dwarf',
      '2 Tall : 2 Dwarf',
      '100% Dwarf',
    ],
    correctIndex: 0,
    hint: `Cross two F₁ hybrids (Tt × Tt) in a Punnett square.`,
    shortcutTrick: `Tt × Tt gives genotypes TT, Tt, Tt, tt → 3 Tall (TT + 2 Tt) : 1 Dwarf (tt).`,
    explanationSteps: [
      `F₁ generation is 100% heterozygous Tall (Tt).`,
      `Selfing Tt × Tt gives 1 TT : 2 Tt : 1 tt → 3 Tall : 1 Dwarf phenotype.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c10-soc-nat-1',
    grade: 10,
    domain: 'social',
    topic: 'Nationalism in India & Europe',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Which landmark 1930 event led by Mahatma Gandhi from Sabarmati Ashram to Dandi launched the nationwide Civil Disobedience Movement?`,
    options: [
      'The Salt March breaking the colonial Salt Law monopoly',
      'The Partition of Bengal in 1905',
      'The Quit India Resolution of 1942',
      'The Treaty of Vienna in 1815',
    ],
    correctIndex: 0,
    hint: `Gandhi chose a household staple taxed unfairly by the British crown.`,
    shortcutTrick: `1930 Dandi Salt March → Civil Disobedience; 1920–22 → Non-Cooperation; 1942 → Quit India.`,
    explanationSteps: [
      `On 12 March 1930, Gandhi marched 240 miles to Dandi and manufactured salt on 6 April 1930.`,
      `Salt united every class against colonial taxation, sparking Civil Disobedience.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c10-soc-fed-1',
    grade: 10,
    domain: 'social',
    topic: 'Federalism & Power Sharing',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In India's three-list constitutional division of powers, Defence and Currency sit in the Union List while Police and Agriculture sit in the State List. Where does Education sit?`,
    options: [
      'Concurrent List (both Union and State legislatures can make laws)',
      'Municipal Ward List exclusively',
      'Only foreign treaties list',
      'Outside constitutional jurisdiction',
    ],
    correctIndex: 0,
    hint: `Think of shared subjects where both Centre and States legislate.`,
    shortcutTrick: `Education & Forests sit in the Concurrent List; Union law prevails if a conflict occurs.`,
    explanationSteps: [
      `Education is on the Concurrent List so both Parliament and State Assemblies can legislate.`,
      `If a state law conflicts with a central law on a Concurrent subject, the Union law prevails.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'c10-soc-res-1',
    grade: 10,
    domain: 'social',
    topic: 'Resources, Minerals & Agriculture',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Which soil type covering much of the Deccan trap (Maharashtra, Madhya Pradesh, Gujarat) is also called "regur" and prized for moisture retention in cotton cultivation?`,
    options: [
      'Black soil',
      'Alluvial soil',
      'Arid desert soil',
      'Laterite mountain soil',
    ],
    correctIndex: 0,
    hint: `Recall NCERT Class 10 Geography Chapter 1: Resources and Development.`,
    shortcutTrick: `Black soil = Regur soil = Deccan lava basalt = ideal for cotton.`,
    explanationSteps: [
      `Black (regur) soil forms from weathered volcanic basalt and holds moisture tightly.`,
      `Its fine clayey texture makes it ideal for cotton crops.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c10-soc-econ-1',
    grade: 10,
    domain: 'social',
    topic: 'Economy Sectors & Globalisation',
    axis: 'socialData',
    difficulty: 2,
    prompt: `A factory converts raw cotton grown on a farm into woven cloth, which is then shipped by a logistics company to retail stores. How are these three stages classified?`,
    options: [
      'Cotton farming = Primary · Cloth manufacturing = Secondary · Logistics = Tertiary',
      'Cotton farming = Tertiary · Cloth manufacturing = Primary · Logistics = Secondary',
      'All three belong exclusively to the Primary sector',
      'Logistics = Secondary · Farming = Tertiary',
    ],
    correctIndex: 0,
    hint: `Match natural extraction, factory processing, and support services.`,
    shortcutTrick: `Nature = Primary, Factory = Secondary, Services/Transport = Tertiary.`,
    explanationSteps: [
      `Cultivating cotton extracts a natural resource (Primary).`,
      `Spinning and weaving transform raw material into goods (Secondary); transport is a service (Tertiary).`,
    ],
    targetSeconds: 20,
  },
  // ==================== CLASS 6 (NCERT Ganita Prakash / Curiosity / Exploring Society) ====================
  {
    id: 'c6-men-sym-1',
    grade: 6,
    domain: 'mental',
    topic: 'Mirror Images & Symmetry',
    axis: 'logicalPatterns',
    difficulty: 1,
    prompt: `How many lines of symmetry does a regular square have?`,
    options: ['4 lines of symmetry', '2 lines of symmetry', '1 line of symmetry', '8 lines of symmetry'],
    correctIndex: 0,
    hint: `Count vertical, horizontal, and both diagonal fold lines.`,
    shortcutTrick: `A regular n-sided polygon always has exactly n lines of symmetry (square = 4).`,
    explanationSteps: [
      `A square folds evenly along 1 vertical line, 1 horizontal line, and 2 diagonal lines.`,
      `Total = 4 lines of symmetry.`,
    ],
    targetSeconds: 16,
  },
  {
    id: 'c6-men-cnt-1',
    grade: 6,
    domain: 'mental',
    topic: 'Visual Shapes & Counting',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `A rectangle is divided by 2 vertical lines into 3 side-by-side smaller rectangles. How many rectangles of ANY size can be counted in total?`,
    options: ['6 rectangles', '3 rectangles', '4 rectangles', '9 rectangles'],
    correctIndex: 0,
    hint: `Count single rectangles, pairs of adjacent rectangles, and the full outer rectangle.`,
    shortcutTrick: `For n segments in a row: n(n + 1) ÷ 2 = 3 × 4 ÷ 2 = 6 rectangles.`,
    explanationSteps: [
      `3 single rectangles + 2 double-width rectangles + 1 full outer rectangle = 6 total.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'c6-sci-food-1',
    grade: 6,
    domain: 'science',
    topic: 'Food, Diversity & Living Habitats',
    axis: 'scientificInquiry',
    difficulty: 1,
    prompt: `In NCERT Class 6 Science (Curiosity — Mindful Eating), a few drops of dilute iodine solution turn a slice of raw potato blue-black. Which nutrient does this test confirm?`,
    options: ['Starch (carbohydrate)', 'Protein', 'Vitamin C', 'Dietary fat'],
    correctIndex: 0,
    hint: `Recall the classic school lab food test using dilute iodine.`,
    shortcutTrick: `Iodine + Starch → Blue-Black colour immediately.`,
    explanationSteps: [
      `Iodine reacts specifically with starch molecules to form a deep blue-black complex.`,
      `Potatoes are rich energy-giving sources of starch.`,
    ],
    targetSeconds: 16,
  },
  {
    id: 'c6-sci-food-2',
    grade: 6,
    domain: 'science',
    topic: 'Food, Diversity & Living Habitats',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A plant has parallel venation in its leaves (like grass or maize). Based on NCERT Class 6 Diversity in the Living World, what type of root system does it typically have?`,
    options: ['Fibrous root system', 'Single thick taproot only', 'Aerial stilt root only', 'No roots at all'],
    correctIndex: 0,
    hint: `Connect leaf venation pattern (reticulate vs. parallel) to root type (taproot vs. fibrous).`,
    shortcutTrick: `Parallel venation → Fibrous roots; Reticulate (net-like) venation → Taproot.`,
    explanationSteps: [
      `Monocot plants like grass and wheat display parallel leaf veins paired with fibrous roots.`,
      `Dicot plants with reticulate venation typically have taproots.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c6-sci-sep-1',
    grade: 6,
    domain: 'science',
    topic: 'Materials, Water States & Separation',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `Which separation method from NCERT Class 6 Science is best suited to obtain pure solid salt back from a saltwater solution?`,
    options: ['Evaporation', 'Handpicking', 'Winnowing', 'Magnetic separation'],
    correctIndex: 0,
    hint: `Salt is dissolved in water, so sieving or filtering cannot trap it.`,
    shortcutTrick: `Dissolved solid + liquid → Evaporate the liquid so salt crystals remain behind.`,
    explanationSteps: [
      `Heating or solar drying turns liquid water into vapour.`,
      `Solid salt does not evaporate and stays behind as crystals.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c6-sci-motion-1',
    grade: 6,
    domain: 'science',
    topic: 'Length, Motion & Temperature',
    axis: 'scientificInquiry',
    difficulty: 1,
    prompt: `A child measures a pencil using a broken scale starting at the 2.0 cm mark, and the pencil tip reaches 15.5 cm. What is the true length of the pencil?`,
    options: ['13.5 cm', '15.5 cm', '17.5 cm', '12.5 cm'],
    correctIndex: 0,
    hint: `Subtract the starting mark from the ending mark on the ruler.`,
    shortcutTrick: `True length = Final reading − Initial reading = 15.5 − 2.0 = 13.5 cm.`,
    explanationSteps: [
      `When a ruler does not start at 0, subtract the initial mark (2.0 cm) from the end reading (15.5 cm).`,
      `15.5 − 2.0 = 13.5 cm.`,
    ],
    targetSeconds: 16,
  },
  {
    id: 'c6-sci-mag-1',
    grade: 6,
    domain: 'science',
    topic: 'Magnets & Simple Electric Circuits',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `When the North pole of one bar magnet is brought close to the North pole of a freely suspended bar magnet, what happens?`,
    options: [
      'They repel and push each other away',
      'They strongly attract and stick together',
      'Both magnets lose all magnetism instantly',
      'Nothing happens because magnets only attract plastic',
    ],
    correctIndex: 0,
    hint: `Recall NCERT Class 6 Exploring Magnets: like poles vs. unlike poles.`,
    shortcutTrick: `Like poles (N–N or S–S) REPEL; Unlike poles (N–S) ATTRACT.`,
    explanationSteps: [
      `Magnetic poles follow the universal rule: like poles repel and unlike poles attract.`,
      `Two North poles push away from each other.`,
    ],
    targetSeconds: 15,
  },
  {
    id: 'c6-sci-air-1',
    grade: 6,
    domain: 'science',
    topic: 'Air, Water & Nature Treasures',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `Why do tiny water droplets appear on the outside surface of a steel tumbler filled with ice-cold water on a humid afternoon?`,
    options: [
      'Water vapour present in warm surrounding air condenses on the cold steel surface',
      'Cold water leaks through microscopic holes in stainless steel',
      'Ice melts directly through the steel wall',
      'Oxygen turns into liquid water at room temperature',
    ],
    correctIndex: 0,
    hint: `Recall NCERT Class 6 A Journey through States of Water: condensation.`,
    shortcutTrick: `Warm humid air hits cold tumbler → water vapour cools → condenses into liquid drops.`,
    explanationSteps: [
      `Air always contains invisible water vapour.`,
      `Touching the cold tumbler cools the vapour below dew point, condensing it into liquid droplets.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c6-soc-globe-1',
    grade: 6,
    domain: 'social',
    topic: 'Locating Places, Oceans & Landforms',
    axis: 'socialData',
    difficulty: 1,
    prompt: `Which imaginary line at 0° latitude divides the Earth evenly into the Northern Hemisphere and the Southern Hemisphere?`,
    options: ['The Equator', 'The Prime Meridian', 'The Tropic of Cancer', 'The Arctic Circle'],
    correctIndex: 0,
    hint: `Latitudes run horizontally East–West; longitudes run vertically North–South.`,
    shortcutTrick: `0° Latitude = Equator (North/South split); 0° Longitude = Prime Meridian (East/West split).`,
    explanationSteps: [
      `The Equator is the 0° parallel of latitude circling the widest middle of the Earth.`,
      `North of it is the Northern Hemisphere; south of it is the Southern Hemisphere.`,
    ],
    targetSeconds: 16,
  },
  {
    id: 'c6-soc-hist-1',
    grade: 6,
    domain: 'social',
    topic: 'Timeline, Bharat & Harappan Civilisation',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In NCERT Class 6 Exploring Society (The Beginnings of Indian Civilisation), what urban engineering feature was famous across Harappan cities like Mohenjo-daro and Dholavira?`,
    options: [
      'Grid-planned streets with covered brick drainage and water reservoirs',
      'Steel railway bridges connecting coastal ports',
      'Concrete skyscrapers with electric lifts',
      'Nomadic tents without permanent water sources',
    ],
    correctIndex: 0,
    hint: `Think of the Great Bath, covered drains, and careful town planning in the Indus-Sarasvati civilisation.`,
    shortcutTrick: `Harappan hallmark = planned grid roads + covered brick drains + Dholavira reservoirs.`,
    explanationSteps: [
      `Harappan towns used standardised baked bricks, right-angled streets, and covered sanitary drains.`,
      `Dholavira in Gujarat featured sophisticated stone-lined water-harvesting reservoirs.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c6-soc-div-1',
    grade: 6,
    domain: 'social',
    topic: 'Unity in Diversity & Community',
    axis: 'socialData',
    difficulty: 1,
    prompt: `In NCERT Class 6 Exploring Society, why does India's "Unity in Diversity" highlight regional textiles, festivals, and epics across states?`,
    options: [
      'Different regions express shared cultural threads in distinct local languages, foods, and crafts',
      'Every state must wear identical clothing and speak only one dialect',
      'Geography prevents any cultural exchange between states',
      'Diversity exists only in metropolitan airports',
    ],
    correctIndex: 0,
    hint: `Consider how harvest festivals like Pongal, Makar Sankranti, Bihu, and Lohri celebrate the same seasonal cycle differently.`,
    shortcutTrick: `Shared values & seasonal rhythms + diverse regional expressions = Unity in Diversity.`,
    explanationSteps: [
      `India's varied climates and histories nurtured unique local art, food, and languages.`,
      `Common festivals, epics, and constitutional respect weave them into one shared heritage.`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'c6-soc-gov-1',
    grade: 6,
    domain: 'social',
    topic: 'Grassroots Democracy & Work Value',
    axis: 'socialData',
    difficulty: 2,
    prompt: `In India's three-tier Panchayati Raj system (NCERT Class 6 Grassroots Democracy), who forms the Gram Sabha of a village?`,
    options: [
      'All adult residents of the village who are registered voters',
      'Only the village school headmaster and doctor',
      'Only members of the national Parliament',
      'Appointed state judges visiting the district',
    ],
    correctIndex: 0,
    hint: `Gram Sabha is the direct village assembly where citizens discuss local budgets and priorities.`,
    shortcutTrick: `Gram Sabha = ALL adult village voters; they elect the Gram Panchayat representatives.`,
    explanationSteps: [
      `Every adult registered as a voter in the village is a member of the Gram Sabha.`,
      `The Gram Sabha elects the Sarpanch and ward members and holds the Gram Panchayat accountable.`,
    ],
    targetSeconds: 18,
  },
];

export function generateGradeSpecificQuestion(
  grade: 6 | 7 | 9 | 10,
  domain: DomainId,
  difficulty: DifficultyLevel,
  excludeIds: Set<string>
): AptitudeQuestion {
  if (domain === 'math') {
    if (grade === 6) return generateClass6MathQuestion(difficulty);
    if (grade === 7) return generateClass7MathQuestion(difficulty);
    if (grade === 9) return generateClass9MathQuestion(difficulty);
    return generateClass10MathQuestion(difficulty);
  }

  if (domain === 'mental' && Math.random() < 0.65) {
    if (grade === 6) return generateClass6MentalQuestion(difficulty);
    if (grade === 7) return generateClass7MentalQuestion(difficulty);
    if (grade === 9) return generateClass9MentalQuestion(difficulty);
    return generateClass10MentalQuestion(difficulty);
  }

  const gradeDomainPool = MULTI_CLASS_CURATED_QUESTIONS.filter(
    (q) => q.grade === grade && q.domain === domain && !excludeIds.has(q.id)
  );
  const exactDiff = gradeDomainPool.filter((q) => q.difficulty === difficulty);
  if (exactDiff.length > 0) return pickOne(exactDiff);
  if (gradeDomainPool.length > 0) return pickOne(gradeDomainPool);

  if (domain === 'mental') {
    if (grade === 6) return generateClass6MentalQuestion(difficulty);
    if (grade === 7) return generateClass7MentalQuestion(difficulty);
    if (grade === 9) return generateClass9MentalQuestion(difficulty);
    return generateClass10MentalQuestion(difficulty);
  }

  const fallbackPool = MULTI_CLASS_CURATED_QUESTIONS.filter(
    (q) => q.grade === grade && q.domain === domain
  );
  if (fallbackPool.length > 0) {
    return { ...pickOne(fallbackPool), id: `recycled-c${grade}-${Date.now()}-${Math.random()}` };
  }

  if (grade === 6) return generateClass6MathQuestion(difficulty);
  if (grade === 7) return generateClass7MathQuestion(difficulty);
  if (grade === 9) return generateClass9MathQuestion(difficulty);
  return generateClass10MathQuestion(difficulty);
}
