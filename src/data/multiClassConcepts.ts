import { ClassTrackId, GradeLevel } from '../types/aptitude';
import { CONCEPT_LIBRARY, ConceptCheatSheet } from './conceptLibrary';

export const MULTI_CLASS_CONCEPT_SHEETS: ConceptCheatSheet[] = [
  // ==================== CLASS 7 (NCERT Ganita Prakash / Curiosity / Exploring Society) ====================
  {
    id: 'c7-math-integers',
    grade: 7,
    domain: 'math',
    topic: 'Integers & Rational Fractions',
    summary:
      'Signed integers extend number lines below zero. Multiplication and division of matching signs stay positive, while opposite signs yield negative results.',
    keyRule: '(+) × (+) = (+)   |   (−) × (−) = (+)   |   (+) × (−) = (−)',
    takeaways: [
      'Subtracting a negative integer is identical to adding its positive opposite: a − (−b) = a + b.',
      'To divide fractions a/b ÷ c/d, multiply by the reciprocal: a/b × d/c.',
      'Check the sign parity first when multiplying multiple signed numbers (even negatives → positive).',
    ],
    workedExample: {
      prompt: 'Evaluate (−12) × 4 + 18.',
      solution: '(−48) + 18 = −30.',
    },
  },
  {
    id: 'c7-math-simple-equations',
    grade: 7,
    domain: 'math',
    topic: 'Simple Equations',
    summary:
      'A simple equation balances an unknown variable x using addition, subtraction, multiplication, or division. Undo operations in reverse PEMDAS order to isolate x cleanly.',
    keyRule: 'ax + b = c   ⇒   x = (c − b) / a',
    takeaways: [
      'Whatever operation you perform on the left-hand side, apply identically to the right-hand side.',
      'Eliminate added or subtracted constants before dividing by the variable coefficient.',
      'Plug your answer back into the original sentence to check both sides match.',
    ],
    workedExample: {
      prompt: 'Solve 4x + 7 = 31.',
      solution: 'Subtract 7 → 4x = 24 → divide by 4 → x = 6.',
    },
  },
  {
    id: 'c7-math-triangles',
    grade: 7,
    domain: 'math',
    topic: 'Triangles & Angle Properties',
    summary:
      'Every triangle has interior angles summing to 180°, and any exterior angle equals the sum of its two opposite interior angles. Two sides must always sum to more than the third.',
    keyRule: '∠A + ∠B + ∠C = 180°   |   Exterior ∠ = Opposite ∠1 + Opposite ∠2',
    takeaways: [
      'Isosceles triangles have equal angles opposite their two equal sides.',
      'Triangle inequality rule: sum of any two sides > third side.',
      'In a right triangle, the two acute angles always sum to 90°.',
    ],
    workedExample: {
      prompt: 'Interior opposite angles are 48° and 67°. Find the exterior angle.',
      solution: 'Exterior angle = 48° + 67° = 115°.',
    },
  },
  {
    id: 'c7-math-comparing',
    grade: 7,
    domain: 'math',
    topic: 'Comparing Quantities & %',
    summary:
      'Percentages compare parts out of 100 and unify profit/loss and simple interest (SI = P·R·T / 100) calculations.',
    keyRule: 'SI = (P × R × T) / 100   |   % Change = (Change / Original) × 100',
    takeaways: [
      'Always calculate profit % or loss % over the Cost Price (CP), not Selling Price.',
      'Find 10% by shifting the decimal one place left, and 1% by shifting two places left.',
      'Convert fractions to percentages by multiplying by 100%.',
    ],
    workedExample: {
      prompt: 'Find Simple Interest on ₹4,000 at 5% p.a. for 3 years.',
      solution: 'SI = (4000 × 5 × 3) / 100 = ₹600.',
    },
  },
  {
    id: 'c7-mental-series',
    grade: 7,
    domain: 'mental',
    topic: 'Arithmetic Pattern Series',
    summary:
      'Arithmetic and odd-step sequences grow predictably when you track differences between consecutive terms left to right.',
    keyRule: 'aₙ = a₁ + (n − 1)d   |   Check Δ₁ = Term(k+1) − Term(k)',
    takeaways: [
      'Always write the difference between pairs right underneath the terms.',
      'Look out for constant jumps (+d) or consecutive odd jumps (+3, +5, +7, +9).',
      'Verify your rule on at least two transitions before picking the missing number.',
    ],
    workedExample: {
      prompt: 'Find next term in 5, 8, 13, 20, ?',
      solution: 'Gaps are +3, +5, +7, next is +9 → 20 + 9 = 29.',
    },
  },
  {
    id: 'c7-mental-coding',
    grade: 7,
    domain: 'mental',
    topic: 'Alphabet & Number Coding',
    summary:
      'Letter and number coding maps characters using uniform shifts (+k or −k), reverse pairs (A↔Z), or place-value sums.',
    keyRule: 'Shift = (Coded Position − Original Position) mod 26',
    takeaways: [
      'Test the shift on the first and last letters to confirm whether the offset is constant or alternating.',
      'Keep A=1, E=5, J=10, O=15, T=20, Y=25 handy as anchor markers.',
      'Check reverse alphabet pairs (sum of positions = 27, e.g., A=1 & Z=26).',
    ],
    workedExample: {
      prompt: 'If BOOK shifts +1 to CPPL, encode MATH.',
      solution: 'M→N, A→B, T→U, H→I → NBUI.',
    },
  },
  {
    id: 'c7-sci-heat',
    grade: 7,
    domain: 'science',
    topic: 'Heat & Temperature Scales',
    summary:
      'Thermal energy flows from warmer to cooler regions by conduction (solids), convection (fluids/sea breeze), and radiation (vacuum/sunlight).',
    keyRule: 'Conduction (Solids) · Convection (Fluids) · Radiation (No Medium Needed)',
    takeaways: [
      'Metals conduct heat fast; wood, plastic, and trapped air act as insulators.',
      'During the day, warm land air rises and cool sea breeze flows inland by convection.',
      'Clinical thermometers span 35°C–42°C with a kink to stop mercury falling immediately.',
    ],
    workedExample: {
      prompt: 'Why do dark woollen winter clothes keep you warm?',
      solution: 'Dark surfaces absorb radiant heat while trapped air pockets block conductive heat loss.',
    },
  },
  {
    id: 'c7-sci-acids',
    grade: 7,
    domain: 'science',
    topic: 'Acids, Bases & Indicators',
    summary:
      'Natural indicators like litmus, turmeric, and china rose distinguish acids from bases; mixing an acid and base drives neutralisation into salt and water.',
    keyRule: 'Acid (Blue Litmus → Red) + Base (Red Litmus → Blue) → Salt + Water + Heat',
    takeaways: [
      'Turmeric stays yellow in acids/neutral water and turns reddish-brown in bases (soap).',
      'Antacids contain mild bases like magnesium hydroxide to neutralise excess stomach acid.',
      'Soil neutralisation adds quicklime/slaked lime to acidic soil or organic compost to basic soil.',
    ],
    workedExample: {
      prompt: 'Why apply baking soda paste after an ant sting?',
      solution: 'Mildly basic baking soda neutralises injected formic acid.',
    },
  },
  {
    id: 'c7-sci-circuits',
    grade: 7,
    domain: 'science',
    topic: 'Electric Circuits & Heating',
    summary:
      'Current flows only through a closed conducting loop. Resistance converts electrical energy into heat—used intentionally in toasters and safety fuses.',
    keyRule: 'Closed Loop Required   |   Heat ∝ I² · R · t',
    takeaways: [
      'A fuse melts when current spikes, breaking the circuit before wiring overheats.',
      'Nichrome coils have high resistance and high melting point for heaters.',
      'Miniature Circuit Breakers (MCBs) trip automatically without needing wire replacement.',
    ],
    workedExample: {
      prompt: 'Why is a fuse wire made from a low-melting-point alloy?',
      solution: 'It melts promptly during a short-circuit surge to open the circuit safely.',
    },
  },
  {
    id: 'c7-soc-atmosphere',
    grade: 7,
    domain: 'social',
    topic: 'Earth Interior & Atmosphere',
    summary:
      'Earth is structured in concentric layers (crust, mantle, core) surrounded by atmospheric layers where air pressure decreases rapidly with altitude.',
    keyRule: 'Troposphere (Weather) → Stratosphere (Ozone) → Mesosphere → Thermosphere',
    takeaways: [
      'Air moves horizontally from high-pressure belts toward low-pressure zones as wind.',
      'Almost all clouds and weather occur inside the lowest layer, the troposphere.',
      'Warm air rises creating low pressure; cold dense air sinks creating high pressure.',
    ],
    workedExample: {
      prompt: 'Which layer shields life by absorbing ultraviolet solar rays?',
      solution: 'The ozone layer inside the Stratosphere.',
    },
  },
  {
    id: 'c7-soc-gov',
    grade: 7,
    domain: 'social',
    topic: 'State Government & Equality',
    summary:
      'Citizens elect Members of Legislative Assembly (MLAs); the majority party or coalition elects a Chief Minister and Council of Ministers accountable to the assembly.',
    keyRule: 'Universal Adult Franchise (18+) → Elected MLAs → Majority Government',
    takeaways: [
      'Article 15 of the Constitution prohibits discrimination on religion, race, caste, sex, or birthplace.',
      'MLAs debate bills, question ministers, and approve state budgets inside the Vidhan Sabha.',
      'Public health and state roads are overseen by state ministries.',
    ],
    workedExample: {
      prompt: 'Who appoints the Chief Minister formally after assembly elections?',
      solution: 'The State Governor invites the leader of the majority MLA party or coalition.',
    },
  },

  // ==================== CLASS 9 (NCERT Class 9 Maths / Science / Social) ====================
  {
    id: 'c9-math-number-systems',
    grade: 9,
    domain: 'math',
    topic: 'Number Systems & Surds',
    summary:
      'Real numbers unite rational (p/q) and irrational numbers (√2, π). Rationalising denominators and applying fractional exponents simplify radical expressions cleanly.',
    keyRule: '1 / (√a + √b) = (√a − √b) / (a − b)   |   (a^m)^n = a^(mn)',
    takeaways: [
      'Multiply numerator and denominator by the conjugate (√a − √b) to remove square roots below.',
      'A rational p/q terminates in decimal form iff prime factors of q are only 2 and/or 5.',
      'Non-terminating, non-repeating decimals are always irrational.',
    ],
    workedExample: {
      prompt: 'Evaluate 64^(2/3).',
      solution: '64 = 4³ → (4³)^(2/3) = 4² = 16.',
    },
  },
  {
    id: 'c9-math-polynomials',
    grade: 9,
    domain: 'math',
    topic: 'Polynomials & Factorisation',
    summary:
      'Polynomials combine whole-number powers of variables. The Remainder Theorem evaluates p(a) directly when dividing by (x − a), and algebraic identities factor quadratics in seconds.',
    keyRule: 'Remainder of p(x) ÷ (x − a) = p(a)   |   a² − b² = (a − b)(a + b)',
    takeaways: [
      'If p(a) = 0, then (x − a) is an exact factor of p(x) (Factor Theorem).',
      'Spot (a ± b)² = a² ± 2ab + b² before expanding long brackets.',
      'Splitting the middle term factors x² + (p+q)x + pq into (x+p)(x+q).',
    ],
    workedExample: {
      prompt: 'Find remainder when p(x) = x² + 3x − 4 is divided by (x − 2).',
      solution: 'Evaluate p(2) = 4 + 6 − 4 = 6.',
    },
  },
  {
    id: 'c9-math-coord',
    grade: 9,
    domain: 'math',
    topic: 'Coordinate Geometry',
    summary:
      'Two perpendicular axes (x-abscissa, y-ordinate) divide the Cartesian plane into four quadrants based on sign pairs.',
    keyRule: 'Q1 (+,+) · Q2 (−,+) · Q3 (−,−) · Q4 (+,−)   |   Dist from x-axis = |y|',
    takeaways: [
      'Any point on the x-axis has y = 0; any point on the y-axis has x = 0.',
      'Perpendicular distance from the x-axis equals |y|; from the y-axis equals |x|.',
      'Origin coordinates are (0, 0).',
    ],
    workedExample: {
      prompt: 'Locate (−4, 7) and find its distance from the x-axis.',
      solution: 'Quadrant II (−, +), 7 units from the x-axis.',
    },
  },
  {
    id: 'c9-math-heron',
    grade: 9,
    domain: 'math',
    topic: "Heron's Formula & Triangles",
    summary:
      'Heron’s formula computes the exact area of any triangle using only its three side lengths a, b, and c—without needing perpendicular height.',
    keyRule: 's = (a + b + c) / 2   |   Area = √(s(s − a)(s − b)(s − c))',
    takeaways: [
      'Always calculate semi-perimeter s first by halving the perimeter.',
      'Check if a² + b² = c² first—right triangles simplify instantly to ½ × a × b.',
      'Factor squares inside the square root instead of multiplying giant numbers.',
    ],
    workedExample: {
      prompt: 'Sides are 13 cm, 14 cm, 15 cm. Find area.',
      solution: 's = 21 → Area = √(21 × 8 × 7 × 6) = √(7² × 4² × 3²) = 84 cm².',
    },
  },
  {
    id: 'c9-math-volumes',
    grade: 9,
    domain: 'math',
    topic: 'Surface Areas & Volumes',
    summary:
      'Right circular cones, spheres, and hemispheres obey clean π-radius-height volume and curved surface area relations.',
    keyRule: 'V_cone = (1/3)πr²h   |   V_sphere = (4/3)πr³   |   TSA_hemisphere = 3πr²',
    takeaways: [
      'A cone occupies exactly 1/3 the volume of a cylinder sharing the same radius and height.',
      'Slant height of a cone follows Pythagoras: l² = r² + h².',
      'Curved surface area of a cone = πrl; sphere total surface area = 4πr².',
    ],
    workedExample: {
      prompt: 'Cone with r = 6 cm, h = 7 cm (π = 22/7). Find volume.',
      solution: 'V = (1/3) × (22/7) × 36 × 7 = 264 cm³.',
    },
  },
  {
    id: 'c9-mental-series',
    grade: 9,
    domain: 'mental',
    topic: 'Second-Order & Square Series',
    summary:
      'Sequences whose first differences grow steadily reveal constant second differences (Δ₂) or quadratic n² ± k rules.',
    keyRule: 'Δ₁(n) = T(n+1) − T(n)   |   Δ₂ = Δ₁(n+1) − Δ₁(n) = Constant',
    takeaways: [
      'Compute two layers of differences whenever first jumps are unequal.',
      'Compare terms against perfect squares (1, 4, 9, 16, 25, 36, 49) or 2n².',
      'Add the updated gap to the latest term to predict cleanly.',
    ],
    workedExample: {
      prompt: 'Predict next in 2, 8, 18, 32, ?',
      solution: 'Pattern is 2n² (or gaps +6, +10, +14, +18) → 50.',
    },
  },
  {
    id: 'c9-sci-motion',
    grade: 9,
    domain: 'science',
    topic: 'Laws of Motion & Inertia',
    summary:
      'Newton’s laws connect force, mass, and acceleration. Inertia resists velocity changes, while unbalanced force accelerates mass according to F = m · a.',
    keyRule: 'F = m · a   |   v = u + at   |   Momentum p = m · v',
    takeaways: [
      'Balanced forces produce zero acceleration (constant velocity or rest).',
      'Impulse F·Δt changes momentum; airbags lengthen Δt to lower peak impact force.',
      'Action and reaction forces are equal and opposite on two different bodies.',
    ],
    workedExample: {
      prompt: 'A 5 kg mass accelerates at 4 m/s². Net force?',
      solution: 'F = m × a = 5 × 4 = 20 N.',
    },
  },
  {
    id: 'c9-sci-mole',
    grade: 9,
    domain: 'science',
    topic: 'Atoms, Molecules & Mole Concept',
    summary:
      'Chemical reactions conserve mass atom-for-atom. One mole contains 6.022 × 10²³ particles with mass in grams equal to the formula mass.',
    keyRule: 'Moles n = Mass / Molar Mass   |   1 mol = 6.022 × 10²³ particles',
    takeaways: [
      'Criss-cross ion valencies to write neutral formulae (e.g., Al³⁺ + O²⁻ → Al₂O₃).',
      'Total mass of reactants always equals total mass of products in a closed vessel.',
      'Molar mass of CO₂ = 12 + 2(16) = 44 g/mol.',
    ],
    workedExample: {
      prompt: 'How many moles are in 88 g of CO₂ (molar mass 44 g/mol)?',
      solution: 'n = 88 / 44 = 2 moles.',
    },
  },
  {
    id: 'c9-soc-geo',
    grade: 9,
    domain: 'social',
    topic: 'India Size, Drainage & Monsoon',
    summary:
      'India spans 8°4′N to 37°6′N and 68°7′E to 97°25′E with IST anchored at 82°30′E, while relief mountains shape orographic monsoon rainfall and river basins.',
    keyRule: 'IST Meridian = 82°30′E (UTC +5:30)   |   Windward Rain vs Leeward Rain-Shadow',
    takeaways: [
      'Himalayan rivers (Ganga, Brahmaputra, Indus) are perennial (snow + rain fed); Peninsular rivers are seasonal.',
      'Moist SW monsoon winds drop heavy rain on Western Ghats windward slopes and leave Deccan drier.',
      'Tropic of Cancer (23°30′N) divides India roughly into tropical south and subtropical north.',
    ],
    workedExample: {
      prompt: 'Why is sunset two hours earlier in Arunachal Pradesh than Gujarat yet watches show the same time?',
      solution: 'Both follow IST aligned to the central 82°30′E meridian across India.',
    },
  },
  {
    id: 'c9-soc-democracy',
    grade: 9,
    domain: 'social',
    topic: 'Constitutional Design & Elections',
    summary:
      'Constitutional democracy pairs universal adult franchise with independent election oversight and institutional checks so power remains accountable to citizens.',
    keyRule: 'Universal Suffrage + Independent Election Commission + Judicial Review',
    takeaways: [
      'Constitutions define both citizens’ rights and limits on government power.',
      'Reserved constituencies ensure equitable representation across communities.',
      'Regular competitive elections allow peaceful transfer of power.',
    ],
    workedExample: {
      prompt: 'Why is the Election Commission kept independent of the Cabinet?',
      solution: 'To guarantee neutral administration of elections free from ruling-party influence.',
    },
  },

  // ==================== CLASS 10 (NCERT Rationalised 10th Board Syllabus) ====================
  {
    id: 'c10-math-quadratics',
    grade: 10,
    domain: 'math',
    topic: 'Quadratic Equations',
    summary:
      'Quadratic equations ax² + bx + c = 0 have up to two roots governed by the discriminant Δ = b² − 4ac, with sum −b/a and product c/a.',
    keyRule: 'x = (−b ± √(b² − 4ac)) / 2a   |   α + β = −b/a,  αβ = c/a',
    takeaways: [
      'Δ > 0 gives two distinct real roots; Δ = 0 gives equal roots; Δ < 0 gives no real roots.',
      'Use Vieta sums (α + β) and products (αβ) to solve symmetric expressions without finding roots.',
      'Always check a ≠ 0 when verifying quadratic degree.',
    ],
    workedExample: {
      prompt: 'Find sum and product of roots for x² − 9x + 14 = 0.',
      solution: 'Sum = 9, Product = 14 (roots are 2 and 7).',
    },
  },
  {
    id: 'c10-math-ap',
    grade: 10,
    domain: 'math',
    topic: 'Arithmetic Progressions',
    summary:
      'An Arithmetic Progression advances by a constant common difference d; closed-form expressions compute any nth term or sum of n terms without listing every entry.',
    keyRule: 'aₙ = a + (n − 1)d   |   Sₙ = (n / 2)[2a + (n − 1)d] = (n / 2)(a + l)',
    takeaways: [
      'Common difference d = a_(k+1) − a_k can be positive, negative, or zero.',
      'Three numbers in AP can be written cleanly as (a − d), a, (a + d) so d cancels in their sum.',
      'Check (n − 1), not n, when stepping from the 1st term to the nth term.',
    ],
    workedExample: {
      prompt: 'Find the 12th term of 5, 9, 13, 17, ...',
      solution: 'a₁₂ = 5 + (12 − 1)×4 = 5 + 44 = 49.',
    },
  },
  {
    id: 'c10-math-trigonometry',
    grade: 10,
    domain: 'math',
    topic: 'Trigonometry & Heights',
    summary:
      'Trigonometric ratios relate right-triangle angles to side proportions, enabling indirect calculation of tower heights, slopes, and elevation distances.',
    keyRule: 'sin θ = Opp/Hyp   |   cos θ = Adj/Hyp   |   tan θ = Opp/Adj   |   sin²θ + cos²θ = 1',
    takeaways: [
      'Memorize 30°, 45°, 60° anchor values: tan 30° = 1/√3, tan 45° = 1, tan 60° = √3.',
      'Angle of elevation (looking up) equals angle of depression (looking down) by alternate angles.',
      'Sketch the right triangle before choosing tan, sin, or cos.',
    ],
    workedExample: {
      prompt: 'Shadow of a tower is 20 m when sun elevation is 60°. Tower height?',
      solution: 'h = 20 × tan 60° = 20√3 m.',
    },
  },
  {
    id: 'c10-math-circles',
    grade: 10,
    domain: 'math',
    topic: 'Coordinate Distance & Circles',
    summary:
      'Coordinate distance √((x₂ − x₁)² + (y₂ − y₁)²) pairs with NCERT Circle Theorems: tangents meet radii at 90° and equal tangents extend from any external point.',
    keyRule: 'd = √((x₂ − x₁)² + (y₂ − y₁)²)   |   Radius ⊥ Tangent at Point of Contact',
    takeaways: [
      'Two tangents drawn from an external point P to a circle have equal length (PQ = PR).',
      'Centre O, contact point T, and external point P form a right triangle at T (OP² = OT² + PT²).',
      'Midpoint of segment joining (x₁, y₁) and (x₂, y₂) is ((x₁+x₂)/2, (y₁+y₂)/2).',
    ],
    workedExample: {
      prompt: 'Tangent length = 12 cm, distance from centre = 13 cm. Find radius.',
      solution: 'r = √(13² − 12²) = 5 cm.',
    },
  },
  {
    id: 'c10-math-prob',
    grade: 10,
    domain: 'math',
    topic: 'Probability & Statistics',
    summary:
      'Theoretical probability measures favourable outcomes divided by equally likely total outcomes; Statistics links Mean, Median, and Mode empirically.',
    keyRule: 'P(E) + P(not E) = 1   |   3 Median = Mode + 2 Mean',
    takeaways: [
      'Probability always lies in [0, 1]: 0 for impossible events, 1 for sure events.',
      'A standard deck has 52 cards (4 suits × 13 cards; 12 face cards).',
      'Mean gives arithmetic average; Median gives middle value; Mode gives highest-frequency class.',
    ],
    workedExample: {
      prompt: 'Probability of NOT getting a 6 on a fair die?',
      solution: 'P(not 6) = 1 − 1/6 = 5/6.',
    },
  },
  {
    id: 'c10-mental-cond',
    grade: 10,
    domain: 'mental',
    topic: 'Conditional Statement Deduction',
    summary:
      'Every conditional statement "If P, then Q" is logically equivalent strictly to its contrapositive "If not Q, then not P"—not its converse.',
    keyRule: '(P → Q)  ≡  (¬Q → ¬P)   |   Converse (Q → P) is NOT guaranteed',
    takeaways: [
      'Never assume "If P then Q" implies "If Q then P".',
      'To test a contrapositive quickly, negate both clauses and swap their positions.',
      'One counterexample where P holds and Q fails falsifies "If P then Q".',
    ],
    workedExample: {
      prompt: 'Contrapositive of "If a number ends in 0, it is divisible by 5"?',
      solution: '"If a number is not divisible by 5, it does not end in 0."',
    },
  },
  {
    id: 'c10-sci-lenses',
    grade: 10,
    domain: 'science',
    topic: 'Refraction, Lenses & Eye',
    summary:
      'Spherical lenses refract parallel rays to a focal point; lens power P = 1/f (in metres) corrects myopia (concave, −D) and hypermetropia (convex, +D).',
    keyRule: '1/f = 1/v − 1/u   |   Power P = 1 / f(m) [Dioptres]   |   m = v / u',
    takeaways: [
      'Convex (converging) lenses have positive focal length and positive power (+D).',
      'Concave (diverging) lenses have negative focal length and negative power (−D), correcting nearsightedness (myopia).',
      'Snell’s law: n₁ sin i = n₂ sin r; light bends toward the normal entering denser media.',
    ],
    workedExample: {
      prompt: 'Focal length of convex lens = +50 cm (+0.5 m). Find power.',
      solution: 'P = 1 / 0.5 = +2 D.',
    },
  },
  {
    id: 'c10-sci-electricity',
    grade: 10,
    domain: 'science',
    topic: "Electricity & Ohm's Law",
    summary:
      'Ohm’s Law relates potential difference, current, and resistance linearly at constant temperature. Series circuits add resistances directly; parallel branches reduce net resistance.',
    keyRule: 'V = I · R   |   R_series = R₁ + R₂   |   1/R_parallel = 1/R₁ + 1/R₂   |   P = V · I',
    takeaways: [
      'Current stays identical across series components; voltage stays identical across parallel branches.',
      'Two equal resistors R in parallel yield R / 2; n equal resistors yield R / n.',
      '1 kWh (1 commercial unit of electricity) equals 3.6 × 10⁶ Joules.',
    ],
    workedExample: {
      prompt: 'Two 6 Ω resistors in parallel across 12 V. Total current?',
      solution: 'R_eq = 6/2 = 3 Ω → I = 12 / 3 = 4 A.',
    },
  },
  {
    id: 'c10-sci-chem',
    grade: 10,
    domain: 'science',
    topic: 'Chemical Reactions & pH',
    summary:
      'Balanced chemical equations conserve atoms across combination, decomposition, displacement, and redox reactions; the 0–14 pH scale quantifies hydrogen ion concentration.',
    keyRule: 'pH < 7 (Acidic)   |   pH = 7 (Neutral)   |   pH > 7 (Basic)   |   Oxidation = +O / −e⁻',
    takeaways: [
      'In redox reactions, the substance losing oxygen (or gaining electrons) is reduced.',
      'More reactive metals displace less reactive metals from aqueous salt solutions.',
      'Tooth enamel decays when mouth pH falls below 5.5.',
    ],
    workedExample: {
      prompt: 'What happens when zinc metal enters CuSO₄ solution?',
      solution: 'Zinc displaces copper: Zn + CuSO₄ → ZnSO₄ + Cu (blue colour fades).',
    },
  },
  {
    id: 'c10-soc-fed',
    grade: 10,
    domain: 'social',
    topic: 'Federalism & Power Sharing',
    summary:
      'Federalism distributes sovereign law-making authority across Union, State, and local tiers via Union, State, and Concurrent Lists.',
    keyRule: 'Union List (Defence/Currency) · State List (Police/Agri) · Concurrent List (Education/Forests)',
    takeaways: [
      'Power sharing across tiers (vertical) and organs (horizontal) strengthens democratic stability.',
      '73rd & 74th Constitutional Amendments empowered rural Panchayats and urban Municipalities.',
      'On Concurrent List conflicts, Parliamentary Union law prevails.',
    ],
    workedExample: {
      prompt: 'Which constitutional list includes Education and Marriage?',
      solution: 'The Concurrent List (both Union and State legislatures may pass laws).',
    },
  },
  {
    id: 'c10-soc-economy',
    grade: 10,
    domain: 'social',
    topic: 'Economy Sectors & Globalisation',
    summary:
      'Economic output divides into Primary (natural extraction), Secondary (manufacturing), and Tertiary (services), linked globally through trade, credit, and supply chains.',
    keyRule: 'GDP = Value of Final Goods & Services across Primary + Secondary + Tertiary',
    takeaways: [
      'Count only final goods in GDP to avoid double-counting raw materials.',
      'Tertiary services generate the largest share of modern GDP, while Primary still employs large workforces.',
      'Formal credit (banks, cooperatives) offers regulated interest vs. informal lenders.',
    ],
    workedExample: {
      prompt: 'Flour sold to a bakery vs. bread sold to a customer: which counts in GDP?',
      solution: 'Only final bread sold to the customer counts in GDP (flour value is already included).',
    },
  },
  // ==================== CLASS 6 NCERT CONCEPTS ====================
  {
    id: 'c6-math-whole-numbers',
    grade: 6,
    domain: 'math',
    topic: 'Whole Numbers, Primes & HCF-LCM',
    summary:
      'Prime factorisation breaks every composite number into unique prime building blocks, unlocking fast HCF, LCM, and number pattern reasoning (NCERT Ganita Prakash Ch 1, 3, 5).',
    keyRule: 'a × b = HCF(a, b) × LCM(a, b)  ·  2 is the only even prime number',
    takeaways: [
      'A prime number has exactly 2 distinct factors (1 and itself); 1 is neither prime nor composite.',
      'HCF picks the lowest powers of shared primes; LCM picks the highest powers of all primes present.',
      'Divisibility shortcuts: sum of digits ÷ 3 or 9; last two digits ÷ 4; ends in 0 or 5 for ÷ 5.',
    ],
    workedExample: {
      prompt: 'Find HCF and LCM of 18 and 24.',
      solution: '18 = 2 × 3² and 24 = 2³ × 3 → HCF = 2 × 3 = 6; LCM = 2³ × 3² = 72.',
    },
  },
  {
    id: 'c6-math-fractions',
    grade: 6,
    domain: 'math',
    topic: 'Fractions & Number Play',
    summary:
      'Fractions compare equal parts of a whole. Equivalent fractions scale numerator and denominator by the same nonzero factor without changing value (NCERT Ganita Prakash Ch 7).',
    keyRule: 'a/b = (a × k)/(b × k)  ·  Fraction of N = (N ÷ b) × a',
    takeaways: [
      'Convert unlike fractions to a common denominator (LCM) before adding or comparing.',
      'Proper fractions are < 1; improper fractions are ≥ 1 and rewrite cleanly as mixed numbers.',
      'To find a fraction of a quantity, divide by the denominator first to keep mental numbers tiny.',
    ],
    workedExample: {
      prompt: 'Find 3/5 of 45 marbles.',
      solution: '1/5 of 45 = 9 marbles → 3/5 = 3 × 9 = 27 marbles.',
    },
  },
  {
    id: 'c6-math-geometry',
    grade: 6,
    domain: 'math',
    topic: 'Lines, Angles & Symmetry',
    summary:
      'Rays meeting at a vertex form acute (<90°), right (90°), obtuse (90°–180°), and straight (180°) angles; mirror fold lines define reflection symmetry (NCERT Ganita Prakash Ch 2, 8, 9).',
    keyRule: 'Right angle = 90°  ·  Straight angle = 180°  ·  Full turn = 360°',
    takeaways: [
      'A regular n-gon (equilateral triangle, square, regular hexagon) has exactly n lines of symmetry.',
      'Two rays forming a straight line always add up to 180°.',
      'Perpendicular lines intersect at exactly 90°.',
    ],
    workedExample: {
      prompt: 'One angle on a straight line is 62°. What is the adjacent angle?',
      solution: '180° − 62° = 118° (obtuse angle).',
    },
  },
  {
    id: 'c6-math-mensuration',
    grade: 6,
    domain: 'math',
    topic: 'Perimeter & Area',
    summary:
      'Perimeter measures the outer fence length in linear units (cm, m); area measures the enclosed flat surface in square units (sq cm, sq m) (NCERT Ganita Prakash Ch 6).',
    keyRule: 'Rectangle: P = 2(l + b), A = l × b  ·  Square: P = 4s, A = s²',
    takeaways: [
      'Always convert length and breadth to the SAME unit before computing perimeter or area.',
      'Two shapes can share the same perimeter yet have completely different areas.',
      'For any closed polygon, perimeter equals the sum of all outer boundary sides.',
    ],
    workedExample: {
      prompt: 'A square park has side 12 m. Find its perimeter and area.',
      solution: 'Perimeter = 4 × 12 = 48 m; Area = 12 × 12 = 144 sq m.',
    },
  },
  {
    id: 'c6-math-algebra-ratios',
    grade: 6,
    domain: 'math',
    topic: 'Data Handling & Integers',
    summary:
      'Negative integers extend the number line below zero for temperature, elevation, and lift floors; pictographs and bar graphs summarise frequency data clearly (NCERT Ganita Prakash Ch 4, 10).',
    keyRule: 'Moving right on the number line increases value: −5 < −2 < 0 < +3',
    takeaways: [
      'Every positive integer is greater than zero, and zero is greater than every negative integer.',
      'Adding a negative number moves left; subtracting a negative number moves right.',
      'Always check the scale key of a pictograph or bar graph before counting totals.',
    ],
    workedExample: {
      prompt: 'Temperature drops 7°C from +3°C. What is the new reading?',
      solution: '+3 − 7 = −4°C (4 degrees below zero).',
    },
  },
  {
    id: 'c6-mental-patterns',
    grade: 6,
    domain: 'mental',
    topic: 'Number & Skip-Count Patterns',
    summary:
      'Spotting constant differences, doubling rules, and A–Z letter shifts lets Class 6 students decode sequences and simple letter ciphers rapidly.',
    keyRule: 'Step 1: Check adjacent differences (d = t₂ − t₁) or letter positions (A=1..Z=26)',
    takeaways: [
      'Write differences directly between consecutive terms to see if the jump is constant or growing.',
      'For alphabet coding, compare the first and last letters of the sample word to spot the shift immediately.',
      'Check odd-one-out groups by testing parity, prime/composite, or multiples.',
    ],
    workedExample: {
      prompt: 'Find the next term in 6, 13, 20, 27, ?',
      solution: 'Each jump is +7 → 27 + 7 = 34.',
    },
  },
  {
    id: 'c6-mental-symmetry',
    grade: 6,
    domain: 'mental',
    topic: 'Mirror Images & Symmetry',
    summary:
      'Vertical mirrors swap left and right while keeping top and bottom unchanged; systematic counting formulas prevent missed shapes in grids.',
    keyRule: 'Vertical mirror: Left ↔ Right flips, Top/Bottom stays fixed  ·  Row count = n(n+1)/2',
    takeaways: [
      'Letters like A, H, I, M, O, T, U, V, W, X, Y look identical in a vertical mirror.',
      'In a horizontal water reflection, Top ↔ Bottom flips while Left/Right stays fixed.',
      'Count composite shapes systematically by size (1-unit, 2-unit, 3-unit...) to avoid double-counting.',
    ],
    workedExample: {
      prompt: 'How many rectangles exist in a 1 × 4 strip of 4 boxes?',
      solution: '4 × 5 ÷ 2 = 10 rectangles (4 single + 3 pairs + 2 triples + 1 full).',
    },
  },
  {
    id: 'c6-sci-food-habitats',
    grade: 6,
    domain: 'science',
    topic: 'Food, Diversity & Living Habitats',
    summary:
      'Balanced diets combine carbohydrates, proteins, fats, vitamins, and minerals; plants and animals show specialized adaptations to desert, mountain, and aquatic habitats (NCERT Curiosity Ch 2, 3, 10, 11).',
    keyRule: 'Iodine → Starch (blue-black)  ·  Parallel veins → Fibrous roots  ·  Reticulate → Taproot',
    takeaways: [
      'Carbohydrates and fats give energy; proteins build body tissue; vitamins/minerals prevent deficiency diseases.',
      'Camels store fat in humps and excrete concentrated urine to conserve desert water.',
      'Aquatic plants have hollow stems and waxy leaves; mountain trees have sloping conical branches.',
    ],
    workedExample: {
      prompt: 'Why does a cactus have spines instead of broad flat leaves?',
      solution: 'Spines drastically reduce water loss through transpiration in hot desert air.',
    },
  },
  {
    id: 'c6-sci-separation',
    grade: 6,
    domain: 'science',
    topic: 'Materials, Water States & Separation',
    summary:
      'Materials are sorted by solubility, lustre, and transparency; mixtures are separated by matching physical differences such as particle size, density, or evaporation (NCERT Curiosity Ch 6, 8, 9).',
    keyRule: 'Insoluble solid → Filtration/Decantation  ·  Dissolved solid → Evaporation',
    takeaways: [
      'Winnowing uses wind to separate lighter husk from heavier grain; sieving separates different grain sizes.',
      'Evaporation converts liquid water to vapour; condensation cools vapour back into liquid droplets.',
      'Transparent glass lets light pass clearly; translucent paper scatters light; opaque wood blocks it.',
    ],
    workedExample: {
      prompt: 'How do you separate a mixture of sand and salt dissolved in water?',
      solution: 'First filter out insoluble sand, then evaporate the remaining saltwater to recover solid salt.',
    },
  },
  {
    id: 'c6-sci-motion-light',
    grade: 6,
    domain: 'science',
    topic: 'Length, Motion & Temperature',
    summary:
      'Accurate measurement uses standard SI units (metre, second, °C) with eye positioned directly over the scale mark to prevent parallax error (NCERT Curiosity Ch 5, 7).',
    keyRule: 'True Length = End Reading − Start Reading  ·  Normal human body temp = 37°C (98.6°F)',
    takeaways: [
      'Rectilinear motion moves in a straight line; circular motion keeps fixed radius; periodic motion repeats in equal intervals.',
      'Clinical thermometers measure ~35°C–42°C; laboratory thermometers span wider ranges like −10°C–110°C.',
      'Always read the scale vertically from above to avoid parallax measurement errors.',
    ],
    workedExample: {
      prompt: 'A ribbon spans from 3.5 cm to 19.0 cm on a metre scale. Find its length.',
      solution: '19.0 − 3.5 = 15.5 cm.',
    },
  },
  {
    id: 'c6-sci-circuits-magnets',
    grade: 6,
    domain: 'science',
    topic: 'Magnets & Simple Electric Circuits',
    summary:
      'Magnets always have paired North and South poles that align North–South when suspended freely; electric current flows only through closed conducting loops (NCERT Curiosity Ch 4, 12).',
    keyRule: 'Like magnetic poles repel, unlike attract  ·  Bulb glows ONLY in a closed conducting path',
    takeaways: [
      'Iron, nickel, and cobalt are magnetic materials; copper, wood, and plastic are non-magnetic.',
      'Metals like copper and aluminium conduct electricity; rubber and dry plastic act as safety insulators.',
      'An open switch creates an air gap that halts current immediately.',
    ],
    workedExample: {
      prompt: 'Why does a torch bulb stay off when one wire disconnects from the cell terminal?',
      solution: 'The circuit becomes open, breaking the continuous closed loop needed for electric current.',
    },
  },
  {
    id: 'c6-soc-earth-globe',
    grade: 6,
    domain: 'social',
    topic: 'Locating Places, Oceans & Landforms',
    summary:
      'Latitudes (parallels from 0° Equator to 90° poles) and Longitudes (meridians from 0° Prime Meridian) form Earth’s coordinate grid across continents, oceans, mountains, plateaus, and plains (NCERT Exploring Society Ch 1–3).',
    keyRule: '0° Latitude = Equator (N/S)  ·  0° Longitude = Prime Meridian (E/W)  ·  15° = 1 hour',
    takeaways: [
      'Five oceans (Pacific, Atlantic, Indian, Southern, Arctic) cover ~71% of Earth’s surface.',
      'Plains are fertile and densely populated; plateaus are rich in minerals; mountains feed major rivers.',
      'India lies entirely in the Northern and Eastern Hemispheres.',
    ],
    workedExample: {
      prompt: 'Which two coordinates pinpoint any city uniquely on a globe?',
      solution: 'Its Latitude (°N/°S of the Equator) paired with its Longitude (°E/°W of the Prime Meridian).',
    },
  },
  {
    id: 'c6-soc-history-civics',
    grade: 6,
    domain: 'social',
    topic: 'Grassroots Democracy & Work Value',
    summary:
      'From Harappan planned towns and India’s cultural unity to three-tier Panchayati Raj and economic activities, Class 6 Social Science links heritage with everyday citizenship (NCERT Exploring Society Ch 4–14).',
    keyRule: 'Rural Local Govt: Gram Sabha → Gram Panchayat → Panchayat Samiti → Zila Parishad',
    takeaways: [
      'BCE counts backwards before Year 1 CE; archaeological artefacts and inscriptions reconstruct ancient timelines.',
      'Gram Sabha includes all registered adult village voters who review local development work.',
      'Economic activities earn income (farming, manufacturing, services); non-economic work strengthens family and community.',
    ],
    workedExample: {
      prompt: 'How do urban local bodies differ from Panchayati Raj?',
      solution: 'Villages are governed by Gram Panchayats, whereas towns and cities are managed by Municipal Councils and Corporations.',
    },
  },
];

export const ALL_CONCEPT_SHEETS: ConceptCheatSheet[] = [
  ...CONCEPT_LIBRARY.map((sheet) => ({ ...sheet, grade: (sheet.grade ?? 8) as GradeLevel })),
  ...MULTI_CLASS_CONCEPT_SHEETS,
];

export function getConceptSheetsForClass(classTrack: ClassTrackId): ConceptCheatSheet[] {
  if (classTrack === 'combined') {
    return ALL_CONCEPT_SHEETS;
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
  return ALL_CONCEPT_SHEETS.filter((sheet) => (sheet.grade ?? 8) === targetGrade);
}
