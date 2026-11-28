import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import type {
  ActiveLabQuestionContext,
  StudyPartnerRequestPayload,
  StudyPartnerResponsePayload,
} from '../utils/studyPartner.ts';

export const STUDY_PARTNER_MODEL = 'gemini-4-hydrogen';

export class StudyPartnerHttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'StudyPartnerHttpError';
  }
}

export type StudyPartnerResponder = (
  payload: StudyPartnerRequestPayload
) => Promise<StudyPartnerResponsePayload>;

function createGeminiClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export function buildStudyPartnerSystemInstruction(
  mentorMode: boolean,
  questionContext?: ActiveLabQuestionContext | null
): string {
  const parts: string[] = [
    'You are the ScholarQuest Study Partner, a supportive tutor supporting Classes 7, 8, 9, and 10 inside an interactive quantitative and aptitude Skill Lab.',
    'Keep explanations clear, accurate, and concise (around 3 to 5 short sentences, or a clean 3-step example) suitable for middle and high school students (Grades 7–10).',
    'Use plain text with clear line breaks rather than heavy markdown tables or raw HTML.',
  ];

  if (mentorMode) {
    parts.push(
      'Mentor Mode is ON: Use structured step-by-step scaffolding. Break the reasoning into numbered mini-steps, highlight unit conversions or proportional relationships, and invite the student to compute the final number themselves.'
    );
  } else {
    parts.push(
      'Mentor Mode is OFF: Give a crisp, encouraging hint or an alternative parallel example with different numbers so the student discovers the method independently.'
    );
  }

  if (questionContext) {
    const solved = questionContext.attemptStatus === 'correct';
    parts.push(
      solved
        ? 'The student has ALREADY solved the active question correctly. You may confirm why the method works or extend it with a follow-up insight.'
        : 'CRITICAL RULE: The student has NOT solved the active question yet. NEVER reveal the final numeric answer or finish the final arithmetic for the active question. Instead, clarify the concept, diagnose likely setup or unit mistakes, or walk through an alternative example with DIFFERENT numbers.'
    );

    const contextBlock = [
      `Active Skill Lab Module: ${questionContext.moduleLabel} (${questionContext.domain.toUpperCase()}, ${questionContext.tier} tier)`,
      `Challenge Title: ${questionContext.title}`,
      `Question Prompt: ${questionContext.prompt}`,
      questionContext.unitLabel ? `Expected Unit: ${questionContext.unitLabel}` : null,
      `Attempt Status: ${questionContext.attemptStatus}`,
      questionContext.studentGuess.trim()
        ? `Student's Current Input: ${questionContext.studentGuess.trim()}`
        : null,
      `Internal Mentor Hint: ${questionContext.hint}`,
      questionContext.reasoningSteps.length > 0
        ? `Reference Method Steps (do not quote the final computed result if unsolved):\n- ${questionContext.reasoningSteps.join('\n- ')}`
        : null,
    ]
      .filter(Boolean)
      .join('\n');

    parts.push(`Current Skill Lab Context:\n${contextBlock}`);
  } else {
    parts.push(
      'No specific lab challenge is attached right now; answer the student’s Classes 7–10 NCERT & Olympiad math, mental ability, science, or social studies question with clear intuition and a quick example.'
    );
  }

  return parts.join('\n\n');
}

export function buildStudyPartnerContents(payload: StudyPartnerRequestPayload): string {
  const history = (payload.history ?? []).slice(-8);
  if (history.length === 0) {
    return payload.message;
  }

  const transcript = history
    .map((turn) => `${turn.role === 'user' ? 'Student' : 'Study Partner'}: ${turn.text}`)
    .join('\n');

  return `Previous conversation in this Skill Lab:\n${transcript}\n\nStudent's new question:\n${payload.message}`;
}

export async function generateStudyPartnerReply(
  payload: StudyPartnerRequestPayload
): Promise<StudyPartnerResponsePayload> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new StudyPartnerHttpError(
      503,
      'Study Partner AI needs a Gemini API key. Please check GEMINI_API_KEY in the Settings > Secrets panel.'
    );
  }

  const ai = createGeminiClient(apiKey);
  const systemInstruction = buildStudyPartnerSystemInstruction(
    payload.mentorMode,
    payload.questionContext
  );
  const contents = buildStudyPartnerContents(payload);

  try {
    const response = await ai.models.generateContent({
      model: STUDY_PARTNER_MODEL,
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      throw new StudyPartnerHttpError(
        502,
        'Study Partner did not receive a reply. Please try asking again.'
      );
    }

    return {
      reply,
      model: STUDY_PARTNER_MODEL,
    };
  } catch (error) {
    if (error instanceof StudyPartnerHttpError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const upper = message.toUpperCase();

    if (upper.includes('PERMISSION_DENIED') || upper.includes('API_KEY_INVALID') || upper.includes('403')) {
      throw new StudyPartnerHttpError(
        403,
        'The Gemini API key was rejected. Please verify GEMINI_API_KEY in the Settings > Secrets panel.'
      );
    }
    if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429')) {
      throw new StudyPartnerHttpError(
        429,
        'Study Partner is temporarily rate-limited. Please wait a few seconds and try again.'
      );
    }
    if (upper.includes('NOT_FOUND') || upper.includes('404')) {
      throw new StudyPartnerHttpError(
        502,
        'The configured AI model is unavailable right now. Please try again shortly.'
      );
    }

    throw new StudyPartnerHttpError(
      502,
      'Study Partner could not reach the AI service right now. Please try again.'
    );
  }
}
