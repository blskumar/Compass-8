import { DomainId } from '../types/aptitude';
import type { LabChallengeTier } from './mentorMode';

export interface ActiveLabMeta {
  domain: DomainId;
  moduleId: string;
  moduleLabel: string;
}

export interface ActiveLabChallenge {
  contextKey: string;
  title: string;
  prompt: string;
  unitLabel: string;
  tier: LabChallengeTier;
  attemptStatus: 'idle' | 'correct' | 'wrong';
  studentGuess: string;
  hint: string;
  reasoningSteps: string[];
}

export interface ActiveLabQuestionContext extends ActiveLabChallenge {
  domain: DomainId;
  moduleId: string;
  moduleLabel: string;
}

export interface StudyPartnerChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface StudyPartnerRequestPayload {
  message: string;
  history?: StudyPartnerChatTurn[];
  mentorMode: boolean;
  questionContext?: ActiveLabQuestionContext | null;
}

export interface StudyPartnerResponsePayload {
  reply: string;
  model: string;
}

export interface QuickStudyPrompt {
  id: string;
  label: string;
  message: string;
}

export function mergeLabContext(
  meta: ActiveLabMeta | null,
  challenge: ActiveLabChallenge | null
): ActiveLabQuestionContext | null {
  if (!challenge) return null;
  return {
    domain: meta?.domain ?? 'math',
    moduleId: meta?.moduleId ?? 'skill-lab',
    moduleLabel: meta?.moduleLabel ?? 'Skill Lab',
    ...challenge,
  };
}

export function buildQuickStudyPrompts(
  context: ActiveLabQuestionContext | null,
  mentorMode: boolean,
  classLabel: string = 'NCERT'
): QuickStudyPrompt[] {
  const prompts: QuickStudyPrompt[] = [];

  if (context?.attemptStatus === 'wrong' && context.studentGuess.trim()) {
    prompts.push({
      id: 'check-attempt',
      label: 'Why was my guess off?',
      message: `I tried ${context.studentGuess.trim()}${context.unitLabel ? ` ${context.unitLabel}` : ''}, which wasn't right. Can you spot what step or unit conversion I likely missed without giving away the answer?`,
    });
  }

  prompts.push({
    id: 'clarify-step',
    label: mentorMode ? 'Guide step 1' : 'Clarify how to start',
    message: mentorMode
      ? 'I am stuck on this question. Guide me through just the first step without revealing the final number.'
      : 'Can you clarify what this question is asking and how I should start?',
  });

  prompts.push({
    id: 'alt-example',
    label: 'Alternative example',
    message:
      'Can you show me a similar alternative example using different numbers so I can follow the pattern?',
  });

  prompts.push({
    id: 'formula-rule',
    label: 'Key formula / trap',
    message: `What is the main formula or common ${classLabel} trap to watch out for here?`,
  });

  return prompts.slice(0, 3);
}
