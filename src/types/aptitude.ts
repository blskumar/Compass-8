export type DomainId = 'math' | 'mental' | 'science' | 'social';

export type GradeLevel = 6 | 7 | 8 | 9 | 10;

export type ClassTrackId = 'class6' | 'class7' | 'class8' | 'class9' | 'class10' | 'combined';

export type DifficultyLevel = 1 | 2 | 3;

export type AppView = 'overview' | 'diagnostic' | 'lab' | 'progress';

export type TestMode = 'diagnostic' | 'domain' | 'sprint';

export type SkillAxis =
  | 'quantitative'
  | 'geometryAlgebra'
  | 'logicalPatterns'
  | 'mentalSpeed'
  | 'scientificInquiry'
  | 'socialData';

export type DiagramSpec =
  | {
      type: 'bar-chart';
      title: string;
      unit: string;
      bars: { label: string; value: number; highlight?: boolean }[];
    }
  | {
      type: 'series-arcs';
      terms: (number | string)[];
    }
  | {
      type: 'force-block';
      forceN: number;
      areaCm2: number;
      surfaceLabel: string;
    }
  | {
      type: 'mirror-angle';
      angleDeg: number;
      incidentDeg?: number;
      mode: 'single-mirror' | 'two-mirrors';
    }
  | {
      type: 'geometry-trapezium';
      sideA: number;
      sideB: number;
      height: number;
      unit: string;
    }
  | {
      type: 'geometry-triangle';
      base: number;
      height: number;
      hypotenuseLabel: string;
      unit: string;
    }
  | {
      type: 'direction-grid';
      steps: { dir: 'N' | 'E' | 'S' | 'W'; dist: number }[];
    }
  | {
      type: 'timeline';
      events: { year: string; label: string; highlight?: boolean }[];
    };

export interface AptitudeQuestion {
  id: string;
  domain: DomainId;
  topic: string;
  axis: SkillAxis;
  difficulty: DifficultyLevel;
  grade?: GradeLevel;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  hint: string;
  shortcutTrick: string;
  explanationSteps: string[];
  targetSeconds: number;
  diagram?: DiagramSpec;
}

export interface AnswerAttempt {
  questionId: string;
  domain: DomainId;
  topic: string;
  axis: SkillAxis;
  difficulty: DifficultyLevel;
  grade?: GradeLevel;
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  timeSeconds: number;
  targetSeconds: number;
  usedHint: boolean;
  question: AptitudeQuestion;
}

export interface SessionRecord {
  id: string;
  timestamp: number;
  mode: TestMode;
  classTrack?: ClassTrackId;
  focusDomain?: DomainId;
  totalQuestions: number;
  correctCount: number;
  accuracy: number;
  avgSeconds: number;
  domainBreakdown: Partial<Record<DomainId, { correct: number; total: number; avgSeconds: number }>>;
}

export interface TopicStat {
  topic: string;
  domain: DomainId;
  axis: SkillAxis;
  grade?: GradeLevel;
  attempts: number;
  correct: number;
  totalSeconds: number;
  targetSecondsTotal: number;
  lastPracticed: number;
}

export interface StudentProgress {
  totalSolved: number;
  totalCorrect: number;
  bestSprintScore: number;
  streakDays: number;
  lastActiveDate: string;
  topicStats: Record<string, TopicStat>;
  sessions: SessionRecord[];
}

export interface DomainMeta {
  id: DomainId;
  name: string;
  shortName: string;
  tagline: string;
  syllabusFocus: string[];
  labTitle: string;
}

export const DOMAIN_META: Record<DomainId, DomainMeta> = {
  math: {
    id: 'math',
    name: 'Quantitative Mathematics',
    shortName: 'Mathematics',
    tagline: 'Ratios, percentages, equations, mensuration, polynomials, and trigonometric fluency.',
    syllabusFocus: ['Ratio & Proportion', 'Percentages & Interest', 'Linear Equations', 'Mensuration & Geometry'],
    labTitle: 'Ratio & Percentage Mixer',
  },
  mental: {
    id: 'mental',
    name: 'Mental Ability & Logic',
    shortName: 'Mental Ability',
    tagline: 'Pattern sequences, spatial direction sense, coding rules, and calculation speed.',
    syllabusFocus: ['Number Series', 'Direction Sense', 'Coding & Decoding', 'Syllogisms & Relations'],
    labTitle: 'Sequence Pattern Decoder',
  },
  science: {
    id: 'science',
    name: 'Scientific Reasoning',
    shortName: 'Science',
    tagline: 'Mechanics, heat, optics, electricity, chemical reactions, and cellular biology logic.',
    syllabusFocus: ['Force & Pressure', 'Light & Reflection', 'Sound & Frequency', 'Cells & Microorganisms'],
    labTitle: 'Force & Pressure Sandbox',
  },
  social: {
    id: 'social',
    name: 'Social & Data Analysis',
    shortName: 'Social Studies',
    tagline: 'Geography coordinates, map scale ratios, historical cause-effect, and civics reasoning.',
    syllabusFocus: ['Longitude & Time Zones', 'Map Scale & Resources', 'Constitutional Civics', 'Historical Timelines'],
    labTitle: 'Longitude & Time Atlas',
  },
};

export const DIFFICULTY_LABELS: Record<DifficultyLevel, string> = {
  1: 'Foundation',
  2: 'Core Syllabus',
  3: 'Olympiad',
};
