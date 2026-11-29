import { AptitudeQuestion, ClassTrackId, DifficultyLevel, DomainId, GradeLevel } from '../types/aptitude';
import { generateGradeSpecificQuestion } from './multiClassQuestions';
import { FULL_SYLLABUS_TOPICS, GRADE_LEVELS } from './syllabusCatalog';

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
  // Shuffle Fisher-Yates
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const correctIndex = pool.indexOf(correctVal);
  return {
    options: [pool[0], pool[1], pool[2], pool[3]],
    correctIndex,
  };
}

// ============================================================================
// 1. ALGORITHMIC QUANTITATIVE & MENTAL ABILITY GENERATORS (Fresh every run!)
// ============================================================================

function generateRatioQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  // High Olympiad (> 3.0): Ratio-shift mixture addition problem
  if (complexity >= 3.05) {
    const a = pickOne([2, 3, 4]);
    const b = a === 2 ? 3 : a === 3 ? 4 : 5;
    const targetB = b + randInt(2, 3);
    const mult = randInt(8, 16);
    const milk = a * mult;
    const water = b * mult;
    const total = milk + water;
    const addWater = (targetB - b) * mult;

    const { options, correctIndex } = buildOptions(`${addWater} litres`, [
      `${addWater + mult} litres`,
      `${Math.max(4, addWater - mult)} litres`,
      `${addWater + 2 * mult} litres`,
      `${targetB * mult} litres`,
    ]);

    return {
      id: `gen-math-ratio-adv-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Ratio & Proportion',
      axis: 'quantitative',
      difficulty: 3,
      prompt: `A ${total}-litre mixture contains milk and water in the ratio ${a} : ${b}. How many litres of water must be added so that the new ratio of milk to water becomes ${a} : ${targetB}?`,
      options,
      correctIndex,
      hint: `Milk stays unchanged at ${a} parts. Compare how many extra parts of water are needed: ${targetB} − ${b} = ${targetB - b} parts.`,
      shortcutTrick: `1 part = ${total} ÷ (${a} + ${b}) = ${mult} L. Since milk parts stay ${a}, water rises by ${targetB - b} parts = ${targetB - b} × ${mult} = ${addWater} L.`,
      explanationSteps: [
        `Initial total parts = ${a} + ${b} = ${a + b}, so 1 part = ${total} ÷ ${a + b} = ${mult} litres.`,
        `Initial milk = ${milk} litres (${a} parts); initial water = ${water} litres (${b} parts).`,
        `Since only water is added, milk stays ${milk} litres (${a} parts), so water must become ${targetB} parts = ${targetB * mult} litres.`,
        `Water to add = ${targetB * mult} − ${water} = ${addWater} litres.`,
      ],
      targetSeconds: 36,
    };
  }

  const a = randInt(2, complexity >= 2.1 ? 6 : 4);
  let b = randInt(3, complexity >= 2.1 ? 8 : 6);
  while (b === a) b = randInt(3, complexity >= 2.1 ? 8 : 6);
  const mult =
    complexity < 1.65
      ? randInt(4, 8)
      : complexity < 2.55
        ? randInt(8, 16)
        : randInt(13, 24);
  const total = (a + b) * mult;
  const partA = a * mult;
  const partB = b * mult;

  if (difficulty === 3 || complexity >= 2.55) {
    // Difference & target ratio shift
    const diff = Math.abs(partB - partA);
    const ans = `${total} litres`;
    const { options, correctIndex } = buildOptions(ans, [
      `${total + mult} litres`,
      `${total - mult} litres`,
      `${(a + b + 1) * mult} litres`,
      `${total + 2 * mult} litres`,
    ]);
    return {
      id: `gen-math-ratio-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Ratio & Proportion',
      axis: 'quantitative',
      difficulty: 3,
      prompt: `A tank mixes milk and water in the ratio ${a} : ${b}. If the difference between the two quantities is ${diff} litres, what is the total volume of the mixture?`,
      options,
      correctIndex,
      hint: `Find how many ratio parts equal ${diff} litres first: |${b} − ${a}| = ${Math.abs(b - a)} parts.`,
      shortcutTrick: `Total = Difference × (Sum of parts ÷ Difference of parts) = ${diff} × (${a + b} ÷ ${Math.abs(b - a)}).`,
      explanationSteps: [
        `Let the quantities be ${a}k and ${b}k.`,
        `Their difference is |${b}k − ${a}k| = ${Math.abs(b - a)}k = ${diff} litres.`,
        `So 1 part (k) = ${diff} ÷ ${Math.abs(b - a)} = ${mult} litres.`,
        `Total mixture = (${a} + ${b})k = ${a + b} × ${mult} = ${total} litres.`,
      ],
      targetSeconds: 34,
    };
  }

  const askLarger = b > a;
  const targetAns = askLarger ? partB : partA;
  const label = askLarger ? 'copper' : 'zinc';
  const { options, correctIndex } = buildOptions(`${targetAns} g`, [
    `${askLarger ? partA : partB} g`,
    `${targetAns + mult} g`,
    `${Math.max(5, targetAns - mult)} g`,
    `${targetAns + 2 * mult} g`,
  ]);

  return {
    id: `gen-math-ratio-${Date.now()}-${Math.random()}`,
    domain: 'math',
    topic: 'Ratio & Proportion',
    axis: 'quantitative',
    difficulty,
    prompt: `An alloy weighs ${total} g and contains zinc and copper in the ratio ${a} : ${b}. How much ${label} is present in the alloy?`,
    options,
    correctIndex,
    hint: `Add the ratio terms (${a} + ${b} = ${a + b}) to find the value of 1 single part.`,
    shortcutTrick: `Divide ${total} by ${a + b} mentally to get ${mult} g per part, then multiply by ${askLarger ? b : a}.`,
    explanationSteps: [
      `Total ratio parts = ${a} + ${b} = ${a + b}.`,
      `Weight of 1 part = ${total} ÷ ${a + b} = ${mult} g.`,
      `${label[0].toUpperCase() + label.slice(1)} accounts for ${askLarger ? b : a} parts = ${askLarger ? b : a} × ${mult} = ${targetAns} g.`,
    ],
    targetSeconds: complexity < 1.65 ? 24 : 26,
  };
}

function generatePercentageQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  // High Olympiad (> 3.05): Asymmetric markup + discount net profit calculation
  if (complexity >= 3.05) {
    const pairs: [number, number][] = [
      [40, 20], // 1.4 * 0.8 = 1.12 -> +12%
      [50, 20], // 1.5 * 0.8 = 1.20 -> +20%
      [25, 20], // 1.25 * 0.8 = 1.00 -> 0%
      [60, 25], // 1.6 * 0.75 = 1.20 -> +20%
      [30, 10], // 1.3 * 0.9 = 1.17 -> +17%
    ];
    const [markup, discount] = pickOne(pairs);
    const netPct = markup - discount - (markup * discount) / 100;
    const ans =
      netPct === 0 ? 'No profit, no loss (0%)' : `${netPct}% profit`;
    const { options, correctIndex } = buildOptions(ans, [
      `${markup - discount}% profit`,
      `${Math.abs(netPct + 5)}% profit`,
      `${Math.max(2, Math.abs(netPct - 4))}% profit`,
      `${discount}% loss`,
    ]);
    return {
      id: `gen-math-pct-adv-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Percentages & Profit-Loss',
      axis: 'quantitative',
      difficulty: 3,
      prompt: `A shopkeeper marks a science kit ${markup}% above its cost price and then gives a ${discount}% discount on the marked price. What is the shopkeeper's net gain or loss percentage?`,
      options,
      correctIndex,
      hint: `Let Cost Price = ₹100. Marked Price becomes ₹${100 + markup}; take ${discount}% off ₹${100 + markup}.`,
      shortcutTrick: `Successive percentage rule: a − b − (a × b)/100 = ${markup} − ${discount} − (${markup * discount}/100) = ${netPct}%.`,
      explanationSteps: [
        `Assume Cost Price (CP) = ₹100.`,
        `Marked Price (MP) = ₹100 + ${markup}% = ₹${100 + markup}.`,
        `Selling Price = ₹${100 + markup} − ${discount}% of ${100 + markup} = ₹${100 + netPct}.`,
        netPct === 0
          ? `Selling Price equals Cost Price (₹100), so there is no profit and no loss (0%).`
          : `Net profit = ₹${netPct} on ₹100 = ${netPct}% profit.`,
      ],
      targetSeconds: 34,
    };
  }

  if (difficulty === 3 || complexity >= 2.55) {
    // Successive percentage change (classic Class 8 aptitude trap!)
    const p = pickOne([10, 20, 25, 30]);
    const netDrop = (p * p) / 100;
    const ans = `${netDrop}% decrease`;
    const { options, correctIndex } = buildOptions(ans, [
      `No change (0%)`,
      `${netDrop}% increase`,
      `${p / 2}% decrease`,
      `${netDrop * 2}% decrease`,
    ]);
    return {
      id: `gen-math-pct-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Percentages & Profit-Loss',
      axis: 'quantitative',
      difficulty: 3,
      prompt: `A bicycle's price is first increased by ${p}% during festival season and then decreased by ${p}% during clearance. What is the net percentage change from the original price?`,
      options,
      correctIndex,
      hint: `Test with an original price of ₹100. After +${p}%, it becomes ₹${100 + p}. Now take ${p}% off ₹${100 + p}, not ₹100.`,
      shortcutTrick: `Whenever a value rises by x% and falls by x%, it ALWAYS decreases by (x² / 100)% = (${p}² / 100)% = ${netDrop}%.`,
      explanationSteps: [
        `Assume original price = ₹100.`,
        `After a ${p}% increase: ₹100 + ₹${p} = ₹${100 + p}.`,
        `After a ${p}% decrease on ₹${100 + p}: reduction = ${p}% of ${100 + p} = ₹${((p * (100 + p)) / 100).toFixed(2).replace(/\.00$/, '')}.`,
        `Final price = ₹${100 - netDrop}, which is a net ${netDrop}% decrease.`,
      ],
      targetSeconds: 30,
    };
  }

  const base =
    complexity < 1.65
      ? pickOne([200, 400, 500, 1000])
      : pickOne([600, 800, 1200, 1500, 1600]);
  const pct = complexity < 1.65 ? pickOne([10, 20, 25]) : pickOne([15, 20, 25, 30]);
  const discount = (base * pct) / 100;
  const sp = base - discount;
  const { options, correctIndex } = buildOptions(`₹${sp}`, [
    `₹${base + discount}`,
    `₹${sp - 20}`,
    `₹${sp + 40}`,
    `₹${base - pct}`,
  ]);

  return {
    id: `gen-math-pct-${Date.now()}-${Math.random()}`,
    domain: 'math',
    topic: 'Percentages & Profit-Loss',
    axis: 'quantitative',
    difficulty,
    prompt: `A scientific calculator has a marked price of ₹${base}. A bookshop offers a ${pct}% student discount. What is the selling price?`,
    options,
    correctIndex,
    hint: `Find 10% of ₹${base} first (just drop a zero: ₹${base / 10}), then scale to ${pct}%.`,
    shortcutTrick: `Paying ${100 - pct}% of ₹${base}: compute ${pct}% = ₹${discount} and subtract from ₹${base}.`,
    explanationSteps: [
      `Discount = ${pct}% of ₹${base} = (${pct} / 100) × ${base} = ₹${discount}.`,
      `Selling Price = Marked Price − Discount = ₹${base} − ₹${discount} = ₹${sp}.`,
    ],
    targetSeconds: 22,
  };
}

function generateLinearEquationQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  // High Olympiad (> 3.0): Variables on both sides (ax + b = cx + d)
  if (complexity >= 3.0) {
    const x = randInt(5, 16);
    const c = randInt(2, 5);
    const diffCoeff = randInt(2, 5);
    const a = c + diffCoeff;
    const b = randInt(4, 15);
    const d = diffCoeff * x + b;
    const { options, correctIndex } = buildOptions(`${x}`, [
      `${x + 2}`,
      `${Math.max(1, x - 2)}`,
      `${x + 1}`,
      `${x + 3}`,
    ]);
    return {
      id: `gen-math-lin-adv-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Linear Equations',
      axis: 'geometryAlgebra',
      difficulty: 3,
      prompt: `Solve for x when variables appear on both sides: ${a}x + ${b} = ${c}x + ${d}`,
      options,
      correctIndex,
      hint: `Bring all x-terms to the left (${a}x − ${c}x) and constants to the right (${d} − ${b}).`,
      shortcutTrick: `x = (${d} − ${b}) ÷ (${a} − ${c}) = ${d - b} ÷ ${diffCoeff} = ${x}.`,
      explanationSteps: [
        `Subtract ${c}x from both sides: ${diffCoeff}x + ${b} = ${d}.`,
        `Subtract ${b} from both sides: ${diffCoeff}x = ${d - b}.`,
        `Divide by ${diffCoeff}: x = ${d - b} ÷ ${diffCoeff} = ${x}.`,
      ],
      targetSeconds: 28,
    };
  }

  const x = randInt(4, 14);
  const coeff = complexity < 1.65 ? randInt(2, 4) : randInt(4, 7);
  const offset = randInt(5, 19);
  const rhs = coeff * x + offset;

  if (difficulty >= 2 || complexity >= 1.65) {
    // Word problem: consecutive integers
    const n = complexity >= 2.3 ? randInt(22, 48) : randInt(11, 26);
    const sum = 3 * n + 3;
    const largest = n + 2;
    const { options, correctIndex } = buildOptions(`${largest}`, [
      `${n}`,
      `${n + 1}`,
      `${n + 3}`,
      `${largest + 2}`,
    ]);
    return {
      id: `gen-math-lin-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Linear Equations',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `The sum of three consecutive integers is ${sum}. What is the largest of the three integers?`,
      options,
      correctIndex,
      hint: `For three consecutive numbers, the middle number is always the exact average (sum ÷ 3).`,
      shortcutTrick: `Middle number = ${sum} ÷ 3 = ${n + 1}. Add 1 immediately to get the largest: ${largest}.`,
      explanationSteps: [
        `Let the three consecutive integers be n, n + 1, and n + 2.`,
        `Sum: 3n + 3 = ${sum} ⇒ 3n = ${sum - 3} ⇒ n = ${n}.`,
        `The three integers are ${n}, ${n + 1}, and ${largest}.`,
        `Therefore, the largest integer is ${largest}.`,
      ],
      targetSeconds: 25,
    };
  }

  const { options, correctIndex } = buildOptions(`${x}`, [
    `${x + 2}`,
    `${Math.max(1, x - 2)}`,
    `${x + 1}`,
    `${x + 4}`,
  ]);

  return {
    id: `gen-math-lin-${Date.now()}-${Math.random()}`,
    domain: 'math',
    topic: 'Linear Equations',
    axis: 'geometryAlgebra',
    difficulty,
    prompt: `Solve for x in the linear equation: ${coeff}x + ${offset} = ${rhs}`,
    options,
    correctIndex,
    hint: `Isolate ${coeff}x by subtracting ${offset} from both sides first.`,
    shortcutTrick: `Reverse the operations mentally: (${rhs} − ${offset}) ÷ ${coeff} = ${rhs - offset} ÷ ${coeff} = ${x}.`,
    explanationSteps: [
      `Subtract ${offset} from both sides: ${coeff}x = ${rhs} − ${offset} = ${rhs - offset}.`,
      `Divide both sides by ${coeff}: x = ${rhs - offset} ÷ ${coeff} = ${x}.`,
    ],
    targetSeconds: 20,
  };
}

