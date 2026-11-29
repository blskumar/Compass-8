import { ClassTrackId, DomainId, GradeLevel, StudentProgress } from '../types/aptitude';

export interface ClassTrackMeta {
  id: ClassTrackId;
  grade: GradeLevel | null;
  label: string;
  shortLabel: string;
  badgeText: string;
  heroTitle: string;
  heroSubtitle: string;
  targetOutcome: string;
  domainSyllabus: Record<DomainId, string[]>;
}

export const GRADE_LEVELS: GradeLevel[] = [6, 7, 8, 9, 10];

export const CLASS_TRACKS: Record<ClassTrackId, ClassTrackMeta> = {
  class6: {
    id: 'class6',
    grade: 6,
    label: 'Class 6',
    shortLabel: 'Class 6',
    badgeText: 'Class 6 NCERT Launchpad',
    heroTitle: 'Build joyful Class 6 foundations in numbers, curiosity science, and maps.',
    heroSubtitle:
      'Practice NCERT Ganita Prakash patterns, primes, fractions, perimeter, Curiosity science magnets, circuits, living habitats, Exploring Society latitudes, and mental ability.',
    targetOutcome: 'Confident middle-school arithmetic, scientific observation, and logical habits.',
    domainSyllabus: {
      math: [
        'Whole Numbers, Primes & HCF-LCM',
        'Fractions & Number Play',
        'Lines, Angles & Symmetry',
        'Perimeter & Area',
        'Data Handling & Integers',
      ],
      mental: [
        'Number & Skip-Count Patterns',
        'Mirror Images & Symmetry',
        'Alphabet Order & Simple Coding',
        'Visual Shapes & Counting',
      ],
      science: [
        'Food, Diversity & Living Habitats',
        'Materials, Water States & Separation',
        'Length, Motion & Temperature',
        'Magnets & Simple Electric Circuits',
        'Air, Water & Nature Treasures',
      ],
      social: [
        'Locating Places, Oceans & Landforms',
        'Timeline, Bharat & Harappan Civilisation',
        'Unity in Diversity & Community',
        'Grassroots Democracy & Work Value',
      ],
    },
  },
  class7: {
    id: 'class7',
    grade: 7,
    label: 'Class 7',
    shortLabel: 'Class 7',
    badgeText: 'Class 7 Foundation',
    heroTitle: 'Build rock-solid Class 7 number sense, symmetry, and scientific curiosity.',
    heroSubtitle:
      'Master integers, fractions, simple linear equations, triangles, heat transfer, acids & bases, and civic governance before stepping into middle-school algebra.',
    targetOutcome: 'Strong arithmetic & proportional intuition ready for Class 8 transitions.',
    domainSyllabus: {
      math: [
        'Integers & Rational Fractions',
        'Simple Equations',
        'Triangles & Angle Properties',
        'Comparing Quantities & %',
        'Perimeter & Area Basics',
      ],
      mental: [
        'Arithmetic Pattern Series',
        'Alphabet & Number Coding',
        'Cardinal Direction Sense',
        'Mirror Symmetry & Counting',
      ],
      science: [
        'Heat & Temperature Scales',
        'Acids, Bases & Indicators',
        'Physical & Chemical Changes',
        'Electric Circuits & Heating',
        'Respiration & Plant Transport',
      ],
      social: [
        'Earth Interior & Atmosphere',
        'Water Cycle & Ocean Currents',
        'State Government & Equality',
        'Medieval Kingdoms & Heritage',
      ],
    },
  },
  class8: {
    id: 'class8',
    grade: 8,
    label: 'Class 8',
    shortLabel: 'Class 8',
    badgeText: 'Class 8 Core Studio',
    heroTitle: 'Sharpen the quantitative habits behind every Class 8 subject.',
    heroSubtitle:
      'Diagnose reasoning across ratios, linear equations, mensuration, force & pressure, optics, sound waves, and longitude time calculations.',
    targetOutcome: 'Fluent algebraic balancing, proportional reasoning, and multi-step deduction.',
    domainSyllabus: {
      math: [
        'Ratio & Proportion',
        'Percentages & Profit-Loss',
        'Linear Equations',
        'Mensuration & Geometry',
        'Speed, Distance & Time',
        'Data Interpretation',
      ],
      mental: [
        'Number Series',
        'Direction Sense',
        'Coding & Decoding',
        'Syllogisms & Deduction',
        'Clocks & Spatial Reasoning',
      ],
      science: [
        'Force & Pressure',
        'Light & Reflection',
        'Sound & Frequency',
        'Chemical Effects of Current',
        'Cells & Microorganisms',
        'Friction & Motion',
      ],
      social: [
        'Longitude & Time Zones',
        'Map Scale & Resources',
        'Resource & Demographic Data',
        'Constitutional Civics',
        'Historical Timelines & Cause-Effect',
      ],
    },
  },
  class9: {
    id: 'class9',
    grade: 9,
    label: 'Class 9',
    shortLabel: 'Class 9',
    badgeText: 'Class 9 High School',
    heroTitle: 'Bridge into Class 9 polynomials, laws of motion, and deductive geometry.',
    heroSubtitle:
      'Practice algebraic identities, Heron’s formula, coordinate planes, Newton’s motion laws, gravitation, mole calculations, and constitutional democracy.',
    targetOutcome: 'Analytical proof discipline and physics/algebra speed for high school exams.',
    domainSyllabus: {
      math: [
        'Number Systems & Surds',
        'Polynomials & Factorisation',
        'Coordinate Geometry',
        "Heron's Formula & Triangles",
        'Surface Areas & Volumes',
      ],
      mental: [
        'Second-Order & Square Series',
        'Logical Venn & Syllogisms',
        'Blood Relations & Coded Logic',
        'Cube Nets & Spatial Folding',
      ],
      science: [
        'Laws of Motion & Inertia',
        'Gravitation & Buoyancy',
        'Work, Energy & Power',
        'Atoms, Molecules & Mole Concept',
        'Cell Organelles & Tissues',
      ],
      social: [
        'India Size, Drainage & Monsoon',
        'Constitutional Design & Elections',
        'French Revolution & Modern History',
        'People as Resource & Poverty',
      ],
    },
  },
  class10: {
    id: 'class10',
    grade: 10,
    label: 'Class 10',
    shortLabel: 'Class 10',
    badgeText: 'Class 10 Board & Olympiad',
    heroTitle: 'Master Class 10 quadratics, trigonometry, circuits, and board-level reasoning.',
    heroSubtitle:
      'Conquer quadratic roots, arithmetic progressions, trigonometric heights, Ohm’s Law circuits, lens refraction, chemical equations, and economic indicators.',
    targetOutcome: 'High-accuracy exam execution under time pressure across every Class 10 pillar.',
    domainSyllabus: {
      math: [
        'Quadratic Equations',
        'Arithmetic Progressions',
        'Trigonometry & Heights',
        'Coordinate Distance & Circles',
        'Probability & Statistics',
      ],
      mental: [
        'Compound Sequences & Matrices',
        'Conditional Statement Deduction',
        'Multi-Variable Analytical Caselets',
        'Spatial Projection & Bearings',
      ],
      science: [
        'Refraction, Lenses & Eye',
        "Electricity & Ohm's Law",
        'Chemical Reactions & pH',
        'Metals, Carbon & Reactivity',
        'Life Processes & Heredity',
      ],
      social: [
        'Nationalism in India & Europe',
        'Federalism & Power Sharing',
        'Resources, Minerals & Agriculture',
        'Economy Sectors & Globalisation',
      ],
    },
  },
  combined: {
    id: 'combined',
    grade: null,
    label: 'Combined Prep (6–10)',
    shortLabel: 'Combined 6–10',
    badgeText: 'Combined Interactive Studio · Classes 6–10',
    heroTitle: 'Connect Classes 6, 7, 8, 9, and 10 into one continuous mastery ladder.',
    heroSubtitle:
      'Bridge NCERT foundations from Class 6 and 7 through Class 8 quantitative reasoning into Class 9 derivations and Class 10 board/Olympiad mastery across Math, Science, Social, and Mental Ability.',
    targetOutcome: 'Seamless vertical fluency from Class 6 NCERT launchpad to Class 10 board mastery.',
    domainSyllabus: {
      math: [
        'Patterns & Fractions → Simple → Linear → Polynomial → Quadratic',
        'Lines & Area → Triangles → Mensuration → Heron → Trigonometry',
        'Data Handling → Statistics & Probability',
        'Coordinate Geometry & Progressions',
      ],
      mental: [
        'Arithmetic → Second-Order → Compound Series',
        'Direction Grids → Bearings & Spatial Nets',
        'Coding Rules → Conditional Caselets',
        'Syllogisms & Venn Logic',
      ],
      science: [
        'Heat & Circuits → Force & Pressure → Motion & Ohm’s Law',
        'Reflection → Plane Mirrors → Spherical Lenses',
        'Acids & Changes → Electrolysis → Moles & Chemical Equations',
        'Respiration → Cells → Tissues → Heredity',
      ],
      social: [
        'Atmosphere → Longitude Time → Monsoon → Resource Maps',
        'State Equality → Fundamental Rights → Democracy → Federalism',
        'Medieval Trade → Colonial Timelines → Revolutions → Economy',
      ],
    },
  },
};

