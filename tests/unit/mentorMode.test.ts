import { describe, expect, it } from 'vitest';
import {
  buildClockLabChallenge,
  buildMapScaleLabChallenge,
  buildMirrorLabChallenge,
  buildPopulationLabChallenge,
  buildProfitLabChallenge,
  buildRatioLabChallenge,
  buildScienceLabChallenge,
  buildSequenceLabChallenge,
  buildSocialLabChallenge,
  buildSoundLabChallenge,
  buildTrainLabChallenge,
  buildVectorLabChallenge,
  loadMentorMode,
  MENTOR_MODE_STORAGE_KEY,
  saveMentorMode,
} from '../../src/utils/mentorMode.ts';

describe('Mentor Mode persistence and Skill Lab reasoning builders', () => {
  it('handles Mentor Mode storage persistence gracefully', () => {
    expect(MENTOR_MODE_STORAGE_KEY).toBe('compass8_mentor_mode_v1');
    // Node environment without window defaults safely to false and does not throw
    expect(loadMentorMode()).toBe(false);
    expect(() => saveMentorMode(true)).not.toThrow();
  });

  it('computes accurate Core and Challenging Ratio-Shift math problems with 3-step explanations', () => {
    const core = buildRatioLabChallenge(3, 5, 'core');
    expect(core.expectedValue).toBe(125); // 8 * 25 = 200 total -> 5 * 25 = 125
    expect(core.hint.length).toBeGreaterThan(15);
    expect(core.reasoningSteps).toHaveLength(3);

    const challenge = buildRatioLabChallenge(3, 5, 'challenge');
    // partA = 3 -> extraParts = (3 % 3) + 2 = 2; unitMass = 15 + ((3+5)%3)*5 = 25; expected = 50
    expect(challenge.expectedValue).toBe(50);
    expect(challenge.reasoningSteps).toHaveLength(3);
    expect(challenge.reasoningSteps[0]).toContain('75 g');
  });

  it('computes 6th and 7th term sequence lookahead challenges across all 3 rule families', () => {
    const arithTerms = [3, 7, 11, 15, 19, 23, 27];
    expect(buildSequenceLabChallenge('arithmetic', 3, 4, arithTerms, 'core').expectedValue).toBe(23);
    expect(buildSequenceLabChallenge('arithmetic', 3, 4, arithTerms, 'challenge').expectedValue).toBe(27);

    // start=3, step=3, Δ2=+2 -> gaps 3,5,7,9,11,13 -> terms 3,6,11,18,27,38,51
    const secTerms = [3, 6, 11, 18, 27, 38, 51];
    const secChallenge = buildSequenceLabChallenge('second-diff', 3, 3, secTerms, 'challenge');
    expect(secChallenge.expectedValue).toBe(51);
    expect(secChallenge.reasoningSteps).toHaveLength(3);

    // base=3, offset=2 -> 3^2+2=11 ... 9^2+2=83
    const sqTerms = [11, 18, 27, 38, 51, 66, 83];
    const sqChallenge = buildSequenceLabChallenge('square-offset', 3, 2, sqTerms, 'challenge');
    expect(sqChallenge.expectedValue).toBe(83);
    expect(sqChallenge.reasoningSteps).toHaveLength(3);
  });

  it('computes SI unit pressure and inverse-proportion scaling challenges for Science Lab', () => {
    // 120 N on 100 cm^2 (0.01 m^2) -> 12,000 Pa = 12.0 kPa
    const core = buildScienceLabChallenge(120, 100, 'core');
    expect(core.expectedValue).toBe(12);
    expect(core.reasoningSteps).toHaveLength(3);

    // Doubling force & halving area quadruples pressure -> 48.0 kPa
    const challenge = buildScienceLabChallenge(120, 100, 'challenge');
    expect(challenge.expectedValue).toBe(48);
    expect(challenge.reasoningSteps[2]).toContain('48');
  });

  it('computes Greenwich offset and cross-hemisphere solar time gaps for Social Lab', () => {
    const core = buildSocialLabChallenge(-75, 'core');
    expect(core.expectedValue).toBe(300); // 75 * 4

    // Opposite hemispheres: 75°W to 82.5°E = 157.5° * 4 = 630 minutes
    const opp = buildSocialLabChallenge(-75, 'challenge');
    expect(opp.expectedValue).toBe(630);
    expect(opp.hint.toLowerCase()).toContain('opposite');

    // Same hemisphere: 135°E to 82.5°E = 52.5° * 4 = 210 minutes
    const same = buildSocialLabChallenge(135, 'challenge');
    expect(same.expectedValue).toBe(210);
    expect(same.hint.toLowerCase()).toContain('same');
  });

  it('computes Markup/Discount and Train Crossing builders accurately', () => {
    const profitCore = buildProfitLabChallenge(400, 50, 20, 'core');
    expect(profitCore.expectedValue).toBe(480); // MP=600 -> -20% = 480
    const profitCh = buildProfitLabChallenge(400, 50, 20, 'challenge');
    expect(profitCh.expectedValue).toBe(20); // +20% net

    const trainCore = buildTrainLabChallenge(72, 140, 220, 'core');
    expect(trainCore.expectedValue).toBe(7); // 140 / 20
    const trainCh = buildTrainLabChallenge(72, 140, 220, 'challenge');
    expect(trainCh.expectedValue).toBe(18); // (140 + 220) / 20
  });

  it('computes Compass Vector and Clock Angle builders accurately', () => {
    const vecCore = buildVectorLabChallenge(9, 4, 12, 0, 'core');
    expect(vecCore.expectedValue).toBe(5);
    const vecCh = buildVectorLabChallenge(9, 4, 12, 0, 'challenge');
    expect(vecCh.expectedValue).toBe(13); // 5-12-13 right triangle

    const clockCore = buildClockLabChallenge(4, 20, 'core');
    expect(clockCore.expectedValue).toBe(130); // 4*30 + 20*0.5
    const clockCh = buildClockLabChallenge(4, 20, 'challenge');
    expect(clockCh.expectedValue).toBe(10); // |130 - 120|
  });

  it('computes Mirror Optics and Sound Wave builders accurately', () => {
    const mirrorCore = buildMirrorLabChallenge(35, 60, 'core');
    expect(mirrorCore.expectedValue).toBe(70); // i + r
    const mirrorCh = buildMirrorLabChallenge(35, 60, 'challenge');
    expect(mirrorCh.expectedValue).toBe(5); // 360/60 - 1

    const soundCore = buildSoundLabChallenge(250, 3, 'core');
    expect(soundCore.expectedValue).toBe(2500);
    const soundCh = buildSoundLabChallenge(250, 3, 'challenge');
    expect(soundCh.expectedValue).toBe(9); // A^2
  });

  it('computes Map Scale and Population Density builders accurately', () => {
    const mapCore = buildMapScaleLabChallenge(50000, 8, 'core');
    expect(mapCore.expectedValue).toBe(4);
    const mapCh = buildMapScaleLabChallenge(50000, 8, 'challenge');
    expect(mapCh.expectedValue).toBe(8);

    const popCore = buildPopulationLabChallenge(480, 1200, 'core');
    expect(popCore.expectedValue).toBe(400);
    const popCh = buildPopulationLabChallenge(480, 1200, 'challenge');
    expect(popCh.expectedValue).toBe(480); // +20%
  });

  it('does not leak final expected answers inside prompts or wrong-answer feedback before solving', () => {
    const specs = [
      buildProfitLabChallenge(400, 50, 20, 'core'),
      buildProfitLabChallenge(400, 50, 20, 'challenge'),
      buildTrainLabChallenge(72, 140, 220, 'core'),
      buildTrainLabChallenge(72, 140, 220, 'challenge'),
      buildClockLabChallenge(4, 20, 'core'),
      buildClockLabChallenge(4, 20, 'challenge'),
      buildMapScaleLabChallenge(50000, 8, 'core'),
      buildMapScaleLabChallenge(50000, 8, 'challenge'),
    ];
    for (const spec of specs) {
      const ans = String(spec.expectedValue);
      expect(spec.prompt).not.toContain(`= ${ans}`);
      expect(spec.wrongFeedback).not.toContain(`= ${ans}`);
      expect(spec.wrongFeedback).not.toContain(`(${ans}`);
    }
  });
});