function generateMensurationQuestion(difficulty: DifficultyLevel): AptitudeQuestion {
  const sideA = randInt(6, 14);
  const sideB = sideA + randInt(4, 10);
  const height = pickOne([4, 6, 8, 10, 12]);
  const area = ((sideA + sideB) * height) / 2;

  if (difficulty === 3) {
    // Pythagoras right triangle diagonal
    const triples: [number, number, number][] = [
      [6, 8, 10],
      [9, 12, 15],
      [5, 12, 13],
      [8, 15, 17],
      [12, 16, 20],
    ];
    const [b, h, hyp] = pickOne(triples);
    const { options, correctIndex } = buildOptions(`${hyp} cm`, [
      `${hyp + 2} cm`,
      `${Math.max(2, hyp - 2)} cm`,
      `${b + h} cm`,
      `${hyp + 3} cm`,
    ]);
    return {
      id: `gen-math-geo-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Mensuration & Geometry',
      axis: 'geometryAlgebra',
      difficulty,
      prompt: `A rectangular wooden plank has a base of ${b} cm and a height of ${h} cm. A carpenter cuts it diagonally from corner to corner. What is the length of the diagonal cut?`,
      options,
      correctIndex,
      hint: `Use the Pythagoras theorem: diagonal² = base² + height².`,
      shortcutTrick: `Recognize the Pythagorean triple (${b}, ${h}, ${hyp}) to answer in under 5 seconds without squaring.`,
      explanationSteps: [
        `The diagonal forms the hypotenuse of a right triangle with legs ${b} cm and ${h} cm.`,
        `d² = ${b}² + ${h}² = ${b * b} + ${h * h} = ${hyp * hyp}.`,
        `Taking the square root: d = √${hyp * hyp} = ${hyp} cm.`,
      ],
      targetSeconds: 28,
      diagram: {
        type: 'geometry-triangle',
        base: b,
        height: h,
        hypotenuseLabel: 'd = ?',
        unit: 'cm',
      },
    };
  }

  const { options, correctIndex } = buildOptions(`${area} cm²`, [
    `${(sideA + sideB) * height} cm²`,
    `${area + height} cm²`,
    `${Math.max(10, area - height)} cm²`,
    `${sideA * sideB} cm²`,
  ]);

  return {
    id: `gen-math-trap-${Date.now()}-${Math.random()}`,
    domain: 'math',
    topic: 'Mensuration & Geometry',
    axis: 'geometryAlgebra',
    difficulty,
    prompt: `Find the area of the trapezium shown below, where the two parallel sides measure ${sideA} cm and ${sideB} cm and the perpendicular height is ${height} cm.`,
    options,
    correctIndex,
    hint: `Average the two parallel sides first, then multiply by the height.`,
    shortcutTrick: `Multiply (${sideA} + ${sideB}) = ${sideA + sideB} by half of the height (${height / 2}) = ${area} cm².`,
    explanationSteps: [
      `Formula for area of a trapezium = ½ × (a + b) × h.`,
      `Sum of parallel sides: a + b = ${sideA} + ${sideB} = ${sideA + sideB} cm.`,
      `Area = ½ × ${sideA + sideB} × ${height} = ${area} cm².`,
    ],
    targetSeconds: 26,
    diagram: {
      type: 'geometry-trapezium',
      sideA,
      sideB,
      height,
      unit: 'cm',
    },
  };
}

function generateNumberSeriesQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  // High Olympiad (> 3.05): Geometric-plus-linear recurrence (T_n+1 = 2*T_n + k)
  if (complexity >= 3.05) {
    const start = randInt(2, 5);
    const k = pickOne([-1, 1, 2, 3]);
    const terms = [start];
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] * 2 + k);
    }
    const next = terms[terms.length - 1] * 2 + k;
    const { options, correctIndex } = buildOptions(`${next}`, [
      `${next + 2}`,
      `${next - 2}`,
      `${terms[4] * 2}`,
      `${next + 4}`,
    ]);
    const kStr = k > 0 ? `+ ${k}` : `− ${Math.abs(k)}`;
    return {
      id: `gen-mental-ser-adv-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Number Series',
      axis: 'logicalPatterns',
      difficulty: 3,
      prompt: `This high-level logic sequence doubles with an offset at every step. What replaces the question mark?`,
      options,
      correctIndex,
      hint: `Compare each term against double the previous term (2 × ${terms[0]} = ${terms[0] * 2}, 2 × ${terms[1]} = ${terms[1] * 2}...).`,
      shortcutTrick: `Rule: Next = (2 × Previous) ${kStr}. So (2 × ${terms[4]}) ${kStr} = ${next}.`,
      explanationSteps: [
        `Check doubling from term to term: ${terms[0]}×2 ${kStr} = ${terms[1]}, ${terms[1]}×2 ${kStr} = ${terms[2]}, ${terms[2]}×2 ${kStr} = ${terms[3]}.`,
        `Every step follows Next = 2 × Previous ${kStr}.`,
        `Apply to ${terms[4]}: (2 × ${terms[4]}) ${kStr} = ${terms[4] * 2} ${kStr} = ${next}.`,
      ],
      targetSeconds: 32,
      diagram: {
        type: 'series-arcs',
        terms: [...terms, '?'],
      },
    };
  }

  if (difficulty === 1 && complexity < 1.65) {
    // Simple arithmetic
    const start = randInt(3, 12);
    const step = randInt(4, 9);
    const terms = [start, start + step, start + 2 * step, start + 3 * step, start + 4 * step];
    const next = start + 5 * step;
    const { options, correctIndex } = buildOptions(`${next}`, [
      `${next + step}`,
      `${next - 2}`,
      `${next + 2}`,
      `${next + 4}`,
    ]);
    return {
      id: `gen-mental-ser-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Number Series',
      axis: 'logicalPatterns',
      difficulty: 1,
      prompt: `Identify the pattern and find the missing next term in the sequence:`,
      options,
      correctIndex,
      hint: `Subtract each term from the next one to check if the jump stays constant.`,
      shortcutTrick: `Constant first difference (+${step}): add ${step} to ${terms[4]} to get ${next}.`,
      explanationSteps: [
        `Differences between consecutive terms: ${terms[1] - terms[0]}, ${terms[2] - terms[1]}, ${terms[3] - terms[2]}, ${terms[4] - terms[3]}.`,
        `Every step adds +${step}.`,
        `Next term = ${terms[4]} + ${step} = ${next}.`,
      ],
      targetSeconds: 18,
      diagram: {
        type: 'series-arcs',
        terms: [...terms, '?'],
      },
    };
  }

  if (difficulty === 2 || complexity < 2.55) {
    // Increasing differences (second-order difference = +d)
    const start = randInt(2, 9);
    const d1 = randInt(2, 5);
    const inc = randInt(2, 4);
    const terms = [start];
    let curDiff = d1;
    for (let i = 0; i < 4; i++) {
      terms.push(terms[terms.length - 1] + curDiff);
      curDiff += inc;
    }
    const next = terms[terms.length - 1] + curDiff;
    const { options, correctIndex } = buildOptions(`${next}`, [
      `${next - inc}`,
      `${next + inc}`,
      `${next + 2}`,
      `${next - 2}`,
    ]);
    return {
      id: `gen-mental-ser-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Number Series',
      axis: 'logicalPatterns',
      difficulty: 2,
      prompt: `Find the next number in this growing-gap sequence:`,
      options,
      correctIndex,
      hint: `Write down the gaps between neighbours: +${d1}, +${d1 + inc}, +${d1 + 2 * inc}, +${d1 + 3 * inc}...`,
      shortcutTrick: `The gap itself grows by +${inc} each step, so the next gap is +${curDiff}. Add ${curDiff} to ${terms[4]}.`,
      explanationSteps: [
        `First differences: +${d1}, +${d1 + inc}, +${d1 + 2 * inc}, +${d1 + 3 * inc}.`,
        `Second difference is constant (+${inc}), so the next gap is ${d1 + 3 * inc} + ${inc} = +${curDiff}.`,
        `Next term = ${terms[4]} + ${curDiff} = ${next}.`,
      ],
      targetSeconds: 25,
      diagram: {
        type: 'series-arcs',
        terms: [...terms, '?'],
      },
    };
  }

  // Difficulty 3: n^2 + k pattern
  const offset = pickOne([-1, 1, 2]);
  const baseN = randInt(2, 4);
  const terms = [0, 1, 2, 3, 4].map((i) => (baseN + i) * (baseN + i) + offset);
  const next = (baseN + 5) * (baseN + 5) + offset;
  const { options, correctIndex } = buildOptions(`${next}`, [
    `${next + 2}`,
    `${next - 2}`,
    `${next + 4}`,
    `${(baseN + 5) * (baseN + 5)}`,
  ]);
  const signStr = offset > 0 ? `+ ${offset}` : `− ${Math.abs(offset)}`;
  return {
    id: `gen-mental-ser-${Date.now()}-${Math.random()}`,
    domain: 'mental',
    topic: 'Number Series',
    axis: 'logicalPatterns',
    difficulty: 3,
    prompt: `This Olympiad sequence hides a square-number pattern. What replaces the question mark?`,
    options,
    correctIndex,
    hint: `Compare each term against nearby perfect squares (${baseN * baseN}, ${(baseN + 1) ** 2}, ${(baseN + 2) ** 2}...).`,
    shortcutTrick: `Each term is n² ${signStr}. For n = ${baseN + 5}, calculate ${baseN + 5}² ${signStr} = ${next}.`,
    explanationSteps: [
      `Observe perfect squares near each term: ${baseN}² = ${baseN ** 2}, ${baseN + 1}² = ${(baseN + 1) ** 2}, ${baseN + 2}² = ${(baseN + 2) ** 2}...`,
      `Every term follows the rule n² ${signStr}.`,
      `Next term uses n = ${baseN + 5}: (${baseN + 5})² ${signStr} = ${(baseN + 5) ** 2} ${signStr} = ${next}.`,
    ],
    targetSeconds: 32,
    diagram: {
      type: 'series-arcs',
      terms: [...terms, '?'],
    },
  };
}

function generateDirectionQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  const triples: [number, number, number][] =
    complexity < 1.65
      ? [
          [3, 4, 5],
          [6, 8, 10],
        ]
      : [
          [6, 8, 10],
          [5, 12, 13],
          [8, 15, 17],
        ];
  const [east, north, dist] = pickOne(triples);

  // High Olympiad (> 3.0): 4-leg multi-turn walk with both horizontal and vertical cancellation
  if (complexity >= 3.0) {
    const extraEast = randInt(2, 5);
    const extraSouth = randInt(2, 4);
    const firstEast = east + extraEast;
    const firstNorth = north + extraSouth;
    const { options, correctIndex } = buildOptions(`${dist} km`, [
      `${east + north} km`,
      `${dist + 2} km`,
      `${Math.max(2, dist - 2)} km`,
      `${dist + 4} km`,
    ]);
    return {
      id: `gen-mental-dir-adv-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Direction Sense',
      axis: 'logicalPatterns',
      difficulty: 3,
      prompt: `A delivery drone flies ${firstEast} km East, turns left for ${firstNorth} km North, turns left for ${extraEast} km West, and finally turns left for ${extraSouth} km South. How far is it from its launch pad in a straight line?`,
      options,
      correctIndex,
      hint: `Cancel opposite directions first: East − West = ${east} km, and North − South = ${north} km.`,
      shortcutTrick: `Net legs are ${east} km East and ${north} km North — the (${east}, ${north}, ${dist}) right triangle.`,
      explanationSteps: [
        `Net East–West displacement = ${firstEast} km E − ${extraEast} km W = ${east} km East.`,
        `Net North–South displacement = ${firstNorth} km N − ${extraSouth} km S = ${north} km North.`,
        `Straight-line distance = √(${east}² + ${north}²) = √(${east ** 2 + north ** 2}) = ${dist} km.`,
      ],
      targetSeconds: 34,
      diagram: {
        type: 'direction-grid',
        steps: [
          { dir: 'E', dist: firstEast },
          { dir: 'N', dist: firstNorth },
          { dir: 'W', dist: extraEast },
          { dir: 'S', dist: extraSouth },
        ],
      },
    };
  }

  const extraEast = difficulty === 3 || complexity >= 2.55 ? randInt(2, 4) : 0;

  if (difficulty === 3 || complexity >= 2.55) {
    const netEast = east;
    const firstEast = east + extraEast;
    const { options, correctIndex } = buildOptions(`${dist} km`, [
      `${firstEast + north} km`,
      `${dist + 2} km`,
      `${Math.max(2, dist - 1)} km`,
      `${netEast + north} km`,
    ]);
    return {
      id: `gen-mental-dir-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Direction Sense',
      axis: 'logicalPatterns',
      difficulty: 3,
      prompt: `Aarav cycles ${firstEast} km East, turns left and rides ${north} km North, then turns left again and rides ${extraEast} km West. What is his shortest straight-line distance from the starting point?`,
      options,
      correctIndex,
      hint: `Cancel opposite horizontal moves first: ${firstEast} km East minus ${extraEast} km West = ${netEast} km East.`,
      shortcutTrick: `Net displacement is (${netEast} km E, ${north} km N), a classic (${netEast}, ${north}, ${dist}) right triangle.`,
      explanationSteps: [
        `Horizontal displacement = ${firstEast} km East − ${extraEast} km West = ${netEast} km East.`,
        `Vertical displacement = ${north} km North.`,
        `Shortest distance = √(${netEast}² + ${north}²) = √(${netEast ** 2 + north ** 2}) = ${dist} km.`,
      ],
      targetSeconds: 32,
      diagram: {
        type: 'direction-grid',
        steps: [
          { dir: 'E', dist: firstEast },
          { dir: 'N', dist: north },
          { dir: 'W', dist: extraEast },
        ],
      },
    };
  }

  const { options, correctIndex } = buildOptions(`${dist} km`, [
    `${east + north} km`,
    `${dist + 1} km`,
    `${Math.max(1, dist - 2)} km`,
    `${dist + 3} km`,
  ]);
  return {
    id: `gen-mental-dir-${Date.now()}-${Math.random()}`,
    domain: 'mental',
    topic: 'Direction Sense',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `Meera walks ${east} km East from her school gate, then turns left and walks ${north} km North to reach the library. How far is the library from the school gate in a straight line?`,
    options,
    correctIndex,
    hint: `East and North meet at a 90° angle, creating a right-angled triangle.`,
    shortcutTrick: `Spot the (${east}, ${north}, ${dist}) right triangle immediately.`,
    explanationSteps: [
      `Movement forms two perpendicular legs: ${east} km East and ${north} km North.`,
      `Straight-line distance = √(${east}² + ${north}²) = √(${east ** 2 + north ** 2}) = ${dist} km.`,
    ],
    targetSeconds: 22,
    diagram: {
      type: 'direction-grid',
      steps: [
        { dir: 'E', dist: east },
        { dir: 'N', dist: north },
      ],
    },
  };
}

function generateSpeedDistanceQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  const speedKmh = pickOne([36, 54, 72, 90, 108]);
  const speedMs = (speedKmh * 5) / 18;

  // High Olympiad (> 3.0): Train crossing a bridge/platform (combined length!)
  if (complexity >= 3.0) {
    const trainLength = speedMs * randInt(6, 10);
    const bridgeLength = speedMs * randInt(5, 9);
    const timeSec = (trainLength + bridgeLength) / speedMs;
    const { options, correctIndex } = buildOptions(`${timeSec} seconds`, [
      `${trainLength / speedMs} seconds`,
      `${timeSec + 4} seconds`,
      `${Math.max(2, timeSec - 3)} seconds`,
      `${timeSec + 6} seconds`,
    ]);
    return {
      id: `gen-math-spd-adv-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Speed, Distance & Time',
      axis: 'quantitative',
      difficulty: 3,
      prompt: `A ${trainLength}-metre-long express train travels at ${speedKmh} km/h. How many seconds will it take to completely cross a ${bridgeLength}-metre-long railway bridge?`,
      options,
      correctIndex,
      hint: `To clear the entire bridge, the train must travel its own length PLUS the bridge's length (${trainLength + bridgeLength} m).`,
      shortcutTrick: `${speedKmh} km/h = ${speedMs} m/s. Total distance = ${trainLength} + ${bridgeLength} = ${trainLength + bridgeLength} m → ${trainLength + bridgeLength} ÷ ${speedMs} = ${timeSec} s.`,
      explanationSteps: [
        `Convert speed to m/s: ${speedKmh} × (5 / 18) = ${speedMs} m/s.`,
        `Total distance to clear bridge = Train length + Bridge length = ${trainLength} + ${bridgeLength} = ${trainLength + bridgeLength} m.`,
        `Time = ${trainLength + bridgeLength} ÷ ${speedMs} = ${timeSec} seconds.`,
      ],
      targetSeconds: 34,
    };
  }

  if (difficulty >= 2 || complexity >= 1.65) {
    const trainLength = speedMs * randInt(8, 16);
    const timeSec = trainLength / speedMs;
    const { options, correctIndex } = buildOptions(`${timeSec} seconds`, [
      `${timeSec + 4} seconds`,
      `${Math.max(2, timeSec - 3)} seconds`,
      `${Math.round(trainLength / speedKmh)} seconds`,
      `${timeSec + 6} seconds`,
    ]);
    return {
      id: `gen-math-spd-${Date.now()}-${Math.random()}`,
      domain: 'math',
      topic: 'Speed, Distance & Time',
      axis: 'quantitative',
      difficulty,
      prompt: `A ${trainLength}-metre-long train travels at ${speedKmh} km/h. How many seconds does it take to completely pass a stationary signal pole?`,
      options,
      correctIndex,
      hint: `Convert ${speedKmh} km/h into metres per second by multiplying by 5/18.`,
      shortcutTrick: `Remember 18 km/h = 5 m/s! Since ${speedKmh} = ${speedKmh / 18} × 18, speed is ${speedMs} m/s. Then ${trainLength} ÷ ${speedMs} = ${timeSec} s.`,
      explanationSteps: [
        `Convert speed to m/s: ${speedKmh} × (5 / 18) = ${speedMs} m/s.`,
        `To cross a pole, the train must travel its own length: ${trainLength} m.`,
        `Time = Distance ÷ Speed = ${trainLength} ÷ ${speedMs} = ${timeSec} seconds.`,
      ],
      targetSeconds: 30,
    };
  }

  const hours = randInt(2, 5);
  const distance = speedKmh * hours;
  const { options, correctIndex } = buildOptions(`${speedMs} m/s`, [
    `${speedMs + 5} m/s`,
    `${Math.max(5, speedMs - 5)} m/s`,
    `${Math.round(speedKmh / 2)} m/s`,
    `${speedMs + 10} m/s`,
  ]);
  return {
    id: `gen-math-spd-${Date.now()}-${Math.random()}`,
    domain: 'math',
    topic: 'Speed, Distance & Time',
    axis: 'quantitative',
    difficulty,
    prompt: `A bus covers ${distance} km in ${hours} hours at a steady pace. What is its speed in metres per second (m/s)?`,
    options,
    correctIndex,
    hint: `First find speed in km/h (${distance} ÷ ${hours}), then multiply by 5/18.`,
    shortcutTrick: `Speed is ${speedKmh} km/h. Every 18 km/h equals 5 m/s, so ${speedKmh} km/h = ${speedMs} m/s.`,
    explanationSteps: [
      `Speed in km/h = ${distance} ÷ ${hours} = ${speedKmh} km/h.`,
      `Convert to m/s: ${speedKmh} × (5 / 18) = ${speedMs} m/s.`,
    ],
    targetSeconds: 24,
  };
}