export const CLASS_TRACK_ORDER: ClassTrackId[] = [
  'class6',
  'class7',
  'class8',
  'class9',
  'class10',
  'combined',
];

export interface CombinedPathwayStage {
  grade: GradeLevel;
  topic: string;
  coreIdea: string;
  conceptId: string;
}

export interface CombinedPathway {
  id: string;
  title: string;
  domain: DomainId;
  outcomeSummary: string;
  bridgeInsight: string;
  stages: CombinedPathwayStage[];
}

export const COMBINED_PATHWAYS: CombinedPathway[] = [
  {
    id: 'pathway-algebra',
    title: 'Equations & Algebraic Fluency',
    domain: 'math',
    outcomeSummary: 'Turns number patterns and balancing into instant quadratic & progression solving.',
    bridgeInsight:
      'Students who master Class 6 number patterns & integers and Class 7–8 linear balancing solve Class 9 factorisation and Class 10 quadratics twice as cleanly.',
    stages: [
      {
        grade: 6,
        topic: 'Whole Numbers, Primes & HCF-LCM',
        coreIdea: 'Factor trees, number patterns, and zero-crossing integers.',
        conceptId: 'c6-math-whole-numbers',
      },
      {
        grade: 7,
        topic: 'Simple Equations',
        coreIdea: 'Isolate one unknown using inverse operations.',
        conceptId: 'c7-math-simple-equations',
      },
      {
        grade: 8,
        topic: 'Linear Equations',
        coreIdea: 'Clear fractions and gather variables across both sides.',
        conceptId: 'math-linear-equations',
      },
      {
        grade: 9,
        topic: 'Polynomials & Factorisation',
        coreIdea: 'Use identities (a±b)², a²−b², and factor theorems.',
        conceptId: 'c9-math-polynomials',
      },
      {
        grade: 10,
        topic: 'Quadratic Equations',
        coreIdea: 'Predict root nature with discriminant Δ = b² − 4ac.',
        conceptId: 'c10-math-quadratics',
      },
    ],
  },
  {
    id: 'pathway-geometry',
    title: 'Shapes, Mensuration & Trigonometry',
    domain: 'math',
    outcomeSummary: 'Connects angle sum properties to right-triangle trigonometry and 3D volumes.',
    bridgeInsight:
      'Recognizing Class 7–8 Pythagorean triples and scale factors unlocks Heron’s formula (Class 9) and tan/sin ratios (Class 10) without memorization.',
    stages: [
      {
        grade: 6,
        topic: 'Perimeter & Area',
        coreIdea: 'Boundary length vs. interior square-unit area for rectangles & polygons.',
        conceptId: 'c6-math-mensuration',
      },
      {
        grade: 7,
        topic: 'Triangles & Angle Properties',
        coreIdea: 'Interior sum 180° and exterior angle equality.',
        conceptId: 'c7-math-triangles',
      },
      {
        grade: 8,
        topic: 'Mensuration & Geometry',
        coreIdea: 'Area of trapeziums, cylinders, and scale factor k²/k³.',
        conceptId: 'math-mensuration',
      },
      {
        grade: 9,
        topic: "Heron's Formula & Triangles",
        coreIdea: 'Compute any triangle area from semi-perimeter s alone.',
        conceptId: 'c9-math-heron',
      },
      {
        grade: 10,
        topic: 'Trigonometry & Heights',
        coreIdea: 'Measure tall heights via sin, cos, tan angle ratios.',
        conceptId: 'c10-math-trigonometry',
      },
    ],
  },
  {
    id: 'pathway-physics',
    title: 'Optics, Forces & Electrical Circuits',
    domain: 'science',
    outcomeSummary: 'Builds quantitative physics reasoning from reflection rays to Ohm’s Law.',
    bridgeInsight:
      'Understanding Class 7–8 ray symmetry and circuit loops makes Class 9 acceleration graphs and Class 10 resistance networks intuitive.',
    stages: [
      {
        grade: 6,
        topic: 'Magnets & Simple Electric Circuits',
        coreIdea: 'Magnetic poles, conductors vs. insulators, and complete bulb loops.',
        conceptId: 'c6-sci-circuits-magnets',
      },
      {
        grade: 7,
        topic: 'Electric Circuits & Heating',
        coreIdea: 'Closed loops, switches, fuses, and Joule heating.',
        conceptId: 'c7-sci-circuits',
      },
      {
        grade: 8,
        topic: 'Force & Pressure',
        coreIdea: 'P = F / A and balanced vs. unbalanced net forces.',
        conceptId: 'science-force-pressure',
      },
      {
        grade: 9,
        topic: 'Laws of Motion & Inertia',
        coreIdea: 'F = ma, momentum conservation, and g = 9.8 m/s².',
        conceptId: 'c9-sci-motion',
      },
      {
        grade: 10,
        topic: "Electricity & Ohm's Law",
        coreIdea: 'V = IR, series vs. parallel resistance, and power VI.',
        conceptId: 'c10-sci-electricity',
      },
    ],
  },
  {
    id: 'pathway-reasoning',
    title: 'Proportional Data, Civics & Earth Systems',
    domain: 'social',
    outcomeSummary: 'Synthesizes map scale ratios, constitutional checks, and economic analysis.',
    bridgeInsight:
      'Unit-rate proportional thinking from Class 7–8 maps carries straight into Class 9 monsoon gradients and Class 10 GDP/sector comparisons.',
    stages: [
      {
        grade: 6,
        topic: 'Locating Places, Oceans & Landforms',
        coreIdea: 'Grid coordinates using parallels of latitude and meridians of longitude.',
        conceptId: 'c6-soc-earth-globe',
      },
      {
        grade: 7,
        topic: 'Earth Interior & Atmosphere',
        coreIdea: 'Atmospheric layers, pressure belts, and state governance.',
        conceptId: 'c7-soc-atmosphere',
      },
      {
        grade: 8,
        topic: 'Longitude & Time Zones',
        coreIdea: '15° longitude = 1 hour; 1° = 4 minutes east/west shift.',
        conceptId: 'social-longitude-time',
      },
      {
        grade: 9,
        topic: 'Constitutional Design & Elections',
        coreIdea: 'Democratic representation, drainage basins, and human capital.',
        conceptId: 'c9-soc-democracy',
      },
      {
        grade: 10,
        topic: 'Economy Sectors & Globalisation',
        coreIdea: 'Primary/Secondary/Tertiary GDP share & federal power sharing.',
        conceptId: 'c10-soc-economy',
      },
    ],
  },
];

