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