function generateCodingDecodingQuestion(
  difficulty: DifficultyLevel,
  complexity: number = difficulty
): AptitudeQuestion {
  const words = [
    { word: 'LIGHT', target: 'SOUND' },
    { word: 'EARTH', target: 'ORBIT' },
    { word: 'PRISM', target: 'SCALE' },
    { word: 'RATIO', target: 'LOGIC' },
  ];
  const pair = pickOne(words);

  const shiftChar = (ch: string, delta: number) =>
    String.fromCharCode((((ch.charCodeAt(0) - 65 + delta) % 26) + 26) % 26 + 65);

  // Olympiad (>= 2.65): Progressive positional shift (+1, +2, +3, +4, +5) or alternating (+2, -1)
  if (complexity >= 2.65) {
    const isAlternating = complexity >= 3.05;
    const shifts = isAlternating ? [2, -1, 2, -1, 2] : [1, 2, 3, 4, 5];
    const encodeDynamic = (str: string, pattern: number[]) =>
      str
        .split('')
        .map((ch, idx) => shiftChar(ch, pattern[idx % pattern.length]))
        .join('');

    const encodedSample = encodeDynamic(pair.word, shifts);
    const encodedAnswer = encodeDynamic(pair.target, shifts);
    const wrong1 = encodeDynamic(pair.target, shifts.map((s) => s + 1));
    const wrong2 = encodeDynamic(pair.target, [shifts[0], shifts[0], shifts[0], shifts[0], shifts[0]]);
    const wrong3 = encodedAnswer.slice(0, -1) + shiftChar(encodedAnswer[4], 2);

    const ruleLabel = isAlternating
      ? 'alternating +2, −1, +2, −1, +2'
      : 'progressive +1, +2, +3, +4, +5';

    const { options, correctIndex } = buildOptions(encodedAnswer, [wrong1, wrong2, wrong3]);
    return {
      id: `gen-mental-code-adv-${Date.now()}-${Math.random()}`,
      domain: 'mental',
      topic: 'Coding & Decoding',
      axis: 'logicalPatterns',
      difficulty: 3,
      prompt: `In a variable-shift cipher, "${pair.word}" is coded as "${encodedSample}". Following the same letter-by-letter rule, how will "${pair.target}" be coded?`,
      options,
      correctIndex,
      hint: `Check the shift for the 1st and 2nd letters separately: "${pair.word[0]}"→"${encodedSample[0]}" and "${pair.word[1]}"→"${encodedSample[1]}".`,
      shortcutTrick: `The pattern is ${ruleLabel}. Verify the 2nd and last letters to eliminate distractors fast.`,
      explanationSteps: [
        `Compare each position in "${pair.word}" → "${encodedSample}": the shifts follow ${ruleLabel}.`,
        `Apply the same shifts to "${pair.target}": ${pair.target
          .split('')
          .map((c, i) => `${c}(${shifts[i] >= 0 ? `+${shifts[i]}` : shifts[i]})→${encodedAnswer[i]}`)
          .join(', ')}.`,
        `Coded word: ${encodedAnswer}.`,
      ],
      targetSeconds: 32,
    };
  }

  const shift = complexity < 1.65 ? 1 : complexity < 2.2 ? 2 : 3;

  const encode = (str: string, s: number) =>
    str
      .split('')
      .map((ch) => shiftChar(ch, s))
      .join('');

  const encodedSample = encode(pair.word, shift);
  const encodedAnswer = encode(pair.target, shift);
  const wrong1 = encode(pair.target, shift + 1);
  const wrong2 = encode(pair.target, Math.max(1, shift - 1) === shift ? shift + 2 : shift - 1);
  const wrong3 = encodedAnswer.slice(0, -1) + shiftChar(encodedAnswer[4], 2);

  const { options, correctIndex } = buildOptions(encodedAnswer, [wrong1, wrong2, wrong3]);
  return {
    id: `gen-mental-code-${Date.now()}-${Math.random()}`,
    domain: 'mental',
    topic: 'Coding & Decoding',
    axis: 'logicalPatterns',
    difficulty,
    prompt: `In a certain cipher code, "${pair.word}" is written as "${encodedSample}". Using the exact same rule, how will "${pair.target}" be coded?`,
    options,
    correctIndex,
    hint: `Compare the alphabetical position of "${pair.word[0]}" with "${encodedSample[0]}".`,
    shortcutTrick: `Check only the first and last letters with a +${shift} shift to eliminate wrong options rapidly.`,
    explanationSteps: [
      `Compare "${pair.word}" → "${encodedSample}": every letter shifts forward by +${shift} in the alphabet.`,
      `Apply +${shift} to each letter of "${pair.target}": ${pair.target
        .split('')
        .map((c, i) => `${c}→${encodedAnswer[i]}`)
        .join(', ')}.`,
      `Coded word: ${encodedAnswer}.`,
    ],
    targetSeconds: 24,
  };
}

// ============================================================================
// 2. CURATED CLASS 8 CONCEPTUAL & QUANTITATIVE APTITUDE BANK
//    (Mathematics, Mental Ability, Science, Social Studies)
// ============================================================================