export interface TopicCatalogEntry {
  domain: DomainId;
  topic: string;
  grade: GradeLevel;
}

export const FULL_SYLLABUS_TOPICS: TopicCatalogEntry[] = [
  // Class 6 (NCERT Ganita Prakash, Curiosity, Exploring Society + Mental Ability)
  { grade: 6, domain: 'math', topic: 'Whole Numbers, Primes & HCF-LCM' },
  { grade: 6, domain: 'math', topic: 'Fractions & Number Play' },
  { grade: 6, domain: 'math', topic: 'Lines, Angles & Symmetry' },
  { grade: 6, domain: 'math', topic: 'Perimeter & Area' },
  { grade: 6, domain: 'math', topic: 'Data Handling & Integers' },
  { grade: 6, domain: 'mental', topic: 'Number & Skip-Count Patterns' },
  { grade: 6, domain: 'mental', topic: 'Mirror Images & Symmetry' },
  { grade: 6, domain: 'mental', topic: 'Alphabet Order & Simple Coding' },
  { grade: 6, domain: 'mental', topic: 'Visual Shapes & Counting' },
  { grade: 6, domain: 'science', topic: 'Food, Diversity & Living Habitats' },
  { grade: 6, domain: 'science', topic: 'Materials, Water States & Separation' },
  { grade: 6, domain: 'science', topic: 'Length, Motion & Temperature' },
  { grade: 6, domain: 'science', topic: 'Magnets & Simple Electric Circuits' },
  { grade: 6, domain: 'science', topic: 'Air, Water & Nature Treasures' },
  { grade: 6, domain: 'social', topic: 'Locating Places, Oceans & Landforms' },
  { grade: 6, domain: 'social', topic: 'Timeline, Bharat & Harappan Civilisation' },
  { grade: 6, domain: 'social', topic: 'Unity in Diversity & Community' },
  { grade: 6, domain: 'social', topic: 'Grassroots Democracy & Work Value' },

  // Class 7
  { grade: 7, domain: 'math', topic: 'Integers & Rational Fractions' },
  { grade: 7, domain: 'math', topic: 'Simple Equations' },
  { grade: 7, domain: 'math', topic: 'Triangles & Angle Properties' },
  { grade: 7, domain: 'math', topic: 'Comparing Quantities & %' },
  { grade: 7, domain: 'math', topic: 'Perimeter & Area Basics' },
  { grade: 7, domain: 'mental', topic: 'Arithmetic Pattern Series' },
  { grade: 7, domain: 'mental', topic: 'Alphabet & Number Coding' },
  { grade: 7, domain: 'mental', topic: 'Cardinal Direction Sense' },
  { grade: 7, domain: 'mental', topic: 'Mirror Symmetry & Counting' },
  { grade: 7, domain: 'science', topic: 'Heat & Temperature Scales' },
  { grade: 7, domain: 'science', topic: 'Acids, Bases & Indicators' },
  { grade: 7, domain: 'science', topic: 'Physical & Chemical Changes' },
  { grade: 7, domain: 'science', topic: 'Electric Circuits & Heating' },
  { grade: 7, domain: 'science', topic: 'Respiration & Plant Transport' },
  { grade: 7, domain: 'social', topic: 'Earth Interior & Atmosphere' },
  { grade: 7, domain: 'social', topic: 'Water Cycle & Ocean Currents' },
  { grade: 7, domain: 'social', topic: 'State Government & Equality' },
  { grade: 7, domain: 'social', topic: 'Medieval Kingdoms & Heritage' },

  // Class 8 (preserved exact topic strings)
  { grade: 8, domain: 'math', topic: 'Ratio & Proportion' },
  { grade: 8, domain: 'math', topic: 'Percentages & Profit-Loss' },
  { grade: 8, domain: 'math', topic: 'Linear Equations' },
  { grade: 8, domain: 'math', topic: 'Mensuration & Geometry' },
  { grade: 8, domain: 'math', topic: 'Speed, Distance & Time' },
  { grade: 8, domain: 'math', topic: 'Data Interpretation' },
  { grade: 8, domain: 'mental', topic: 'Number Series' },
  { grade: 8, domain: 'mental', topic: 'Direction Sense' },
  { grade: 8, domain: 'mental', topic: 'Coding & Decoding' },
  { grade: 8, domain: 'mental', topic: 'Syllogisms & Deduction' },
  { grade: 8, domain: 'mental', topic: 'Clocks & Spatial Reasoning' },
  { grade: 8, domain: 'science', topic: 'Force & Pressure' },
  { grade: 8, domain: 'science', topic: 'Light & Reflection' },
  { grade: 8, domain: 'science', topic: 'Sound & Frequency' },
  { grade: 8, domain: 'science', topic: 'Chemical Effects of Current' },
  { grade: 8, domain: 'science', topic: 'Cells & Microorganisms' },
  { grade: 8, domain: 'science', topic: 'Friction & Motion' },
  { grade: 8, domain: 'social', topic: 'Longitude & Time Zones' },
  { grade: 8, domain: 'social', topic: 'Map Scale & Resources' },
  { grade: 8, domain: 'social', topic: 'Resource & Demographic Data' },
  { grade: 8, domain: 'social', topic: 'Constitutional Civics' },
  { grade: 8, domain: 'social', topic: 'Historical Timelines & Cause-Effect' },

  // Class 9
  { grade: 9, domain: 'math', topic: 'Number Systems & Surds' },
  { grade: 9, domain: 'math', topic: 'Polynomials & Factorisation' },
  { grade: 9, domain: 'math', topic: 'Coordinate Geometry' },
  { grade: 9, domain: 'math', topic: "Heron's Formula & Triangles" },
  { grade: 9, domain: 'math', topic: 'Surface Areas & Volumes' },
  { grade: 9, domain: 'mental', topic: 'Second-Order & Square Series' },
  { grade: 9, domain: 'mental', topic: 'Logical Venn & Syllogisms' },
  { grade: 9, domain: 'mental', topic: 'Blood Relations & Coded Logic' },
  { grade: 9, domain: 'mental', topic: 'Cube Nets & Spatial Folding' },
  { grade: 9, domain: 'science', topic: 'Laws of Motion & Inertia' },
  { grade: 9, domain: 'science', topic: 'Gravitation & Buoyancy' },
  { grade: 9, domain: 'science', topic: 'Work, Energy & Power' },
  { grade: 9, domain: 'science', topic: 'Atoms, Molecules & Mole Concept' },
  { grade: 9, domain: 'science', topic: 'Cell Organelles & Tissues' },
  { grade: 9, domain: 'social', topic: 'India Size, Drainage & Monsoon' },
  { grade: 9, domain: 'social', topic: 'Constitutional Design & Elections' },
  { grade: 9, domain: 'social', topic: 'French Revolution & Modern History' },
  { grade: 9, domain: 'social', topic: 'People as Resource & Poverty' },

  // Class 10
  { grade: 10, domain: 'math', topic: 'Quadratic Equations' },
  { grade: 10, domain: 'math', topic: 'Arithmetic Progressions' },
  { grade: 10, domain: 'math', topic: 'Trigonometry & Heights' },
  { grade: 10, domain: 'math', topic: 'Coordinate Distance & Circles' },
  { grade: 10, domain: 'math', topic: 'Probability & Statistics' },
  { grade: 10, domain: 'mental', topic: 'Compound Sequences & Matrices' },
  { grade: 10, domain: 'mental', topic: 'Conditional Statement Deduction' },
  { grade: 10, domain: 'mental', topic: 'Multi-Variable Analytical Caselets' },
  { grade: 10, domain: 'mental', topic: 'Spatial Projection & Bearings' },
  { grade: 10, domain: 'science', topic: 'Refraction, Lenses & Eye' },
  { grade: 10, domain: 'science', topic: "Electricity & Ohm's Law" },
  { grade: 10, domain: 'science', topic: 'Chemical Reactions & pH' },
  { grade: 10, domain: 'science', topic: 'Metals, Carbon & Reactivity' },
  { grade: 10, domain: 'science', topic: 'Life Processes & Heredity' },
  { grade: 10, domain: 'social', topic: 'Nationalism in India & Europe' },
  { grade: 10, domain: 'social', topic: 'Federalism & Power Sharing' },
  { grade: 10, domain: 'social', topic: 'Resources, Minerals & Agriculture' },
  { grade: 10, domain: 'social', topic: 'Economy Sectors & Globalisation' },
];

