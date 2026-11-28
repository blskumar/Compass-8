export const MENTOR_MODE_STORAGE_KEY = 'compass8_mentor_mode_v1';

export type LabChallengeTier = 'core' | 'challenge';

export interface LabChallengeSpec {
  tier: LabChallengeTier;
  title: string;
  prompt: string;
  unitLabel: string;
  expectedValue: number;
  tolerance: number;
  hint: string;
  reasoningSteps: string[];
  correctFeedback: string;
  wrongFeedback: string;
}

export function loadMentorMode(): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    return window.localStorage.getItem(MENTOR_MODE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMentorMode(enabled: boolean): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(MENTOR_MODE_STORAGE_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function buildRatioLabChallenge(
  partA: number,
  partB: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const sumParts = partA + partB;

  if (tier === 'core') {
    const unitMass = 25;
    const challengeTotal = sumParts * unitMass;
    const expected = partB * unitMass;
    return {
      tier: 'core',
      title: 'Quick Quantitative Check',
      prompt: `Keeping your current ratio ${partA} : ${partB}, if a new batch weighs exactly ${challengeTotal} g, how many grams of Copper are in it?`,
      unitLabel: 'g',
      expectedValue: expected,
      tolerance: 0.01,
      hint: `Divide ${challengeTotal} g by the total parts (${partA} + ${partB} = ${sumParts}) to find 1 part first.`,
      reasoningSteps: [
        `Sum the ratio parts: ${partA} (Zinc) + ${partB} (Copper) = ${sumParts} total parts.`,
        `Find the mass of 1 single part: ${challengeTotal} ÷ ${sumParts} = ${unitMass} g per part.`,
        `Multiply Copper's ${partB} parts by ${unitMass} g: ${partB} × ${unitMass} = ${expected} g.`,
      ],
      correctFeedback: `Correct! (${challengeTotal} ÷ ${sumParts} = ${unitMass} g/part × ${partB} = ${expected} g)`,
      wrongFeedback: `Try dividing ${challengeTotal} by ${sumParts} parts first, then multiply by ${partB}.`,
    };
  }

  const extraParts = (partA % 3) + 2;
  const unitMass = 15 + ((partA + partB) % 3) * 5;
  const batchZinc = partA * unitMass;
  const batchCopper = partB * unitMass;
  const targetB = partB + extraParts;
  const expected = extraParts * unitMass;

  return {
    tier: 'challenge',
    title: 'Challenging Ratio-Shift Problem',
    prompt: `An alloy batch holds ${batchZinc} g of Zinc and ${batchCopper} g of Copper (ratio ${partA} : ${partB}). How many grams of pure Copper must be added to shift the ratio to ${partA} : ${targetB}?`,
    unitLabel: 'g',
    expectedValue: expected,
    tolerance: 0.01,
    hint: `Notice that Zinc (${batchZinc} g) is unchanged and still represents ${partA} parts in the new ratio.`,
    reasoningSteps: [
      `Because only Copper is added, ${batchZinc} g of Zinc still equals ${partA} parts, so 1 part = ${batchZinc} ÷ ${partA} = ${unitMass} g.`,
      `In the target ratio ${partA} : ${targetB}, Copper must equal ${targetB} parts = ${targetB} × ${unitMass} = ${targetB * unitMass} g.`,
      `Subtract the starting ${batchCopper} g of Copper: ${targetB * unitMass} − ${batchCopper} = ${expected} g of Copper to add.`,
    ],
    correctFeedback: `Spot on! Keeping Zinc at ${partA} parts (${unitMass} g/part), Copper rises by ${extraParts} parts = +${expected} g.`,
    wrongFeedback: `Anchor on Zinc first (${batchZinc} ÷ ${partA} = ${unitMass} g/part), then compare ${targetB} parts vs ${partB} parts.`,
  };
}

export type SequencePatternKind = 'arithmetic' | 'second-diff' | 'square-offset';

export function buildSequenceLabChallenge(
  patternType: SequencePatternKind,
  startVal: number,
  stepVal: number,
  terms7: number[],
  tier: LabChallengeTier
): LabChallengeSpec {
  const firstDiffs = terms7.slice(1).map((v, i) => v - terms7[i]);
  const secondDiffs = firstDiffs.slice(1).map((v, i) => v - firstDiffs[i]);
  const base = Math.max(1, Math.min(4, startVal));

  if (tier === 'core') {
    const expected = terms7[5];
    if (patternType === 'arithmetic') {
      return {
        tier: 'core',
        title: 'Predict the 6th Term',
        prompt: `Use Layer 1 gaps to predict the hidden 6th term after ${terms7[4]}.`,
        unitLabel: '',
        expectedValue: expected,
        tolerance: 0.01,
        hint: `Every Layer 1 jump stays identical at +${stepVal}.`,
        reasoningSteps: [
          `Check Layer 1 gaps between consecutive terms: every step adds +${stepVal}.`,
          `Since Δ₂ = 0, the next jump after ${terms7[4]} is still +${stepVal}.`,
          `Compute Term 6: ${terms7[4]} + ${stepVal} = ${expected}.`,
        ],
        correctFeedback: `Spot on! Constant step +${stepVal} gives ${expected}.`,
        wrongFeedback: `Add the constant Layer 1 step (+${stepVal}) to ${terms7[4]}.`,
      };
    }

    if (patternType === 'second-diff') {
      return {
        tier: 'core',
        title: 'Predict the 6th Term',
        prompt: `Extend the constant Layer 2 signal (Δ₂ = +${secondDiffs[0]}) to predict the hidden 6th term.`,
        unitLabel: '',
        expectedValue: expected,
        tolerance: 0.01,
        hint: `Add Layer 2 (+${secondDiffs[0]}) to the previous Layer 1 gap (+${firstDiffs[3]}) first.`,
        reasoningSteps: [
          `Layer 2 stays flat at +${secondDiffs[0]}, meaning every Layer 1 jump grows by +${secondDiffs[0]}.`,
          `Next Layer 1 jump = +${firstDiffs[3]} + ${secondDiffs[0]} = +${firstDiffs[4]}.`,
          `Add that jump to Term 5: ${terms7[4]} + ${firstDiffs[4]} = ${expected}.`,
        ],
        correctFeedback: `Spot on! Next gap is +${firstDiffs[4]}, giving ${expected}.`,
        wrongFeedback: `Check Layer 2 (Δ₂ = +${secondDiffs[0]}): add it to the last gap (+${firstDiffs[3]}) first.`,
      };
    }

    return {
      tier: 'core',
      title: 'Predict the 6th Term',
      prompt: `Decode the hidden square-plus-offset rule to predict the 6th term.`,
      unitLabel: '',
      expectedValue: expected,
      tolerance: 0.01,
      hint: `Compare Term 1 (${terms7[0]}) against ${base}² = ${base * base}, or extend Δ₂ = +2 from Layer 2.`,
      reasoningSteps: [
        `Subtract the offset (${stepVal}) from the first terms: ${terms7[0] - stepVal} (${base}²), ${terms7[1] - stepVal} (${base + 1}²), ${terms7[2] - stepVal} (${base + 2}²).`,
        `Term 6 corresponds to base n = ${base + 5}, or Layer 1 gap +${firstDiffs[3]} + 2 = +${firstDiffs[4]}.`,
        `Compute (${base + 5})² + ${stepVal} = ${(base + 5) ** 2} + ${stepVal} = ${expected}.`,
      ],
      correctFeedback: `Spot on! (${base + 5})² + ${stepVal} = ${expected}.`,
      wrongFeedback: `Check Layer 2 (Δ₂ = +2) or compute (${base + 5})² + ${stepVal}.`,
    };
  }

  // Challenging: Predict the 7th Term directly (two steps past Term 5!)
  const expected = terms7[6];
  if (patternType === 'arithmetic') {
    return {
      tier: 'challenge',
      title: 'Challenging Lookahead: Predict the 7th Term',
      prompt: `Jump two positions past Term 5 (${terms7[4]}) without revealing Term 6. What is the 7th term?`,
      unitLabel: '',
      expectedValue: expected,
      tolerance: 0.01,
      hint: `Two constant steps forward means adding 2 × ${stepVal} to Term 5 (${terms7[4]}).`,
      reasoningSteps: [
        `Identify the constant Layer 1 step: Δ₁ = +${stepVal}.`,
        `Term 6 is ${terms7[4]} + ${stepVal} = ${terms7[5]}.`,
        `Term 7 adds one more step: ${terms7[5]} + ${stepVal} = ${expected}.`,
      ],
      correctFeedback: `Exactly right! Two jumps of +${stepVal} from ${terms7[4]} reach ${expected}.`,
      wrongFeedback: `Add +${stepVal} twice to Term 5 (${terms7[4]}).`,
    };
  }

  if (patternType === 'second-diff') {
    return {
      tier: 'challenge',
      title: 'Challenging Lookahead: Predict the 7th Term',
      prompt: `Without seeing Term 6, extend both difference layers two steps ahead from ${terms7[4]}. What is the 7th term?`,
      unitLabel: '',
      expectedValue: expected,
      tolerance: 0.01,
      hint: `Extend Layer 1 twice using Δ₂ = +${secondDiffs[0]}: find Gap 5→6 first, then Gap 6→7.`,
      reasoningSteps: [
        `Last visible gap (Term 4 → 5) is +${firstDiffs[3]}. With Δ₂ = +${secondDiffs[0]}, Gap 5→6 = +${firstDiffs[4]} and Gap 6→7 = +${firstDiffs[5]}.`,
        `Bridge to Term 6: ${terms7[4]} + ${firstDiffs[4]} = ${terms7[5]}.`,
        `Add Gap 6→7 to reach Term 7: ${terms7[5]} + ${firstDiffs[5]} = ${expected}.`,
      ],
      correctFeedback: `Masterful! Extending gaps +${firstDiffs[4]} then +${firstDiffs[5]} lands squarely on ${expected}.`,
      wrongFeedback: `Find both upcoming gaps (+${firstDiffs[4]} and +${firstDiffs[5]}) from Δ₂ = +${secondDiffs[0]}, then add both to ${terms7[4]}.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Lookahead: Predict the 7th Term',
    prompt: `Project the square-plus-offset rule two steps past ${terms7[4]} to predict the 7th term.`,
    unitLabel: '',
    expectedValue: expected,
    tolerance: 0.01,
    hint: `Term 1 starts at ${base}² + ${stepVal}; count up to the 7th base (${base + 6}) or extend Δ₂ = +2 twice.`,
    reasoningSteps: [
      `Spot the pattern family: Term 1 is ${base}² + ${stepVal}, Term 2 is ${base + 1}² + ${stepVal}, up to Term 5 = ${base + 4}² + ${stepVal}.`,
      `Two terms past Term 5 puts Term 7 at base (${base} + 6) = ${base + 6}.`,
      `Compute (${base + 6})² + ${stepVal} = ${(base + 6) ** 2} + ${stepVal} = ${expected}.`,
    ],
    correctFeedback: `Spot on! (${base + 6})² + ${stepVal} = ${expected}.`,
    wrongFeedback: `Either extend Layer 1 gaps (+${firstDiffs[4]} and +${firstDiffs[5]}) or evaluate (${base + 6})² + ${stepVal}.`,
  };
}

export function buildScienceLabChallenge(
  forceN: number,
  areaCm2: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const areaM2 = areaCm2 / 10000;
  const pressurePa = forceN / areaM2;
  const pressureKPa = Number((pressurePa / 1000).toFixed(1));

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'SI Unit Pressure Check',
      prompt: `With Force = ${forceN} N and Contact Area = ${areaCm2} cm², calculate the resulting pressure in kilopascals (kPa, 1 decimal).`,
      unitLabel: 'kPa',
      expectedValue: pressureKPa,
      tolerance: 0.15,
      hint: `Convert ${areaCm2} cm² into m² by dividing by 10,000 before dividing ${forceN} N by area.`,
      reasoningSteps: [
        `Convert area to square metres: ${areaCm2} cm² ÷ 10,000 = ${areaM2.toFixed(4)} m².`,
        `Calculate Pascals: P = F ÷ A = ${forceN} ÷ ${areaM2.toFixed(4)} = ${Math.round(pressurePa).toLocaleString()} Pa.`,
        `Convert Pa to kPa (÷ 1,000): ${pressureKPa} kPa.`,
      ],
      correctFeedback: `Correct! ${forceN} ÷ ${areaM2.toFixed(4)} m² = ${pressureKPa} kPa.`,
      wrongFeedback: `Remember 1 m² = 10,000 cm², and 1 kPa = 1,000 Pa.`,
    };
  }

  const doubledForce = forceN * 2;
  const halvedArea = areaCm2 / 2;
  const scaledKPa = Number(((pressurePa * 4) / 1000).toFixed(1));

  return {
    tier: 'challenge',
    title: 'Challenging Inverse-Proportion Problem',
    prompt: `Currently P = ${pressureKPa} kPa. If Applied Force is doubled to ${doubledForce} N while Contact Area is halved to ${halvedArea} cm², what is the new pressure in kPa?`,
    unitLabel: 'kPa',
    expectedValue: scaledKPa,
    tolerance: 0.15,
    hint: `Track how both changes act on P = F ÷ A: doubling F pushes P up ×2, and halving A pushes P up again.`,
    reasoningSteps: [
      `Doubling Force (${forceN} N → ${doubledForce} N) doubles the numerator of P = F ÷ A, multiplying pressure by 2.`,
      `Halving Contact Area (${areaCm2} cm² → ${halvedArea} cm²) shrinks the denominator by ½, multiplying pressure by another 2.`,
      `Combined scaling = 2 × 2 = 4× current pressure: 4 × ${pressureKPa} kPa = ${scaledKPa} kPa.`,
    ],
    correctFeedback: `Sharp physics reasoning! Doubling F and halving A quadruples pressure to ${scaledKPa} kPa.`,
    wrongFeedback: `Think in scaling factors: F × 2 and A ÷ 2 multiply P = F ÷ A by (2 ÷ 0.5) = 4×.`,
  };
}

export function buildSocialLabChallenge(
  longitude: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  if (tier === 'core') {
    const targetLon = longitude === 0 ? 75 : longitude;
    const absDeg = Math.abs(targetLon);
    const directionText = targetLon >= 0 ? 'East' : 'West';
    const relationText = targetLon >= 0 ? 'ahead of' : 'behind';
    const expectedMinutes = Math.round(absDeg * 4);

    return {
      tier: 'core',
      title: 'Greenwich Offset Check',
      prompt: `How many minutes ${relationText} Greenwich (0° GMT) is ${absDeg}° ${directionText}?`,
      unitLabel: 'min',
      expectedValue: expectedMinutes,
      tolerance: 0.5,
      hint: `Earth rotates 360° in 24 hours, which equals 4 minutes per 1° of longitude.`,
      reasoningSteps: [
        `Measure angular distance from 0° Prime Meridian: ${absDeg}°.`,
        `Multiply degrees by 4 minutes per degree: ${absDeg} × 4 = ${expectedMinutes} minutes.`,
        `Because ${absDeg}° ${directionText} is ${directionText.toLowerCase()} of Greenwich, solar time is ${expectedMinutes} min ${relationText} GMT.`,
      ],
      correctFeedback: `Exact! ${absDeg}° × 4 min/degree = ${expectedMinutes} minutes ${relationText} GMT.`,
      wrongFeedback: `Multiply ${absDeg}° by 4 minutes per degree.`,
    };
  }

  const refLon = longitude === 82.5 ? -75 : 82.5;
  const refLabel = longitude === 82.5 ? 'New York (75°W)' : 'India IST (82.5°E)';
  const currentLabel =
    longitude === 0
      ? '0° GMT (London)'
      : longitude > 0
        ? `${longitude}°E`
        : `${Math.abs(longitude)}°W`;

  const oppositeHemispheres = longitude * refLon < 0;
  const diffDeg = Math.abs(refLon - longitude);
  const expectedMinutes = Math.round(diffDeg * 4);
  const hours = Math.floor(expectedMinutes / 60);
  const mins = expectedMinutes % 60;

  return {
    tier: 'challenge',
    title: 'Challenging Cross-Meridian Gap',
    prompt: `What is the total solar time difference in minutes between ${currentLabel} and ${refLabel}?`,
    unitLabel: 'min',
    expectedValue: expectedMinutes,
    tolerance: 0.5,
    hint: oppositeHemispheres
      ? `These longitudes sit on opposite sides of 0° GMT — add both degree distances from 0° first.`
      : `Both longitudes are in the same hemisphere from 0° GMT — subtract the smaller angle from the larger one.`,
    reasoningSteps: [
      oppositeHemispheres
        ? `${currentLabel} and ${refLabel} lie on opposite sides of 0° GMT, so add both distances: ${Math.abs(longitude)}° + ${Math.abs(refLon)}° = ${diffDeg}°.`
        : `${currentLabel} and ${refLabel} lie on the same side of 0° GMT, so subtract: |${Math.abs(refLon)}° − ${Math.abs(longitude)}°| = ${diffDeg}°.`,
      `Multiply total longitude span by 4 minutes per degree: ${diffDeg} × 4 = ${expectedMinutes} minutes.`,
      `That equals ${hours}h ${mins}m difference between the two meridians.`,
    ],
    correctFeedback: `Exact! ${diffDeg}° separation × 4 min = ${expectedMinutes} minutes (${hours}h ${mins}m).`,
    wrongFeedback: oppositeHemispheres
      ? `Opposite hemispheres cross 0°, so add ${Math.abs(longitude)}° + ${Math.abs(refLon)}° = ${diffDeg}°, then × 4.`
      : `Same hemisphere: subtract |${Math.abs(refLon)}° − ${Math.abs(longitude)}°| = ${diffDeg}°, then × 4.`,
  };
}

export function buildProfitLabChallenge(
  costPrice: number,
  markupPct: number,
  discountPct: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const markedPrice = Math.round(costPrice * (1 + markupPct / 100));
  const sellingPrice = Math.round(markedPrice * (1 - discountPct / 100));
  const netProfitPct = Number((((sellingPrice - costPrice) / costPrice) * 100).toFixed(1));

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Selling Price Check',
      prompt: `With Cost Price ₹${costPrice}, a ${markupPct}% markup, and a ${discountPct}% discount on Marked Price, what is the final Selling Price (₹)?`,
      unitLabel: '₹',
      expectedValue: sellingPrice,
      tolerance: 1,
      hint: `Calculate Marked Price from ₹${costPrice} first, then subtract ${discountPct}% from Marked Price (not Cost Price).`,
      reasoningSteps: [
        `Compute Marked Price: ₹${costPrice} × (1 + ${markupPct}/100) = ₹${markedPrice}.`,
        `Discount is ${discountPct}% of ₹${markedPrice} = ₹${Math.round((markedPrice * discountPct) / 100)}.`,
        `Final Selling Price = ₹${markedPrice} − ₹${Math.round((markedPrice * discountPct) / 100)} = ₹${sellingPrice}.`,
      ],
      correctFeedback: `Spot on! Marked Price ₹${markedPrice} after ${discountPct}% off sells for ₹${sellingPrice}.`,
      wrongFeedback: `First add ${markupPct}% to ₹${costPrice} to get Marked Price, then subtract ${discountPct}% of that Marked Price.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Net Profit/Loss %',
    prompt: `Using Markup = +${markupPct}% followed by Discount = −${discountPct}%, what is the net profit/loss percentage on Cost Price (negative if loss, 1 decimal)?`,
    unitLabel: '%',
    expectedValue: netProfitPct,
    tolerance: 0.15,
    hint: `Do NOT just subtract ${markupPct} − ${discountPct}! Use successive formula: a − b − (a × b) / 100.`,
    reasoningSteps: [
      `Apply successive percentage change: Net % = ${markupPct} − ${discountPct} − (${markupPct} × ${discountPct}) / 100.`,
      `Cross term = (${markupPct * discountPct}) ÷ 100 = ${((markupPct * discountPct) / 100).toFixed(1)}%.`,
      `Net percentage change = ${markupPct - discountPct} − ${((markupPct * discountPct) / 100).toFixed(1)} = ${netProfitPct}%.`,
    ],
    correctFeedback: `Sharp! Successive change gives ${netProfitPct >= 0 ? `+${netProfitPct}%` : `${netProfitPct}%`} net.`,
    wrongFeedback: `Remember discount applies on the higher Marked Price: compute a − b − (a×b)/100.`,
  };
}

export function buildTrainLabChallenge(
  speedKmh: number,
  trainLenM: number,
  bridgeLenM: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const speedMs = Number(((speedKmh * 5) / 18).toFixed(1));
  const totalDist = trainLenM + bridgeLenM;
  const poleSec = Number((trainLenM / speedMs).toFixed(1));
  const bridgeSec = Number((totalDist / speedMs).toFixed(1));

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Signal Pole Crossing Time',
      prompt: `At ${speedKmh} km/h, how many seconds does this ${trainLenM} m train take to pass a stationary signal pole?`,
      unitLabel: 's',
      expectedValue: poleSec,
      tolerance: 0.25,
      hint: `Convert ${speedKmh} km/h to m/s first (× 5/18); a pole has zero width, so distance = ${trainLenM} m.`,
      reasoningSteps: [
        `Convert speed to m/s: ${speedKmh} × (5 / 18) = ${speedMs} m/s.`,
        `Distance needed to clear a pole = ${trainLenM} m.`,
        `Time = ${trainLenM} ÷ ${speedMs} = ${poleSec} seconds.`,
      ],
      correctFeedback: `Exact! ${trainLenM} m ÷ ${speedMs} m/s = ${poleSec} seconds.`,
      wrongFeedback: `Convert ${speedKmh} km/h with × 5/18 first, then divide ${trainLenM} m by that speed in m/s.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Bridge Clearance',
    prompt: `At ${speedKmh} km/h, how many seconds does the ${trainLenM} m train need to COMPLETELY clear a ${bridgeLenM} m bridge?`,
    unitLabel: 's',
    expectedValue: bridgeSec,
    tolerance: 0.3,
    hint: `Convert ${speedKmh} km/h to m/s (× 5/18), and use total distance = Train Length + Bridge Length.`,
    reasoningSteps: [
      `Convert speed: ${speedKmh} × (5 / 18) = ${speedMs} m/s.`,
      `Add both lengths: ${trainLenM} m + ${bridgeLenM} m = ${totalDist} m.`,
      `Time = ${totalDist} ÷ ${speedMs} = ${bridgeSec} seconds.`,
    ],
    correctFeedback: `Mastered! Total ${totalDist} m ÷ ${speedMs} m/s = ${bridgeSec} seconds.`,
    wrongFeedback: `Don't forget to add Train (${trainLenM} m) + Bridge (${bridgeLenM} m) = ${totalDist} m.`,
  };
}

export function buildVectorLabChallenge(
  eastKm: number,
  westKm: number,
  northKm: number,
  southKm: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const netX = eastKm - westKm;
  const netY = northKm - southKm;
  const straightDist = Number(Math.hypot(netX, netY).toFixed(1));
  const totalWalked = eastKm + westKm + northKm + southKm;

  if (tier === 'core') {
    const netHorizontal = Math.abs(netX);
    return {
      tier: 'core',
      title: 'Net East–West Cancellation',
      prompt: `After walking ${eastKm} km East and ${westKm} km West (plus vertical moves), what is the net East–West distance from start in km?`,
      unitLabel: 'km',
      expectedValue: netHorizontal,
      tolerance: 0.1,
      hint: `East and West move along the exact same line in opposite directions—subtract the smaller from the larger.`,
      reasoningSteps: [
        `East displacement = +${eastKm} km; West displacement = −${westKm} km.`,
        `Subtract opposite legs: |${eastKm} − ${westKm}| = ${netHorizontal} km.`,
        `Direction is ${netX >= 0 ? 'East' : 'West'} by ${netHorizontal} km.`,
      ],
      correctFeedback: `Correct! Net horizontal displacement is ${netHorizontal} km.`,
      wrongFeedback: `Cancel opposite moves: |${eastKm} − ${westKm}|.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Shortest Displacement',
    prompt: `Total path walked is ${totalWalked} km (${eastKm}E, ${northKm}N, ${westKm}W, ${southKm}S). What is the shortest straight-line distance from start (km, 1 decimal)?`,
    unitLabel: 'km',
    expectedValue: straightDist,
    tolerance: 0.15,
    hint: `Find net Δx = |E − W| and net Δy = |N − S| first, then apply Pythagoras √(Δx² + Δy²).`,
    reasoningSteps: [
      `Cancel horizontal legs: |${eastKm} − ${westKm}| = ${Math.abs(netX)} km.`,
      `Cancel vertical legs: |${northKm} − ${southKm}| = ${Math.abs(netY)} km.`,
      `Apply Pythagoras: √(${Math.abs(netX)}² + ${Math.abs(netY)}²) = √${netX * netX + netY * netY} ≈ ${straightDist} km.`,
    ],
    correctFeedback: `Exact! Net legs (${Math.abs(netX)}, ${Math.abs(netY)}) give hypotenuse ${straightDist} km.`,
    wrongFeedback: `Reduce to net Δx = ${Math.abs(netX)} and net Δy = ${Math.abs(netY)}, then take √(Δx² + Δy²).`,
  };
}

export function buildClockLabChallenge(
  hour: number,
  minute: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const hourDeg = (hour % 12) * 30 + minute * 0.5;
  const minDeg = minute * 6;
  const rawDiff = Math.abs(hourDeg - minDeg);
  const smallerAngle = Number(Math.min(rawDiff, 360 - rawDiff).toFixed(1));

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Hour Hand Drift Check',
      prompt: `At ${hour}:${String(minute).padStart(2, '0')}, how many degrees has the HOUR hand rotated clockwise past 12 o'clock?`,
      unitLabel: '°',
      expectedValue: Number(hourDeg.toFixed(1)),
      tolerance: 0.2,
      hint: `Each hour mark is 30°, AND the hour hand also creeps forward by 0.5° for every minute.`,
      reasoningSteps: [
        `Base angle for ${hour % 12} o'clock = ${hour % 12} × 30° = ${(hour % 12) * 30}°.`,
        `Minute drift = ${minute} min × 0.5°/min = ${(minute * 0.5).toFixed(1)}°.`,
        `Total hour-hand angle = ${(hour % 12) * 30}° + ${(minute * 0.5).toFixed(1)}° = ${hourDeg.toFixed(1)}°.`,
      ],
      correctFeedback: `Spot on! Hour hand is at ${hourDeg.toFixed(1)}° from 12.`,
      wrongFeedback: `Use 30 × ${hour % 12} + 0.5 × ${minute}.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Clock Hand Angle',
    prompt: `What is the smaller angle between the hour and minute hands at ${hour}:${String(minute).padStart(2, '0')}?`,
    unitLabel: '°',
    expectedValue: smallerAngle,
    tolerance: 0.2,
    hint: `Use |30H − 5.5M|°; if the result exceeds 180°, subtract it from 360° to get the smaller angle.`,
    reasoningSteps: [
      `Hour hand position = ${hour % 12}×30° + ${minute}×0.5° = ${hourDeg.toFixed(1)}°.`,
      `Minute hand position = ${minute}×6° = ${minDeg}°.`,
      `Difference = |${hourDeg.toFixed(1)}° − ${minDeg}°| = ${rawDiff.toFixed(1)}° → smaller angle = ${smallerAngle}°.`,
    ],
    correctFeedback: `Exact! Smaller angle at ${hour}:${String(minute).padStart(2, '0')} is ${smallerAngle}°.`,
    wrongFeedback: `Compute |30(${hour % 12}) − 5.5(${minute})|, and if above 180°, take 360° minus that value.`,
  };
}

export function buildMirrorLabChallenge(
  incidentDeg: number,
  mirrorAngleDeg: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const surfaceGlance = 90 - incidentDeg;
  const rawRatio = 360 / mirrorAngleDeg;
  const imageCount = Number.isInteger(rawRatio) ? rawRatio - 1 : Math.floor(rawRatio);

  if (tier === 'core') {
    const totalTurn = incidentDeg * 2;
    return {
      tier: 'core',
      title: 'Law of Reflection Angle',
      prompt: `A ray hits a plane mirror making ${surfaceGlance}° with the mirror surface (so ∠i = ${incidentDeg}° from normal). What is the total angle between the incident ray and reflected ray?`,
      unitLabel: '°',
      expectedValue: totalTurn,
      tolerance: 0.5,
      hint: `Measure angles from the perpendicular normal: ∠i = 90° − ${surfaceGlance}°, and ∠r equals ∠i.`,
      reasoningSteps: [
        `Angle of incidence from normal: ∠i = 90° − ${surfaceGlance}° = ${incidentDeg}°.`,
        `By Law of Reflection, ∠r = ∠i = ${incidentDeg}°.`,
        `Total angle between incident & reflected rays = ∠i + ∠r = ${totalTurn}°.`,
      ],
      correctFeedback: `Correct! ∠i + ∠r = ${incidentDeg}° + ${incidentDeg}° = ${totalTurn}°.`,
      wrongFeedback: `Find ∠i = 90° − ${surfaceGlance}° = ${incidentDeg}°, then double it for ∠i + ∠r.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Multi-Mirror Images',
    prompt: `Two plane mirrors are hinged at θ = ${mirrorAngleDeg}°. How many clear images of an object placed symmetrically between them will form?`,
    unitLabel: 'images',
    expectedValue: imageCount,
    tolerance: 0.01,
    hint: `Divide 360° by θ = ${mirrorAngleDeg}°; for symmetrical placement or even quotients, subtract 1.`,
    reasoningSteps: [
      `Divide a full circle by mirror angle: 360° ÷ ${mirrorAngleDeg}° = ${rawRatio.toFixed(2).replace(/\.00$/, '')}.`,
      Number.isInteger(rawRatio)
        ? `Because ${rawRatio} is a whole number (symmetric overlap on the back sector), subtract 1.`
        : `Take the integer part floor(${rawRatio.toFixed(2)}) for distinct reflections.`,
      `Total distinct images formed = ${imageCount}.`,
    ],
    correctFeedback: `Exact! Two mirrors at ${mirrorAngleDeg}° produce ${imageCount} images.`,
    wrongFeedback: `Compute 360 ÷ ${mirrorAngleDeg} and apply (360/θ) − 1.`,
  };
}

export function buildSoundLabChallenge(
  freqHz: number,
  amplitudeMm: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const oscIn10s = freqHz * 10;
  const loudnessRatio = amplitudeMm * amplitudeMm;

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Frequency & Oscillations Check',
      prompt: `A tuning fork vibrates at ${freqHz} Hz. How many complete oscillations does it finish in 10 seconds?`,
      unitLabel: 'cycles',
      expectedValue: oscIn10s,
      tolerance: 0.5,
      hint: `1 Hertz (Hz) means 1 complete oscillation every 1 second.`,
      reasoningSteps: [
        `Frequency ${freqHz} Hz = ${freqHz} vibrations per second.`,
        `Multiply rate by time (10 s): ${freqHz} × 10 = ${oscIn10s} oscillations.`,
        `Each cycle lasts T = 1/${freqHz} = ${(1 / freqHz).toFixed(4)} s.`,
      ],
      correctFeedback: `Spot on! ${freqHz} cycles/sec × 10 s = ${oscIn10s} oscillations.`,
      wrongFeedback: `Multiply frequency (${freqHz} Hz) by 10 seconds.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Loudness-Amplitude Law',
    prompt: `Wave loudness (intensity) is proportional to Amplitude². Compared to a quiet 1 mm wave, how many times louder is a wave with Amplitude = ${amplitudeMm} mm?`,
    unitLabel: '×',
    expectedValue: loudnessRatio,
    tolerance: 0.1,
    hint: `Loudness scales with the SQUARE of amplitude, not linearly (A² vs A).`,
    reasoningSteps: [
      `Loudness ratio = (New Amplitude ÷ Base Amplitude)².`,
      `Ratio of amplitudes = ${amplitudeMm} ÷ 1 = ${amplitudeMm}.`,
      `Square the amplitude factor: ${amplitudeMm}² = ${loudnessRatio}× louder.`,
    ],
    correctFeedback: `Exact! Scaling amplitude ×${amplitudeMm} boosts sound energy ×${loudnessRatio}.`,
    wrongFeedback: `Remember loudness ∝ Amplitude²: square ${amplitudeMm}.`,
  };
}

export function buildMapScaleLabChallenge(
  scaleDenominator: number,
  mapDistCm: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const groundKm = Number(((mapDistCm * scaleDenominator) / 100000).toFixed(2));
  const scaledDistKm = Number((((mapDistCm * 2) * scaleDenominator) / 100000).toFixed(2));

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Ground Distance Conversion',
      prompt: `On a 1 : ${scaleDenominator.toLocaleString()} map, two stations are ${mapDistCm} cm apart. What is the real ground distance in kilometres?`,
      unitLabel: 'km',
      expectedValue: groundKm,
      tolerance: 0.05,
      hint: `Multiply ${mapDistCm} cm by ${scaleDenominator.toLocaleString()}, then divide by 100,000 (since 1 km = 100,000 cm).`,
      reasoningSteps: [
        `Map cm to ground cm: ${mapDistCm} × ${scaleDenominator.toLocaleString()} = ${(mapDistCm * scaleDenominator).toLocaleString()} cm.`,
        `Recall 1 km = 1,000 m × 100 cm/m = 100,000 cm.`,
        `Divide by 100,000: ${groundKm} km.`,
      ],
      correctFeedback: `Correct! ${(mapDistCm * scaleDenominator).toLocaleString()} cm = ${groundKm} km.`,
      wrongFeedback: `Multiply ${mapDistCm} × ${scaleDenominator.toLocaleString()} and divide by 100,000.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Scale Comparison',
    prompt: `A courier drives from Town A to Town B (${mapDistCm} cm on this 1 : ${scaleDenominator.toLocaleString()} map) and returns by the same route. How many km total is the round trip?`,
    unitLabel: 'km',
    expectedValue: scaledDistKm,
    tolerance: 0.1,
    hint: `Find one-way km first (${mapDistCm} × ${scaleDenominator.toLocaleString()} ÷ 100,000), then double for the round trip.`,
    reasoningSteps: [
      `One-way ground distance = (${mapDistCm} × ${scaleDenominator.toLocaleString()}) ÷ 100,000 = ${groundKm} km.`,
      `Round trip doubles the distance: 2 × ${groundKm} km.`,
      `Total round-trip distance = ${scaledDistKm} km.`,
    ],
    correctFeedback: `Exact! Round trip covers 2 × ${groundKm} = ${scaledDistKm} km.`,
    wrongFeedback: `Convert ${mapDistCm} cm at 1 : ${scaleDenominator.toLocaleString()} to one-way km first, then multiply by 2.`,
  };
}

export function buildPopulationLabChallenge(
  populationK: number,
  areaKm2: number,
  tier: LabChallengeTier
): LabChallengeSpec {
  const population = populationK * 1000;
  const density = Math.round(population / areaKm2);
  const newDensity = Math.round((population * 1.2) / areaKm2);

  if (tier === 'core') {
    return {
      tier: 'core',
      title: 'Population Density Check',
      prompt: `A district has ${population.toLocaleString()} residents across ${areaKm2.toLocaleString()} km². What is the population density (persons per km², nearest integer)?`,
      unitLabel: '/km²',
      expectedValue: density,
      tolerance: 2,
      hint: `Population density equals Total Population divided by Total Land Area.`,
      reasoningSteps: [
        `Convert ${populationK}k into full count: ${population.toLocaleString()} people.`,
        `Divide by land area: ${population.toLocaleString()} ÷ ${areaKm2.toLocaleString()}.`,
        `Population density ≈ ${density} persons/km².`,
      ],
      correctFeedback: `Correct! ≈ ${density} persons per km².`,
      wrongFeedback: `Divide ${population.toLocaleString()} by ${areaKm2.toLocaleString()}.`,
    };
  }

  return {
    tier: 'challenge',
    title: 'Challenging Demographic Growth',
    prompt: `If the district's population (${population.toLocaleString()}) grows by 20% over the next decade while area remains ${areaKm2.toLocaleString()} km², what will the new density be (nearest integer)?`,
    unitLabel: '/km²',
    expectedValue: newDensity,
    tolerance: 3,
    hint: `Growing population by +20% (× 1.2) on fixed land area multiplies density by 1.2 as well.`,
    reasoningSteps: [
      `Current density = ${population.toLocaleString()} ÷ ${areaKm2.toLocaleString()} ≈ ${density}/km².`,
      `New population = ${population.toLocaleString()} × 1.2 = ${(population * 1.2).toLocaleString()}.`,
      `New density = ${(population * 1.2).toLocaleString()} ÷ ${areaKm2.toLocaleString()} ≈ ${newDensity} persons/km².`,
    ],
    correctFeedback: `Exact! +20% population lifts density to ≈ ${newDensity}/km².`,
    wrongFeedback: `Multiply ${population.toLocaleString()} by 1.2, then divide by ${areaKm2.toLocaleString()}.`,
  };
}