const CURATED_QUESTIONS: AptitudeQuestion[] = [
  // --- MATHEMATICS ---
  {
    id: 'cur-math-ci-1',
    domain: 'math',
    topic: 'Percentages & Profit-Loss',
    axis: 'quantitative',
    difficulty: 2,
    prompt: `Rohan deposits ₹10,000 in a savings scheme at 10% per annum compounded annually. How much MORE interest does he earn in the 2nd year than in the 1st year?`,
    options: ['₹100', '₹1,000', '₹1,100', '₹200'],
    correctIndex: 0,
    hint: `In Year 2, compound interest earns interest on both the principal AND Year 1's interest.`,
    shortcutTrick: `Extra interest in Year 2 is simply r% of Year 1's interest = 10% of ₹1,000 = ₹100.`,
    explanationSteps: [
      `Year 1 interest = 10% of ₹10,000 = ₹1,000.`,
      `New principal for Year 2 = ₹10,000 + ₹1,000 = ₹11,000.`,
      `Year 2 interest = 10% of ₹11,000 = ₹1,100.`,
      `Difference = ₹1,100 − ₹1,000 = ₹100.`,
    ],
    targetSeconds: 28,
  },
  {
    id: 'cur-math-exp-1',
    domain: 'math',
    topic: 'Exponents & Powers',
    axis: 'geometryAlgebra',
    difficulty: 2,
    prompt: `If 2^(x + 1) = 32, what is the value of 3^x?`,
    options: ['27', '81', '9', '243'],
    correctIndex: 1,
    hint: `Express 32 as a power of 2 first (2 × 2 × 2 × 2 × 2).`,
    shortcutTrick: `32 = 2⁵, so x + 1 = 5 ⇒ x = 4. Then 3⁴ = 9 × 9 = 81.`,
    explanationSteps: [
      `Write 32 in base 2: 32 = 2⁵.`,
      `Equate exponents: x + 1 = 5 ⇒ x = 4.`,
      `Substitute x = 4 into 3^x: 3⁴ = 3 × 3 × 3 × 3 = 81.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'cur-math-poly-1',
    domain: 'math',
    topic: 'Mensuration & Geometry',
    axis: 'geometryAlgebra',
    difficulty: 2,
    prompt: `Each exterior angle of a regular polygon measures 45°. How many sides does this polygon have?`,
    options: ['6 sides', '8 sides', '9 sides', '10 sides'],
    correctIndex: 1,
    hint: `The sum of all exterior angles of ANY convex polygon is always 360°.`,
    shortcutTrick: `Number of sides n = 360° ÷ exterior angle = 360 ÷ 45 = 8 (regular octagon).`,
    explanationSteps: [
      `For any regular polygon, Sum of exterior angles = 360°.`,
      `Since all exterior angles are equal: n = 360° ÷ 45° = 8 sides.`,
    ],
    targetSeconds: 20,
  },
  {
    id: 'cur-math-data-1',
    domain: 'math',
    topic: 'Data Interpretation',
    axis: 'quantitative',
    difficulty: 2,
    prompt: `The bar chart shows books borrowed from a Class 8 library over four months. By what percentage did borrowings increase from July to September?`,
    options: ['40%', '50%', '60%', '25%'],
    correctIndex: 1,
    hint: `Percentage increase = (Increase ÷ Original July value) × 100.`,
    shortcutTrick: `July = 80, September = 120. Increase of 40 is exactly half of 80, which is 50%.`,
    explanationSteps: [
      `Read values from chart: July = 80 books, September = 120 books.`,
      `Increase = 120 − 80 = 40 books.`,
      `Percentage increase = (40 ÷ 80) × 100 = 50%.`,
    ],
    targetSeconds: 26,
    diagram: {
      type: 'bar-chart',
      title: 'Monthly Library Books Borrowed',
      unit: 'books',
      bars: [
        { label: 'Jul', value: 80, highlight: true },
        { label: 'Aug', value: 95 },
        { label: 'Sep', value: 120, highlight: true },
        { label: 'Oct', value: 110 },
      ],
    },
  },
  {
    id: 'cur-math-alg-1',
    domain: 'math',
    topic: 'Algebraic Identities',
    axis: 'geometryAlgebra',
    difficulty: 3,
    prompt: `Using algebraic identities (without long multiplication), what is the exact value of 103² − 97²?`,
    options: ['1,200', '600', '1,000', '1,236'],
    correctIndex: 0,
    hint: `Apply the difference of squares identity: a² − b² = (a + b)(a − b).`,
    shortcutTrick: `(103 + 97) × (103 − 97) = 200 × 6 = 1,200 in two seconds!`,
    explanationSteps: [
      `Use a² − b² = (a + b)(a − b) with a = 103 and b = 97.`,
      `a + b = 103 + 97 = 200.`,
      `a − b = 103 − 97 = 6.`,
      `Product = 200 × 6 = 1,200.`,
    ],
    targetSeconds: 18,
  },

  // --- MENTAL ABILITY & LOGIC ---
  {
    id: 'cur-mental-clock-1',
    domain: 'mental',
    topic: 'Clocks & Spatial Reasoning',
    axis: 'logicalPatterns',
    difficulty: 3,
    prompt: `What is the smaller angle between the hour hand and minute hand of a clock at exactly 3:30?`,
    options: ['90°', '75°', '60°', '82.5°'],
    correctIndex: 1,
    hint: `At 3:30, the hour hand is NOT still on 3 — it has moved halfway between 3 and 4!`,
    shortcutTrick: `Use |30H − 5.5M| = |30(3) − 5.5(30)| = |90 − 165| = 75°.`,
    explanationSteps: [
      `Each hour mark is 30°. At 3:30, the minute hand sits on 6 (180° from 12).`,
      `The hour hand moves 0.5° per minute, so at 3:30 it sits at 3 × 30° + 30 × 0.5° = 105°.`,
      `Angle between hands = 180° − 105° = 75°.`,
    ],
    targetSeconds: 30,
  },
  {
    id: 'cur-mental-syllog-1',
    domain: 'mental',
    topic: 'Syllogisms & Deduction',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `Statements: (1) All metals are conductors. (2) Some conductors are liquids. Which conclusion MUST be logically true?`,
    options: [
      'All conductors are metals',
      'Some metals are liquids',
      'No metal is a non-conductor',
      'All liquids are metals',
    ],
    correctIndex: 2,
    hint: `Draw Venn circles: the "Metals" circle sits completely inside the "Conductors" circle.`,
    shortcutTrick: `"All A are B" ALWAYS guarantees "No A is outside B" (no metal can be a non-conductor).`,
    explanationSteps: [
      `Statement 1 places all metals inside the set of conductors.`,
      `Therefore, no metal can lie outside conductors — meaning no metal is a non-conductor.`,
      `The other choices are not guaranteed because the "Liquids" overlap might not touch the "Metals" circle.`,
    ],
    targetSeconds: 28,
  },
  {
    id: 'cur-mental-rank-1',
    domain: 'mental',
    topic: 'Ranking & Order Logic',
    axis: 'logicalPatterns',
    difficulty: 1,
    prompt: `In a row of Class 8 students standing for assembly, Vikram is 14th from the left end and 19th from the right end. How many students are in the row?`,
    options: ['33', '32', '34', '31'],
    correctIndex: 1,
    hint: `If you add 14 + 19, Vikram gets counted twice — once from each end.`,
    shortcutTrick: `Total = Left + Right − 1 = 14 + 19 − 1 = 32.`,
    explanationSteps: [
      `Students to Vikram's left = 13; students to his right = 18.`,
      `Including Vikram: 13 + 1 + 18 = 32 students (or 14 + 19 − 1 = 32).`,
    ],
    targetSeconds: 18,
  },
  {
    id: 'cur-mental-rel-1',
    domain: 'mental',
    topic: 'Blood Relations',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `Pointing to a photograph of a boy, Ananya says, "He is the only son of my mother's father." How is the boy related to Ananya?`,
    options: ['Brother', 'Cousin', 'Maternal Uncle', 'Father'],
    correctIndex: 2,
    hint: `Work backward from "my mother's father" (Ananya's maternal grandfather).`,
    shortcutTrick: `Mother's father's only son = Mother's brother = Maternal Uncle.`,
    explanationSteps: [
      `Ananya's mother's father = Ananya's maternal grandfather.`,
      `The only son of her maternal grandfather is her mother's brother.`,
      `Her mother's brother is Ananya's Maternal Uncle.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'cur-mental-odd-1',
    domain: 'mental',
    topic: 'Number Patterns & Classification',
    axis: 'logicalPatterns',
    difficulty: 2,
    prompt: `Three of the four numbers below share a strict mathematical property. Which one is the odd one out: 27, 64, 125, 144?`,
    options: ['27', '64', '125', '144'],
    correctIndex: 3,
    hint: `Check cubes of small integers: 3³, 4³, 5³...`,
    shortcutTrick: `27 = 3³, 64 = 4³, 125 = 5³ are perfect cubes; 144 = 12² is only a perfect square.`,
    explanationSteps: [
      `27 = 3³, 64 = 4³, and 125 = 5³ are all perfect cubes.`,
      `144 = 12² is a perfect square, not a perfect cube.`,
      `Therefore, 144 is the odd one out.`,
    ],
    targetSeconds: 18,
  },

  // --- SCIENCE (CLASS 8 QUANTITATIVE & CONCEPTUAL APTITUDE) ---
  {
    id: 'cur-sci-press-1',
    domain: 'science',
    topic: 'Force & Pressure',
    axis: 'scientificInquiry',
    difficulty: 1,
    prompt: `A brick weighing 40 N rests on soft sand. In Position A its contact area is 200 cm², and in Position B (standing upright) its contact area is 50 cm². How does the pressure in Position B compare to Position A?`,
    options: [
      '4 times greater',
      '4 times smaller',
      '2 times greater',
      'Exact same pressure',
    ],
    correctIndex: 0,
    hint: `Pressure = Force ÷ Area. When Force stays constant and Area shrinks by 4×, what happens to Pressure?`,
    shortcutTrick: `Area shrinks from 200 to 50 (÷4), so inverse Pressure multiplies by ×4!`,
    explanationSteps: [
      `Pressure P = Force (F) ÷ Contact Area (A).`,
      `Here F = 40 N stays unchanged, while Area decreases from 200 cm² to 50 cm² (one-fourth).`,
      `Because P is inversely proportional to A, pressure becomes 4 times greater.`,
    ],
    targetSeconds: 25,
    diagram: {
      type: 'force-block',
      forceN: 40,
      areaCm2: 50,
      surfaceLabel: 'Upright brick on soft sand',
    },
  },
  {
    id: 'cur-sci-press-2',
    domain: 'science',
    topic: 'Force & Pressure',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A solid block applies a downward force of 600 N over an area of 0.2 m². What pressure does it exert on the floor in Pascals (Pa)?`,
    options: ['120 Pa', '3,000 Pa', '300 Pa', '1,200 Pa'],
    correctIndex: 1,
    hint: `1 Pascal = 1 N/m². Divide 600 by 0.2 carefully (dividing by 0.2 is the same as multiplying by 5).`,
    shortcutTrick: `0.2 = 1/5, so 600 ÷ (1/5) = 600 × 5 = 3,000 Pa.`,
    explanationSteps: [
      `Use P = F ÷ A = 600 N ÷ 0.2 m².`,
      `Multiply numerator and denominator by 10: 6,000 ÷ 2 = 3,000 N/m² = 3,000 Pa.`,
    ],
    targetSeconds: 24,
    diagram: {
      type: 'force-block',
      forceN: 600,
      areaCm2: 2000,
      surfaceLabel: 'Floor contact area = 0.2 m² (2,000 cm²)',
    },
  },
  {
    id: 'cur-sci-light-1',
    domain: 'science',
    topic: 'Light & Reflection',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A ray of light strikes a plane mirror at an angle of 35° to the MIRROR SURFACE (not the normal). What is the angle of reflection?`,
    options: ['35°', '55°', '70°', '110°'],
    correctIndex: 1,
    hint: `Angles of incidence and reflection are always measured from the Normal (90° to the mirror), NOT the surface!`,
    shortcutTrick: `Angle of incidence i = 90° − 35° = 55°. By the Law of Reflection, r = i = 55°.`,
    explanationSteps: [
      `The normal is perpendicular (90°) to the mirror surface.`,
      `Angle of incidence i = 90° − 35° = 55°.`,
      `By the First Law of Reflection, angle of reflection r = i = 55°.`,
    ],
    targetSeconds: 26,
    diagram: {
      type: 'mirror-angle',
      angleDeg: 35,
      incidentDeg: 55,
      mode: 'single-mirror',
    },
  },
  {
    id: 'cur-sci-light-2',
    domain: 'science',
    topic: 'Light & Reflection',
    axis: 'scientificInquiry',
    difficulty: 3,
    prompt: `Two plane mirrors are placed at a 60° angle to each other (as inside a kaleidoscope). How many distinct images of a small bead placed symmetrically between them will be formed?`,
    options: ['6 images', '5 images', '4 images', '7 images'],
    correctIndex: 1,
    hint: `Use the multiple-reflection formula for mirrors at angle θ: (360° ÷ θ) − 1.`,
    shortcutTrick: `360 ÷ 60 = 6. Subtract 1 for the object's own sector ⇒ 5 images.`,
    explanationSteps: [
      `Number of images formed by two mirrors at angle θ is n = (360° / θ) − 1 (when 360/θ is even).`,
      `Substitute θ = 60°: n = (360 / 60) − 1 = 6 − 1 = 5 images.`,
    ],
    targetSeconds: 26,
    diagram: {
      type: 'mirror-angle',
      angleDeg: 60,
      mode: 'two-mirrors',
    },
  },
  {
    id: 'cur-sci-sound-1',
    domain: 'science',
    topic: 'Sound & Frequency',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A simple pendulum completes 40 full oscillations in 4 seconds. What is its frequency, and can a human ear normally hear a sound wave of this frequency?`,
    options: [
      '10 Hz — No, it is infrasonic (below 20 Hz)',
      '10 Hz — Yes, humans hear 5 Hz to 5,000 Hz',
      '160 Hz — Yes, it is within audible range',
      '0.1 Hz — No, it is ultrasonic',
    ],
    correctIndex: 0,
    hint: `Frequency = Oscillations ÷ Time (in seconds). Human audible range is 20 Hz to 20,000 Hz.`,
    shortcutTrick: `40 ÷ 4 = 10 Hz. Since 10 Hz < 20 Hz, it is infrasonic and inaudible to humans.`,
    explanationSteps: [
      `Frequency (f) = Number of oscillations ÷ Time = 40 ÷ 4 = 10 Hz.`,
      `The human ear detects frequencies between 20 Hz and 20,000 Hz.`,
      `Because 10 Hz is below 20 Hz, it is infrasonic and cannot be heard by humans.`,
    ],
    targetSeconds: 28,
  },
  {
    id: 'cur-sci-chem-1',
    domain: 'science',
    topic: 'Chemical Effects of Current',
    axis: 'scientificInquiry',
    difficulty: 2,
    prompt: `A student tests electrical conductivity using a glowing LED circuit in two beakers: Beaker X has pure distilled water, while Beaker Y has distilled water mixed with a few drops of lemon juice. What happens and why?`,
    options: [
      'LED glows only in Beaker Y because citric acid provides free ions to conduct current',
      'LED glows equally in both because all water conducts electricity strongly',
      'LED glows only in Beaker X because pure water has zero resistance',
      'LED glows in neither because acids block electric current',
    ],
    correctIndex: 0,
    hint: `Pure distilled water lacks dissolved mineral salts or ions.`,
    shortcutTrick: `Pure H₂O = poor conductor; adding acid, base, or salt releases mobile ions → conducts!`,
    explanationSteps: [
      `Distilled water is free of dissolved salts and has almost no free ions, making it a poor conductor.`,
      `Lemon juice contains citric acid, which dissociates into ions in water.`,
      `These mobile ions carry electric charge, completing the circuit so the LED glows in Beaker Y.`,
    ],
    targetSeconds: 28,
  },
  {
    id: 'cur-sci-bio-1',
    domain: 'science',
    topic: 'Cells & Microorganisms',
    axis: 'scientificInquiry',
    difficulty: 1,
    prompt: `A student observes two mystery cells under a microscope. Cell P has a rigid outer cell wall and a large central vacuole, while Cell Q has only a flexible plasma membrane. Which experimental inference is correct?`,
    options: [
      'Cell P is a plant cell and resists bursting when placed in plain water',
      'Cell Q is a plant cell because plants need flexible shapes to move',
      'Both cells must be animal cells because both contain vacuoles',
      'Cell P cannot perform photosynthesis because it has a cell wall',
    ],
    correctIndex: 0,
    hint: `Think about the structural difference between plant and animal cells in Class 8 Biology.`,
    shortcutTrick: `Cell wall + large central vacuole = Plant cell, which gives turgor protection against bursting.`,
    explanationSteps: [
      `Plant cells possess a cellulose cell wall outside the plasma membrane and typically a large central vacuole.`,
      `Animal cells lack a cell wall.`,
      `The rigid cell wall prevents plant cells from bursting even when water enters by osmosis.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'cur-sci-fric-1',
    domain: 'science',
    topic: 'Friction & Motion',
    axis: 'scientificInquiry',
    difficulty: 3,
    prompt: `A heavy steel crate requires 85 N of horizontal force just to start sliding across a warehouse floor. Once moving, 65 N keeps it gliding at constant speed. If a worker pushes with 70 N while the crate is still at rest, what happens?`,
    options: [
      'It remains stationary because 70 N has not overcome maximum static friction (85 N)',
      'It accelerates slowly because 70 N is greater than sliding friction (65 N)',
      'It moves at constant speed of 5 m/s',
      'It slides backward due to opposite friction',
    ],
    correctIndex: 0,
    hint: `Static friction is stronger than sliding friction — compare 70 N against the threshold needed to START motion.`,
    shortcutTrick: `At rest, compare applied force against static threshold (85 N): 70 N < 85 N ⇒ stays still!`,
    explanationSteps: [
      `Maximum static friction is 85 N; kinetic (sliding) friction is 65 N.`,
      `Since the crate starts at rest, an applied force of 70 N is below 85 N.`,
      `Static friction matches the push with an equal 70 N opposing force, so net force = 0 and it stays at rest.`,
    ],
    targetSeconds: 30,
  },

  // --- SOCIAL STUDIES (QUANTITATIVE GEOGRAPHY, CIVICS REASONING, HISTORY LOGIC) ---
  {
    id: 'cur-soc-geo-1',
    domain: 'social',
    topic: 'Longitude & Time Zones',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Earth rotates 360° in 24 hours (15° every hour). If it is 12:00 Noon at the Prime Meridian (0° GMT), what is the local solar time at 45° East longitude?`,
    options: ['3:00 PM', '9:00 AM', '2:00 PM', '4:00 PM'],
    correctIndex: 0,
    hint: `Every 15° East adds 1 hour (East Gain Add — EGA).`,
    shortcutTrick: `45° ÷ 15° = 3 hours. East means ahead: 12:00 Noon + 3 hours = 3:00 PM.`,
    explanationSteps: [
      `Earth rotates 15° per hour (or 1° every 4 minutes).`,
      `Longitude difference = 45° East ⇒ 45 ÷ 15 = 3 hours.`,
      `Places East of Greenwich are ahead in time: 12:00 PM + 3 hours = 3:00 PM.`,
    ],
    targetSeconds: 25,
  },
  {
    id: 'cur-soc-geo-2',
    domain: 'social',
    topic: 'Longitude & Time Zones',
    axis: 'socialData',
    difficulty: 3,
    prompt: `Indian Standard Time (IST) is anchored at 82.5° East longitude. When a live cricket match starts in London (0° GMT) at 10:00 AM, what time is it in India (IST)?`,
    options: ['3:30 PM', '4:30 AM', '2:30 PM', '4:00 PM'],
    correctIndex: 0,
    hint: `Multiply 82.5° by 4 minutes per degree to find the exact IST offset from GMT.`,
    shortcutTrick: `82.5 × 4 min = 330 minutes = 5 hours 30 minutes ahead → 10:00 AM + 5h 30m = 3:30 PM.`,
    explanationSteps: [
      `Each 1° of longitude equals 4 minutes of time.`,
      `82.5° × 4 minutes = 330 minutes = 5 hours 30 minutes.`,
      `Since 82.5° is East of GMT, IST is GMT + 5:30 ⇒ 10:00 AM + 5h 30m = 3:30 PM.`,
    ],
    targetSeconds: 30,
  },
  {
    id: 'cur-soc-map-1',
    domain: 'social',
    topic: 'Map Scale & Resources',
    axis: 'socialData',
    difficulty: 1,
    prompt: `A topographical map uses a scale of 1 cm = 25 km. If two industrial towns are 6.4 cm apart on the map, what is the actual straight-line distance between them?`,
    options: ['150 km', '160 km', '175 km', '140 km'],
    correctIndex: 1,
    hint: `Multiply the map length (6.4 cm) by 25 km/cm.`,
    shortcutTrick: `Multiplying by 25 is dividing by 4 and multiplying by 100: (6.4 ÷ 4) × 100 = 1.6 × 100 = 160 km!`,
    explanationSteps: [
      `Map scale: 1 cm represents 25 km.`,
      `Actual distance = 6.4 × 25 km.`,
      `6 × 25 = 150 km and 0.4 × 25 = 10 km → Total = 160 km.`,
    ],
    targetSeconds: 22,
  },
  {
    id: 'cur-soc-data-1',
    domain: 'social',
    topic: 'Resource & Demographic Data',
    axis: 'socialData',
    difficulty: 2,
    prompt: `The bar chart compares annual grain harvest across four regions of equal farmland area. Which region shows the highest percentage advantage over the lowest-yielding region?`,
    options: [
      'Delta Plains — 100% higher than Arid Plateau',
      'Delta Plains — 50% higher than Arid Plateau',
      'River Valley — 100% higher than Coastal Belt',
      'Coastal Belt — 60% higher than Arid Plateau',
    ],
    correctIndex: 0,
    hint: `Compare the tallest bar (Delta Plains = 90) with the shortest bar (Arid Plateau = 45).`,
    shortcutTrick: `90 is exactly double 45, which means an increase of +45 on a base of 45 = +100%.`,
    explanationSteps: [
      `Highest yield: Delta Plains = 90 tonnes; Lowest yield: Arid Plateau = 45 tonnes.`,
      `Difference = 90 − 45 = 45 tonnes.`,
      `Percentage higher = (45 ÷ 45) × 100 = 100% higher.`,
    ],
    targetSeconds: 26,
    diagram: {
      type: 'bar-chart',
      title: 'Annual Grain Yield by Region (Equal Area)',
      unit: 'tonnes',
      bars: [
        { label: 'Arid', value: 45, highlight: true },
        { label: 'Coastal', value: 65 },
        { label: 'Valley', value: 75 },
        { label: 'Delta', value: 90, highlight: true },
      ],
    },
  },
  {
    id: 'cur-soc-civ-1',
    domain: 'social',
    topic: 'Constitutional Civics',
    axis: 'socialData',
    difficulty: 2,
    prompt: `A State Government passes a law that violates a citizen's Fundamental Right to Equality. Under the principle of Separation of Powers in India's Constitution, which organ has the authority to strike down that law?`,
    options: [
      'An Independent Judiciary (High Court / Supreme Court) via Judicial Review',
      'The Municipal Corporation of the state capital',
      'The Election Commission of India',
      'Only the Chief Minister of a neighbouring state',
    ],
    correctIndex: 0,
    hint: `Which branch acts as the guardian of the Constitution and checks legislative overreach?`,
    shortcutTrick: `Legislature makes laws, Executive implements them, Independent Judiciary reviews and protects Fundamental Rights.`,
    explanationSteps: [
      `The Indian Constitution separates power among Legislature, Executive, and Judiciary.`,
      `Through Judicial Review, the Supreme Court and High Courts can strike down laws that violate Fundamental Rights.`,
    ],
    targetSeconds: 24,
  },
  {
    id: 'cur-soc-hist-1',
    domain: 'social',
    topic: 'Historical Timelines & Cause-Effect',
    axis: 'socialData',
    difficulty: 2,
    prompt: `Look at the milestone timeline of British colonial rule in India below. How many years elapsed between the Battle of Plassey and the Great Revolt of 1857?`,
    options: ['90 years', '100 years', '110 years', '85 years'],
    correctIndex: 1,
    hint: `Subtract the year of the Battle of Plassey (1757) from the Revolt of 1857.`,
    shortcutTrick: `1857 − 1757 = exactly 100 years (one century of East India Company expansion).`,
    explanationSteps: [
      `The Battle of Plassey took place in 1757, marking the start of East India Company political control in Bengal.`,
      `The Revolt of 1857 occurred exactly 100 years later (1857 − 1757 = 100), after which Crown rule began in 1858.`,
    ],
    targetSeconds: 20,
    diagram: {
      type: 'timeline',
      events: [
        { year: '1757', label: 'Battle of Plassey', highlight: true },
        { year: '1793', label: 'Permanent Settlement' },
        { year: '1857', label: 'Revolt of 1857', highlight: true },
        { year: '1885', label: 'INC Founded' },
      ],
    },
  },
  {
    id: 'cur-soc-hist-2',
    domain: 'social',
    topic: 'Historical Timelines & Cause-Effect',
    axis: 'socialData',
    difficulty: 3,
    prompt: `Under the Permanent Settlement of 1793 in Bengal, land revenue demand was fixed permanently on zamindars regardless of harvest failure. What was the most direct economic consequence for cultivators?`,
    options: [
      'High fixed rent forced peasants into debt with moneylenders and frequent eviction',
      'Peasants became sole legal owners of land with zero tax during droughts',
      'Zamindars lowered rents every year to match market grain prices',
      'British revenue collections immediately dropped to zero across Bengal',
    ],
    correctIndex: 0,
    hint: `Trace the incentive: when revenue owed to the Company is rigidly high even during droughts, who absorbs the pressure?`,
    shortcutTrick: `Fixed high revenue + monsoon uncertainty = zamindar pressure → peasant indebtedness and land loss.`,
    explanationSteps: [
      `Because the Company fixed high revenue permanently and auctioned zamindaris upon default, zamindars demanded high rents from peasants.`,
      `During poor harvests, cultivators could not pay and borrowed from moneylenders at high interest, leading to debt and eviction.`,
    ],
    targetSeconds: 30,
  },
  {
    id: 'cur-soc-geo-3',
    domain: 'social',
    topic: 'Map Scale & Resources',
    axis: 'socialData',
    difficulty: 2,
    prompt: `District A has 450,000 people living across 500 km², while District B has 320,000 people living across 400 km². Which statement accurately compares their population density?`,
    options: [
      'District A is denser by 100 persons/km²',
      'District B is denser by 100 persons/km²',
      'Both districts have the exact same population density',
      'District A is denser by 130 persons/km²',
    ],
    correctIndex: 0,
    hint: `Population Density = Total Population ÷ Land Area (in km²).`,
    shortcutTrick: `A: 4500 ÷ 5 = 900/km². B: 3200 ÷ 4 = 800/km². Difference = 100 persons/km².`,
    explanationSteps: [
      `District A density = 450,000 ÷ 500 = 900 persons per km².`,
      `District B density = 320,000 ÷ 400 = 800 persons per km².`,
      `District A is denser than District B by 900 − 800 = 100 persons per km².`,
    ],
    targetSeconds: 26,
  },
];

// ============================================================================
// 3. QUESTION SESSION BUILDER & ADAPTIVE GENERATOR
// ============================================================================

function resolveTargetGrade(
  classTrack: ClassTrackId,
  difficulty: DifficultyLevel,
  combinedGrades: GradeLevel[]
): GradeLevel {
  if (classTrack === 'class6') return 6;
  if (classTrack === 'class7') return 7;
  if (classTrack === 'class8') return 8;
  if (classTrack === 'class9') return 9;
  if (classTrack === 'class10') return 10;

  const pool: GradeLevel[] = combinedGrades.length > 0 ? combinedGrades : [...GRADE_LEVELS];
  if (pool.length === 1) return pool[0];

  // Progressively favour higher grades as adaptive difficulty rises while still blending active grades
  if (difficulty === 1) {
    const lower = pool.filter((g) => g <= 8);
    return lower.length > 0 ? pickOne(lower) : pool[0];
  }
  if (difficulty === 3) {
    const upper = pool.filter((g) => g >= 9);
    return upper.length > 0 ? pickOne(upper) : pool[pool.length - 1];
  }
  return pickOne(pool);
}

export function generateFreshQuestion(
  domain: DomainId,
  difficulty: DifficultyLevel,
  excludeIds: Set<string>,
  complexity?: number,
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): AptitudeQuestion {
  const targetGrade = resolveTargetGrade(classTrack, difficulty, combinedGrades);
  if (targetGrade === 6 || targetGrade === 7 || targetGrade === 9 || targetGrade === 10) {
    return generateGradeSpecificQuestion(targetGrade, domain, difficulty, excludeIds);
  }

  const effectiveComplexity = complexity ?? difficulty;
  const algorithmicBias = complexity !== undefined ? 0.8 : 0.65;

  // For Math & Mental Ability, scale algorithmically along the continuous complexity curve
  if (domain === 'math' && Math.random() < algorithmicBias) {
    const generators = [
      (d: DifficultyLevel) => generateRatioQuestion(d, effectiveComplexity),
      (d: DifficultyLevel) => generatePercentageQuestion(d, effectiveComplexity),
      (d: DifficultyLevel) => generateLinearEquationQuestion(d, effectiveComplexity),
      (d: DifficultyLevel) => generateMensurationQuestion(d),
      (d: DifficultyLevel) => generateSpeedDistanceQuestion(d, effectiveComplexity),
    ];
    return { ...pickOne(generators)(difficulty), grade: 8 };
  }

  if (domain === 'mental' && Math.random() < algorithmicBias) {
    const generators = [
      (d: DifficultyLevel) => generateNumberSeriesQuestion(d, effectiveComplexity),
      (d: DifficultyLevel) => generateDirectionQuestion(d, effectiveComplexity),
      (d: DifficultyLevel) => generateCodingDecodingQuestion(d, effectiveComplexity),
    ];
    return { ...pickOne(generators)(difficulty), grade: 8 };
  }

  // Pull from curated bank matching domain and closest difficulty
  const domainPool = CURATED_QUESTIONS.filter((q) => q.domain === domain && !excludeIds.has(q.id));
  const exactDiff = domainPool.filter((q) => q.difficulty === difficulty);
  if (exactDiff.length > 0) {
    return { ...pickOne(exactDiff), grade: 8 };
  }
  if (domainPool.length > 0) {
    return { ...pickOne(domainPool), grade: 8 };
  }

  // If curated pool exhausted for math/mental, use generator; for science/social recycle cleanly
  if (domain === 'math') {
    return {
      ...pickOne([
        (d: DifficultyLevel) => generateRatioQuestion(d, effectiveComplexity),
        (d: DifficultyLevel) => generatePercentageQuestion(d, effectiveComplexity),
        (d: DifficultyLevel) => generateLinearEquationQuestion(d, effectiveComplexity),
      ])(difficulty),
      grade: 8,
    };
  }
  if (domain === 'mental') {
    return {
      ...pickOne([
        (d: DifficultyLevel) => generateNumberSeriesQuestion(d, effectiveComplexity),
        (d: DifficultyLevel) => generateDirectionQuestion(d, effectiveComplexity),
        (d: DifficultyLevel) => generateCodingDecodingQuestion(d, effectiveComplexity),
      ])(difficulty),
      grade: 8,
    };
  }

  const fallbackPool = CURATED_QUESTIONS.filter((q) => q.domain === domain);
  return { ...pickOne(fallbackPool), grade: 8, id: `recycled-${Date.now()}-${Math.random()}` };
}

export function generateSprintQuestion(
  difficulty: DifficultyLevel,
  complexity?: number,
  preferredDomain?: 'math' | 'mental',
  classTrack: ClassTrackId = 'class8',
  combinedGrades: GradeLevel[] = [...GRADE_LEVELS]
): AptitudeQuestion {
  const targetGrade = resolveTargetGrade(classTrack, difficulty, combinedGrades);
  const sprintDomain: 'math' | 'mental' =
    preferredDomain ?? (Math.random() < 0.5 ? 'math' : 'mental');

  if (targetGrade === 6 || targetGrade === 7 || targetGrade === 9 || targetGrade === 10) {
    return generateGradeSpecificQuestion(targetGrade, sprintDomain, difficulty, new Set());
  }

  const effectiveComplexity = complexity ?? difficulty;
  const mathGenerators = [
    (d: DifficultyLevel) => generateRatioQuestion(d, effectiveComplexity),
    (d: DifficultyLevel) => generatePercentageQuestion(d, effectiveComplexity),
    (d: DifficultyLevel) => generateLinearEquationQuestion(d, effectiveComplexity),
    (d: DifficultyLevel) => generateSpeedDistanceQuestion(d, effectiveComplexity),
  ];
  const mentalGenerators = [
    (d: DifficultyLevel) => generateNumberSeriesQuestion(d, effectiveComplexity),
    (d: DifficultyLevel) => generateCodingDecodingQuestion(d, effectiveComplexity),
    (d: DifficultyLevel) => generateDirectionQuestion(d, effectiveComplexity),
  ];

  if (preferredDomain === 'math') {
    return { ...pickOne(mathGenerators)(difficulty), grade: 8 };
  }
  if (preferredDomain === 'mental') {
    return { ...pickOne(mentalGenerators)(difficulty), grade: 8 };
  }

  return { ...pickOne([...mathGenerators, ...mentalGenerators])(difficulty), grade: 8 };
}

export function getAllTopicCatalog(
  classTrack: ClassTrackId = 'class8'
): { domain: DomainId; topic: string; grade: GradeLevel }[] {
  if (classTrack === 'combined') {
    return FULL_SYLLABUS_TOPICS.map((t) => ({ ...t }));
  }
  const targetGrade: GradeLevel =
    classTrack === 'class6'
      ? 6
      : classTrack === 'class7'
        ? 7
        : classTrack === 'class9'
          ? 9
          : classTrack === 'class10'
            ? 10
            : 8;
  return FULL_SYLLABUS_TOPICS.filter((t) => t.grade === targetGrade).map((t) => ({ ...t }));
}