const TOPIC_GRADE_LOOKUP = new Map<string, GradeLevel>(
  FULL_SYLLABUS_TOPICS.map((entry) => [`${entry.domain}::${entry.topic}`, entry.grade])
);

export function inferTopicGrade(domain: DomainId, topic: string, explicitGrade?: GradeLevel): GradeLevel {
  if (explicitGrade) return explicitGrade;
  return TOPIC_GRADE_LOOKUP.get(`${domain}::${topic}`) ?? 8;
}

export interface GradeReadinessSummary {
  grade: GradeLevel;
  label: string;
  topicsTotal: number;
  topicsPracticed: number;
  attempts: number;
  correct: number;
  accuracy: number | null;
}

export function getGradeReadinessSummaries(progress: StudentProgress): GradeReadinessSummary[] {
  return GRADE_LEVELS.map((grade) => {
    const syllabusEntries = FULL_SYLLABUS_TOPICS.filter((t) => t.grade === grade);
    let attempts = 0;
    let correct = 0;
    let topicsPracticed = 0;

    for (const entry of syllabusEntries) {
      const stat = progress.topicStats[`${entry.domain}::${entry.topic}`];
      if (stat && stat.attempts > 0) {
        topicsPracticed += 1;
        attempts += stat.attempts;
        correct += stat.correct;
      }
    }

    return {
      grade,
      label: `Class ${grade}`,
      topicsTotal: syllabusEntries.length,
      topicsPracticed,
      attempts,
      correct,
      accuracy: attempts > 0 ? Math.round((correct / attempts) * 100) : null,
    };
  });
}
