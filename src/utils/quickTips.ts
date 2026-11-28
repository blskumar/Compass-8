import { DomainId } from '../types/aptitude';
import { LabChallengeTier } from './mentorMode';

export const QUICK_TIPS_STORAGE_KEY = 'compass8_quick_tips_v1';

export interface QuickTipEntry {
  category: string;
  tip: string;
}

export function loadQuickTipsEnabled(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(QUICK_TIPS_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveQuickTipsEnabled(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(QUICK_TIPS_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function getSimulatorQuickTip(
  contextKey: string,
  tier: LabChallengeTier = 'core'
): QuickTipEntry {
  const key = contextKey.toLowerCase();

  if (key.startsWith('ratio-')) {
    return tier === 'challenge'
      ? {
          category: 'Ratio Invariant Shortcut',
          tip: 'Lock the mass of 1 ratio unit using whichever ingredient stays unchanged, then multiply by the extra parts added.',
        }
      : {
          category: 'Unitary Speed-Math',
          tip: 'Divide total batch mass by the sum of ratio parts first to find 1 unit, then scale straight to the target part.',
        };
  }

  if (key.startsWith('profit-')) {
    return tier === 'challenge'
      ? {
          category: 'Base-100 Anchor',
          tip: 'Test successive markup +a% and discount −b% on Cost Price = 100, or apply a − b − (a × b) ÷ 100 in one line.',
        }
      : {
          category: 'Decimal Multiplier',
          tip: 'Chain percentage shifts mentally by multiplying Cost Price by (1 + markup) and then by (1 − discount).',
        };
  }

  if (key.startsWith('train-')) {
    return tier === 'challenge'
      ? {
          category: 'm/s to km/h Conversion',
          tip: 'Divide combined train-plus-bridge length by crossing time to get m/s first, then multiply by 18/5 for km/h.',
        }
      : {
          category: '5/18 Speed Shortcut',
          tip: 'Multiply speed in km/h by 5/18 to switch straight to m/s, then divide total train + bridge metres by that speed.',
        };
  }

  if (key.startsWith('seq-')) {
    if (key.includes('second-diff')) {
      return {
        category: 'Difference Layering',
        tip: 'Jot down Layer 1 gaps beneath the sequence first; when Layer 2 is constant, add it to the last gap before updating the term.',
      };
    }
    if (key.includes('square-offset')) {
      return {
        category: 'Square Benchmark',
        tip: 'Compare terms against nearby perfect squares (1, 4, 9, 16, 25, 36, 49) to isolate an n² ± k rule immediately.',
      };
    }
    return {
      category: 'Constant Step Check',
      tip: 'Scan consecutive gaps from left to right first—identical Layer 1 differences mean you simply add that constant once.',
    };
  }

  if (key.startsWith('vec-')) {
    return {
      category: 'Axis Cancellation',
      tip: 'Cancel opposite East–West and North–South legs first, then check if the net components match a 3-4-5 or 5-12-13 right triple.',
    };
  }

  if (key.startsWith('clock-')) {
    return {
      category: 'Clock Angle Formula',
      tip: 'Plug hour H and minutes M into |30H − 5.5M| for instant degrees, subtracting from 360° whenever the result exceeds 180°.',
    };
  }

  if (key.startsWith('science-')) {
    return {
      category: 'Unit Shift Shortcut',
      tip: 'Convert cm² to m² by shifting the decimal four places left (÷ 10,000) before dividing Force in Newtons by Area.',
    };
  }

  if (key.startsWith('mirror-')) {
    return {
      category: 'Normal-Angle Rule',
      tip: 'Always convert grazing surface angles with 90° − surface angle first, since angle of incidence equals angle of reflection from the Normal.',
    };
  }

  if (key.startsWith('sound-')) {
    return {
      category: 'Wave Scaling Rule',
      tip: 'Remember frequency (Hz) alone sets pitch linearly, while loudness scales with the square of amplitude (A²).',
    };
  }

  if (key.startsWith('social-')) {
    return {
      category: '15°/Hour Meridian Rule',
      tip: 'Convert every 15° of longitude into 1 hour (and every 1° into 4 minutes), adding East of GMT and subtracting West.',
    };
  }

  if (key.startsWith('map-')) {
    return {
      category: 'Strip-5-Zeros Scale',
      tip: 'Drop five zeros from a 1:X representative fraction to turn 1 cm on the map directly into kilometres on the ground.',
    };
  }

  if (key.startsWith('pop-')) {
    return {
      category: 'Compact Density Division',
      tip: 'Express population in thousands against km² first so small-number division gives density without juggling trailing zeros.',
    };
  }

  return {
    category: 'Problem-Solving Strategy',
    tip: 'Identify the single invariant quantity or base unit conversion first before running multi-step arithmetic.',
  };
}

const STREAM_TOPIC_TIPS: Record<string, QuickTipEntry> = {
  'Ratio & Proportion': {
    category: 'Unitary Ratio Anchor',
    tip: 'Lock 1 ratio part using the total or unchanged quantity before multiplying out the remaining parts.',
  },
  'Percentages & Profit-Loss': {
    category: 'Base-100 & Net % Rule',
    tip: 'Use a − b − (ab ÷ 100) for markup-then-discount pairs, or compute r% of Year-1 interest directly for Year-2 CI gaps.',
  },
  'Linear Equations': {
    category: 'Coefficient Grouping',
    tip: 'Collect all variable terms on one side and constants on the other in one mental sweep: x = (d − b) ÷ (a − c).',
  },
  'Algebraic Identities': {
    category: 'Factor Pairs First',
    tip: 'Rewrite a² − b² instantly as (a + b)(a − b) to turn large squares into two easy mental factors.',
  },
  'Mensuration & Geometry': {
    category: 'Scale-Factor Power',
    tip: 'When linear dimensions scale by factor k, perimeter scales by k, area by k², and volume by k³ without recalculating shapes.',
  },
  'Speed, Distance & Time': {
    category: '5/18 Speed Conversion',
    tip: 'Multiply km/h by 5/18 for m/s, and remember crossing distance is always train length plus bridge or platform length.',
  },
  'Data Interpretation': {
    category: 'Fraction-to-Degree Link',
    tip: 'Remember 1% of a pie chart equals 3.6°, so 10% is 36° and 25% is 90° for instant sector conversions.',
  },
  'Number Series': {
    category: 'Difference-Layer Scan',
    tip: 'Write the first-difference row immediately—if gaps grow steadily, check Layer 2 differences or nearby perfect squares.',
  },
  'Direction Sense': {
    category: 'Net Axis Pairing',
    tip: 'Pair opposite North/South and East/West steps to cancel them out before applying Pythagoras on the net triangle.',
  },
  'Clocks & Spatial Reasoning': {
    category: 'Clock & Fold Shortcut',
    tip: 'Use |30H − 5.5M| for hand angles, remembering the smaller angle is never more than 180°.',
  },
  'Coding & Decoding': {
    category: 'EJOTY Alphabet Anchor',
    tip: 'Anchor letter positions on E=5, J=10, O=15, T=20, Y=25 to compute shift offsets without counting from A.',
  },
  'Syllogisms & Deduction': {
    category: 'Minimal Venn Check',
    tip: 'Draw the tightest non-overlapping Venn circles allowed by the premises—a conclusion is true only if it holds in every valid diagram.',
  },
  'Ranking & Order Logic': {
    category: 'Overlap −1 Formula',
    tip: 'Add left and right ranks and subtract 1 for total people in a line, or subtract both ends from total when finding who sits between.',
  },
  'Force & Pressure': {
    category: 'Inverse-Area Principle',
    tip: 'Halving contact area doubles pressure for the same force, and remember 1 m² equals 10,000 cm² before dividing.',
  },
  'Light & Reflection': {
    category: 'Normal-Line Symmetry',
    tip: 'Always subtract surface grazing angles from 90° first so incidence and reflection angles stay symmetric about the Normal.',
  },
  'Sound & Frequency': {
    category: 'Pitch vs Loudness Split',
    tip: 'Separate frequency (cycles/sec → pitch) from amplitude (wave height → loudness proportional to A²).',
  },
  'Chemical Effects of Current': {
    category: 'Ion Flow Check',
    tip: 'Remember positive metal ions migrate toward the negative cathode during electroplating, coating the cathode cleanly.',
  },
  'Friction & Motion': {
    category: 'Friction Hierarchy',
    tip: 'Rank contact resistance quickly as Static > Sliding > Rolling because interlocking peaks break once motion starts.',
  },
  'Cells & Microorganisms': {
    category: 'Structure-Function Clue',
    tip: 'Match each organelle or microbe to its unique signature role—nitrogen fixation, fermentation, or rigid plant cell support.',
  },
  'Longitude & Time Zones': {
    category: '4-Minute Meridian Step',
    tip: 'Multiply longitude difference by 4 minutes (or divide by 15° for hours), moving forward East and backward West.',
  },
  'Map Scale & Resources': {
    category: '5-Zero Ground Scale',
    tip: 'Cancel 100,000 cm per km (five zeros) on a map ratio to compare ground distances and large vs small scales at a glance.',
  },
  'Resource & Demographic Data': {
    category: 'Per-Square-Unit Ratio',
    tip: 'Compare population density by dividing headcount by land area rather than looking at raw population totals alone.',
  },
  'Constitutional Civics': {
    category: 'Institution Role Split',
    tip: 'Distinguish law-making (Legislature), execution (Executive), and rights protection/review (Judiciary) before checking options.',
  },
  'Historical Timelines & Cause-Effect': {
    category: 'Policy-to-Impact Chain',
    tip: 'Anchor each era by sequence—revenue system or reform first, economic pressure second, and resistance movement third.',
  },
  // Class 7 NCERT Topics
  'Integers & Rational Fractions': {
    category: 'Sign-Parity Check',
    tip: 'Count negative signs first—an even count gives a positive product, odd gives negative, and subtracting a negative flips to addition.',
  },
  'Simple Equations': {
    category: 'Reverse-Operations Sweep',
    tip: 'Undo addition or subtraction before dividing by the x coefficient: x = (c − b) ÷ a.',
  },
  'Triangles & Angle Properties': {
    category: 'Exterior Sum Shortcut',
    tip: 'Add the two opposite interior angles directly to get the exterior angle without subtracting from 180° first.',
  },
  'Comparing Quantities & %': {
    category: 'Percent-of-Base Anchor',
    tip: 'Move the decimal one place left for 10% and two places left for 1%, and always base profit/loss on Cost Price.',
  },
  'Perimeter & Area Basics': {
    category: 'Half-Perimeter Shortcut',
    tip: 'Divide a rectangle’s perimeter by 2 first to get (length + breadth), then subtract the given side.',
  },
  'Arithmetic Pattern Series': {
    category: 'Constant-Gap Check',
    tip: 'Subtract consecutive terms left to right—spot equal jumps or consecutive odd increments (+3, +5, +7, +9) instantly.',
  },
  'Alphabet & Number Coding': {
    category: 'First-and-Last Filter',
    tip: 'Test the letter shift on only the first and last letters first to eliminate wrong choices in seconds.',
  },
  'Cardinal Direction Sense': {
    category: 'Perpendicular Triple Scan',
    tip: 'Cancel opposite North/South or East/West legs first, then apply the 3-4-5 right triangle rule.',
  },
  'Mirror Symmetry & Counting': {
    category: 'n(n+1)/2 Triangle Count',
    tip: 'For triangles sharing one apex along n base segments, sum 1 + 2 + ... + n = n(n + 1) ÷ 2.',
  },
  'Heat & Temperature Scales': {
    category: 'Transfer-Mode Split',
    tip: 'Match solids to conduction, fluids/winds to convection, and vacuum heat to radiation without mixing them.',
  },
  'Acids, Bases & Indicators': {
    category: 'Indicator Colour Anchor',
    tip: 'Remember B-R (Base turns turmeric Red, Acid turns Blue litmus Red) and Acid + Base neutralise into salt + water.',
  },
  'Physical & Chemical Changes': {
    category: 'New-Substance Test',
    tip: 'Ask if a brand-new product (gas, rust, colour precipitate) formed—state/shape changes alone remain physical.',
  },
  'Electric Circuits & Heating': {
    category: 'Low-Melt Safety Rule',
    tip: 'Heaters need high-melting nichrome coils while fuses need low-melting alloys to snap open on current surges.',
  },
  'Respiration & Plant Transport': {
    category: 'Xy-W / Ph-F Pair',
    tip: 'Link Xylem to upward Water transport and Phloem to multi-directional Food distribution.',
  },
  'Earth Interior & Atmosphere': {
    category: 'Layer-by-Altitude Ladder',
    tip: 'Anchor Troposphere for weather, Stratosphere for ozone, and remember air moves from high to low pressure.',
  },
  'Water Cycle & Ocean Currents': {
    category: 'Current-Mixing Hotspot',
    tip: 'Where warm and cold currents meet, nutrient mixing feeds dense plankton and rich fisheries.',
  },
  'State Government & Equality': {
    category: 'Majority-to-Minister Chain',
    tip: 'Citizens elect MLAs, and the majority coalition selects the Chief Minister accountable to the Vidhan Sabha.',
  },
  'Medieval Kingdoms & Heritage': {
    category: 'Trade & Coinage Link',
    tip: 'Standardised currency solves barter’s double coincidence of wants and speeds tax collection across empires.',
  },
  // Class 9 NCERT Topics
  'Number Systems & Surds': {
    category: 'Conjugate & Cancel',
    tip: 'Multiply by the conjugate (√a − √b) to clear square roots below, or rewrite bases as powers to cancel fractional exponents.',
  },
  'Polynomials & Factorisation': {
    category: 'p(a) Remainder Shortcut',
    tip: 'Skip long division—plug x = a straight into p(x) to get the remainder on dividing by (x − a).',
  },
  'Coordinate Geometry': {
    category: 'Swap-Axis Distance Rule',
    tip: 'Distance from the x-axis equals |y| and distance from the y-axis equals |x|—never mix the coordinates.',
  },
  "Heron's Formula & Triangles": {
    category: 'Right-Triple Bypass',
    tip: 'Check if a² + b² = c² before using Heron’s square root—½ × base × height solves right triples instantly.',
  },
  'Surface Areas & Volumes': {
    category: 'One-Third Cone Rule',
    tip: 'A cone holds exactly 1/3 the volume of a cylinder with equal radius and height, and l² = r² + h².',
  },
  'Second-Order & Square Series': {
    category: 'Layer-2 Gap Scan',
    tip: 'Write the differences of differences when jumps keep growing—a constant Layer 2 gives the next step directly.',
  },
  'Logical Venn & Syllogisms': {
    category: 'Subset-Chain Check',
    tip: 'Draw nested sets from "All A are B"—properties flow inward cleanly, never automatically outward.',
  },
  'Blood Relations & Coded Logic': {
    category: 'Work From "My" Outward',
    tip: 'Always decode family-tree sentences backwards from the speaker ("my...") one generation link at a time.',
  },
  'Cube Nets & Spatial Folding': {
    category: '12(n − 2) Edge Formula',
    tip: 'On an n×n×n painted cube, 8 corners have 3 painted faces, 12(n−2) edge cubes have 2, and 6(n−2)² face cubes have 1.',
  },
  'Laws of Motion & Inertia': {
    category: 'F = ma Two-Step',
    tip: 'Divide unbalanced net force by mass first for acceleration, then multiply by time using v = u + at.',
  },
  'Gravitation & Buoyancy': {
    category: 'Inverse-Square Gravity',
    tip: 'Doubling separation cuts gravitational force to 1/4 (1/d²), and Moon weight is 1/6 of Earth weight.',
  },
  'Work, Energy & Power': {
    category: 'Square Velocity First',
    tip: 'In KE = ½mv², doubling speed quadruples kinetic energy, while perpendicular forces do zero work.',
  },
  'Atoms, Molecules & Mole Concept': {
    category: 'Mass ÷ Molar Mass',
    tip: 'Add atomic masses to lock the molar mass in g/mol first, then divide sample grams by molar mass for moles.',
  },
  'Cell Organelles & Tissues': {
    category: 'Organelle Signature Role',
    tip: 'Pair mitochondria with ATP energy, chloroplasts with sugar synthesis, and xylem/phloem with transport.',
  },
  'India Size, Drainage & Monsoon': {
    category: 'Windward vs Rain-Shadow',
    tip: 'Moist winds drop heavy rain climbing windward mountains and warm dryly descending on the leeward side.',
  },
  'Constitutional Design & Elections': {
    category: 'Referee Independence',
    tip: 'An independent Election Commission guarantees neutral rules free from incumbent cabinet influence.',
  },
  'French Revolution & Modern History': {
    category: 'Estate Vote Ratio Trap',
    tip: 'Notice the Third Estate walked out because "1 vote per Estate" let 2 privileged Estates outvote 98% of citizens.',
  },
  'People as Resource & Poverty': {
    category: 'Zero-Marginal-Output Cue',
    tip: 'Whenever removing extra farm hands keeps total harvest unchanged, you are looking at disguised unemployment.',
  },
  // Class 10 NCERT Topics
  'Quadratic Equations': {
    category: 'Vieta Sum & Product',
    tip: 'Read α + β = −b/a and αβ = c/a straight off coefficients without solving the quadratic formula.',
  },
  'Arithmetic Progressions': {
    category: '(n − 1) Step Rule',
    tip: 'Always multiply common difference d by (n − 1) rather than n when jumping from the 1st term to aₙ.',
  },
  'Trigonometry & Heights': {
    category: '30-45-60 Anchor Values',
    tip: 'Lock tan 45° = 1, tan 60° = √3, and tan 30° = 1/√3 to solve tower elevation heights in one multiplication.',
  },
  'Coordinate Distance & Circles': {
    category: '90° Tangent Triple',
    tip: 'Radius meets tangent at 90°, turning centre-to-point distance, radius, and tangent into a Pythagorean right triangle.',
  },
  'Probability & Statistics': {
    category: 'Complement & Empirical Rule',
    tip: 'Compute P(not E) as 1 − P(E), and link central tendencies via 3 Median = Mode + 2 Mean.',
  },
  'Compound Sequences & Matrices': {
    category: 'Double-Plus-Offset Scan',
    tip: 'Compare each term against 2 × previous first to catch 2·Tₙ ± k recurrence sequences immediately.',
  },
  'Conditional Statement Deduction': {
    category: 'Flip-and-Negate Test',
    tip: 'To get the guaranteed equivalent of "If P then Q", flip both clauses and negate them: "If not Q then not P".',
  },
  'Multi-Variable Analytical Caselets': {
    category: 'Fixed-Anchor First',
    tip: 'Lock absolute positions (like Period 4) and consecutive-pair blocks first before checking exclusions.',
  },
  'Spatial Projection & Bearings': {
    category: 'Clockwise Bearing Math',
    tip: 'Count compass bearings clockwise from North (000° → E 090° → S 180° → W 270°) before checking net triangles.',
  },
  'Refraction, Lenses & Eye': {
    category: 'Metre-Power Sign Check',
    tip: 'Convert focal length to metres before taking 1/f for dioptres—convex lenses are positive (+), concave negative (−).',
  },
  "Electricity & Ohm's Law": {
    category: 'Equal-Parallel Half Rule',
    tip: 'Add series resistors straight, divide equal parallel resistors by branch count (R/n), and apply I = V/R_eq.',
  },
  'Chemical Reactions & pH': {
    category: '7-Anchor Neutralisation',
    tip: 'Values below 7 are acidic and above 7 basic; pairing an acid and base neutralises both into salt and water.',
  },
  'Metals, Carbon & Reactivity': {
    category: '2n + 2 Alkane Formula',
    tip: 'Saturated alkanes follow CₙH₂ₙ₊₂—double the carbons and add 2 hydrogens to verify single-bonded chains.',
  },
  'Life Processes & Heredity': {
    category: '3:1 F₂ Monohybrid Rule',
    tip: 'Selfing heterozygous hybrids (Tt × Tt) reliably gives a 3 dominant : 1 recessive phenotype ratio.',
  },
  'Nationalism in India & Europe': {
    category: 'Timeline Anchor Dates',
    tip: 'Pair 1920–22 with Non-Cooperation, 1930 Dandi Salt March with Civil Disobedience, and 1942 with Quit India.',
  },
  'Federalism & Power Sharing': {
    category: '3-List Jurisdiction Split',
    tip: 'Union handles Defence/Currency, States handle Police/Agri, and shared Concurrent subjects default to Union if in conflict.',
  },
  'Resources, Minerals & Agriculture': {
    category: 'Soil-Crop Pair Match',
    tip: 'Link Deccan basalt black (regur) soil directly to cotton moisture retention and Indo-Gangetic plains to alluvial farming.',
  },
  'Economy Sectors & Globalisation': {
    category: 'Nature-Factory-Service Split',
    tip: 'Classify raw extraction as Primary, manufacturing as Secondary, and transport/banking/IT as Tertiary—counting only final goods in GDP.',
  },
};

const DOMAIN_FALLBACK_TIPS: Record<DomainId, QuickTipEntry> = {
  math: {
    category: 'Mental Math Shortcut',
    tip: 'Simplify ratios or powers of 10 before multiplying so intermediate numbers stay small and easy to verify.',
  },
  mental: {
    category: 'Pattern Elimination',
    tip: 'Check structural invariants—step differences, axis cancellations, or EJOTY positions—before testing full options.',
  },
  science: {
    category: 'SI Unit Sanity Check',
    tip: 'Align every measurement into matching SI units first so proportionality rules give the answer cleanly.',
  },
  social: {
    category: 'Scale & Cause Anchor',
    tip: 'Convert map/time rates per degree or per km first, or trace events from policy cause to social outcome.',
  },
};

export function getStreamQuickTip(topic: string, domain: DomainId): QuickTipEntry {
  return STREAM_TOPIC_TIPS[topic] ?? DOMAIN_FALLBACK_TIPS[domain];
}
