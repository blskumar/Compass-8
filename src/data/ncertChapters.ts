import { DomainId, GradeLevel } from '../types/aptitude';

export type NcertSubjectFilter =
  | 'all'
  | 'math'
  | 'science'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'social'
  | 'mental';

export type NcertDisciplineTag =
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'General Science'
  | 'History'
  | 'Geography'
  | 'Civics'
  | 'Economics'
  | 'Mental Ability';

export interface NcertChapterEntry {
  id: string;
  grade: GradeLevel;
  domain: DomainId;
  discipline: NcertDisciplineTag;
  bookTitle: string;
  chapterNumber: number;
  title: string;
  conceptId?: string;
}

export interface NcertResourceLink {
  label: string;
  url: string;
  description: string;
}

export const NCERT_OFFICIAL_LINKS: NcertResourceLink[] = [
  {
    label: 'NCERT Textbooks Portal (Classes 6–10)',
    url: 'https://ncert.nic.in/textbook.php?lm=4-10',
    description: 'Official selector for Class VI through Class X PDFs and individual chapters.',
  },
  {
    label: 'Class IX Science Full PDF',
    url: 'https://ncert.nic.in/textbook/pdf/iesc1ps.pdf',
    description: 'Official NCERT Class 9 integrated Science textbook (12 chapters).',
  },
  {
    label: 'Class X Science Full PDF',
    url: 'https://ncert.nic.in/textbook/pdf/jesc1ps.pdf',
    description: 'Official NCERT Class 10 integrated Science textbook (13 chapters).',
  },
  {
    label: 'e-Pathshala Online Textbooks',
    url: 'https://epathshala.nic.in/process.php?id=students&type=eTextbooks&ln=en',
    description: 'Free NCERT ePUBs, flipbooks, and mobile study materials.',
  },
];

export const NCERT_SUBJECT_FILTERS: Array<{ value: NcertSubjectFilter; label: string }> = [
  { value: 'all', label: 'All Subjects' },
  { value: 'math', label: 'Mathematics' },
  { value: 'science', label: 'Science (All)' },
  { value: 'physics', label: 'Physics' },
  { value: 'biology', label: 'Biology' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'social', label: 'Social Studies' },
  { value: 'mental', label: 'Mental Ability' },
];

/**
 * Complete official NCERT chapter directory for Classes 6 through 10 across Mathematics,
 * Integrated Science (explicitly tagged with Physics, Chemistry, and Biology disciplines),
 * Social Science (History, Geography, Civics, Economics), and NTSE/Olympiad Mental Ability.
 */
export const NCERT_CHAPTERS: NcertChapterEntry[] = [
  // ============================================================================
  // CLASS 6 — NCERT (Ganita Prakash, Curiosity, Exploring Society + Mental Ability)
  // ============================================================================
  // Class 6 Mathematics (Ganita Prakash — 10 chapters)
  { id: 'c6-m-1', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 1, title: 'Patterns in Mathematics', conceptId: 'c6-math-whole-numbers' },
  { id: 'c6-m-2', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 2, title: 'Lines and Angles', conceptId: 'c6-math-geometry' },
  { id: 'c6-m-3', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 3, title: 'Number Play', conceptId: 'c6-math-whole-numbers' },
  { id: 'c6-m-4', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 4, title: 'Data Handling and Presentation', conceptId: 'c6-math-algebra-ratios' },
  { id: 'c6-m-5', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 5, title: 'Prime Time (Factors, HCF & LCM)', conceptId: 'c6-math-whole-numbers' },
  { id: 'c6-m-6', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 6, title: 'Perimeter and Area', conceptId: 'c6-math-mensuration' },
  { id: 'c6-m-7', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 7, title: 'Fractions', conceptId: 'c6-math-fractions' },
  { id: 'c6-m-8', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 8, title: 'Playing with Constructions', conceptId: 'c6-math-geometry' },
  { id: 'c6-m-9', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 9, title: 'Symmetry', conceptId: 'c6-math-geometry' },
  { id: 'c6-m-10', grade: 6, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash', chapterNumber: 10, title: 'The Other Side of Zero (Integers)', conceptId: 'c6-math-algebra-ratios' },

  // Class 6 Science (Curiosity — 12 chapters, tagged by Physics / Chemistry / Biology)
  { id: 'c6-s-1', grade: 6, domain: 'science', discipline: 'General Science', bookTitle: 'Science (Curiosity)', chapterNumber: 1, title: 'The Wonderful World of Science', conceptId: 'c6-sci-food-habitats' },
  { id: 'c6-s-2', grade: 6, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 2, title: 'Diversity in the Living World', conceptId: 'c6-sci-food-habitats' },
  { id: 'c6-s-3', grade: 6, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 3, title: 'Mindful Eating: A Journey of Food', conceptId: 'c6-sci-food-habitats' },
  { id: 'c6-s-4', grade: 6, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 4, title: 'Exploring Magnets', conceptId: 'c6-sci-circuits-magnets' },
  { id: 'c6-s-5', grade: 6, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 5, title: 'Measurement of Length and Motion', conceptId: 'c6-sci-motion-light' },
  { id: 'c6-s-6', grade: 6, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 6, title: 'Materials Around Us', conceptId: 'c6-sci-separation' },
  { id: 'c6-s-7', grade: 6, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 7, title: 'Temperature and its Measurement', conceptId: 'c6-sci-motion-light' },
  { id: 'c6-s-8', grade: 6, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 8, title: 'A Journey through States of Water', conceptId: 'c6-sci-separation' },
  { id: 'c6-s-9', grade: 6, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 9, title: 'Methods of Separation in Everyday Life', conceptId: 'c6-sci-separation' },
  { id: 'c6-s-10', grade: 6, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 10, title: 'Living Creatures: Exploring their Characteristics', conceptId: 'c6-sci-food-habitats' },
  { id: 'c6-s-11', grade: 6, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 11, title: "Nature's Treasures (Air, Water & Habitats)", conceptId: 'c6-sci-food-habitats' },
  { id: 'c6-s-12', grade: 6, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 12, title: 'Beyond Earth & Simple Electric Circuits', conceptId: 'c6-sci-circuits-magnets' },

  // Class 6 Social Science (Exploring Society: India and Beyond — 14 chapters)
  { id: 'c6-ss-1', grade: 6, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 1, title: 'Locating Places on the Earth (Latitudes & Longitudes)', conceptId: 'c6-soc-earth-globe' },
  { id: 'c6-ss-2', grade: 6, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 2, title: 'Oceans and Continents', conceptId: 'c6-soc-earth-globe' },
  { id: 'c6-ss-3', grade: 6, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 3, title: 'Landforms and Life', conceptId: 'c6-soc-earth-globe' },
  { id: 'c6-ss-4', grade: 6, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 4, title: 'Timeline and Sources of History', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-5', grade: 6, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 5, title: 'India, That Is Bharat', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-6', grade: 6, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 6, title: 'The Beginnings of Indian Civilisation (Harappan)', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-7', grade: 6, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 7, title: "India's Cultural Roots", conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-8', grade: 6, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 8, title: "Unity in Diversity, or 'Many in the One'", conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-9', grade: 6, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 9, title: 'Family and Community', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-10', grade: 6, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 10, title: 'Grassroots Democracy — Part 1: Governance', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-11', grade: 6, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 11, title: 'Grassroots Democracy — Part 2: Panchayati Raj (Rural)', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-12', grade: 6, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 12, title: 'Grassroots Democracy — Part 3: Urban Local Bodies', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-13', grade: 6, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 13, title: 'The Value of Work', conceptId: 'c6-soc-history-civics' },
  { id: 'c6-ss-14', grade: 6, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society: India & Beyond', chapterNumber: 14, title: 'Economic Activities Around Us', conceptId: 'c6-soc-history-civics' },

  // Class 6 Mental Ability (Olympiad / NMMS Foundation)
  { id: 'c6-ma-1', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 1, title: 'Number & Skip-Count Patterns', conceptId: 'c6-mental-patterns' },
  { id: 'c6-ma-2', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 2, title: 'Mirror Images & Line Symmetry', conceptId: 'c6-mental-symmetry' },
  { id: 'c6-ma-3', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 3, title: 'Alphabet Order & Simple Coding', conceptId: 'c6-mental-patterns' },
  { id: 'c6-ma-4', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 4, title: 'Visual Shapes & Figure Counting', conceptId: 'c6-mental-symmetry' },
  { id: 'c6-ma-5', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 5, title: 'Odd One Out & Classification', conceptId: 'c6-mental-patterns' },
  { id: 'c6-ma-6', grade: 6, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability Foundation VI', chapterNumber: 6, title: 'Basic Analogies & Ranking Order', conceptId: 'c6-mental-patterns' },

  // ============================================================================
  // CLASS 7 — NCERT (Ganita Prakash Parts 1 & 2, Curiosity, Exploring Society + Mental Ability)
  // ============================================================================
  // Class 7 Mathematics (Ganita Prakash Parts 1 & 2 — 15 chapters)
  { id: 'c7-m-1', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 1, title: 'Large Numbers Around Us', conceptId: 'c7-math-integers' },
  { id: 'c7-m-2', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 2, title: 'Arithmetic Expressions', conceptId: 'c7-math-integers' },
  { id: 'c7-m-3', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 3, title: 'A Peek Beyond the Point (Decimals)', conceptId: 'c7-math-comparing' },
  { id: 'c7-m-4', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 4, title: 'Expressions Using Letter Numbers', conceptId: 'c7-math-simple-equations' },
  { id: 'c7-m-5', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 5, title: 'Parallel and Intersecting Lines', conceptId: 'c7-math-triangles' },
  { id: 'c7-m-6', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 6, title: 'Number Play', conceptId: 'c7-math-integers' },
  { id: 'c7-m-7', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 7, title: 'A Tale of Three Intersecting Lines (Triangles)', conceptId: 'c7-math-triangles' },
  { id: 'c7-m-8', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 1)', chapterNumber: 8, title: 'Working with Fractions', conceptId: 'c7-math-integers' },
  { id: 'c7-m-9', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 9, title: 'Geometric Twins (Congruence & Symmetry)', conceptId: 'c7-math-triangles' },
  { id: 'c7-m-10', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 10, title: 'Operations with Integers', conceptId: 'c7-math-integers' },
  { id: 'c7-m-11', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 11, title: 'Finding Common Ground (HCF & LCM)', conceptId: 'c7-math-integers' },
  { id: 'c7-m-12', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 12, title: 'Another Peek Beyond the Point (Advanced Decimals)', conceptId: 'c7-math-comparing' },
  { id: 'c7-m-13', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 13, title: 'Connecting the Dots (Data Handling)', conceptId: 'c7-math-comparing' },
  { id: 'c7-m-14', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 14, title: 'Constructions and Tilings (Perimeter & Area)', conceptId: 'c7-math-triangles' },
  { id: 'c7-m-15', grade: 7, domain: 'math', discipline: 'Mathematics', bookTitle: 'Ganita Prakash (Part 2)', chapterNumber: 15, title: 'Finding the Unknown (Simple Equations)', conceptId: 'c7-math-simple-equations' },

  // Class 7 Science (Curiosity — 12 chapters)
  { id: 'c7-s-1', grade: 7, domain: 'science', discipline: 'General Science', bookTitle: 'Science (Curiosity)', chapterNumber: 1, title: 'The Ever-Evolving World of Science', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-2', grade: 7, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 2, title: 'Exploring Substances: Acidic, Basic, and Neutral', conceptId: 'c7-sci-acids' },
  { id: 'c7-s-3', grade: 7, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 3, title: 'Electricity: Circuits and their Components', conceptId: 'c7-sci-circuits' },
  { id: 'c7-s-4', grade: 7, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 4, title: 'The World of Metals and Non-metals', conceptId: 'c7-sci-acids' },
  { id: 'c7-s-5', grade: 7, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science (Curiosity)', chapterNumber: 5, title: 'Changes Around Us: Physical and Chemical', conceptId: 'c7-sci-acids' },
  { id: 'c7-s-6', grade: 7, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 6, title: 'Adolescence: A Stage of Growth and Change', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-7', grade: 7, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 7, title: 'Heat Transfer in Nature', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-8', grade: 7, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 8, title: 'Measurement of Time and Motion', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-9', grade: 7, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 9, title: 'Life Processes in Animals (Nutrition & Respiration)', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-10', grade: 7, domain: 'science', discipline: 'Biology', bookTitle: 'Science (Curiosity)', chapterNumber: 10, title: 'Life Processes in Plants (Photosynthesis & Transport)', conceptId: 'c7-sci-heat' },
  { id: 'c7-s-11', grade: 7, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 11, title: 'Light: Shadows and Reflections', conceptId: 'c7-sci-circuits' },
  { id: 'c7-s-12', grade: 7, domain: 'science', discipline: 'Physics', bookTitle: 'Science (Curiosity)', chapterNumber: 12, title: 'Earth, Moon, and the Sun', conceptId: 'c7-soc-atmosphere' },

  // Class 7 Social Science (Exploring Society: India and Beyond Parts 1 & 2 — 20 chapters)
  { id: 'c7-ss-1', grade: 7, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 1, title: 'Geographical Diversity of India', conceptId: 'c7-soc-atmosphere' },
  { id: 'c7-ss-2', grade: 7, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 2, title: 'Understanding the Weather', conceptId: 'c7-soc-atmosphere' },
  { id: 'c7-ss-3', grade: 7, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 3, title: 'Climates of India', conceptId: 'c7-soc-atmosphere' },
  { id: 'c7-ss-4', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 4, title: 'New Beginnings: Cities and States', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-5', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 5, title: 'The Rise of Empires', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-6', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 6, title: 'The Age of Reorganisation', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-7', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 7, title: 'The Gupta Era: An Age of Tireless Creativity', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-8', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 8, title: 'How the Land Becomes Sacred', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-9', grade: 7, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 9, title: 'From the Rulers to the Ruled: Types of Governments', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-10', grade: 7, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 10, title: 'The Constitution of India — An Introduction', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-11', grade: 7, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 11, title: 'From Barter to Money', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-12', grade: 7, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society (Part 1)', chapterNumber: 12, title: 'Understanding Markets', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-13', grade: 7, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 13, title: 'The Story of Indian Farming', conceptId: 'c7-soc-atmosphere' },
  { id: 'c7-ss-14', grade: 7, domain: 'social', discipline: 'Geography', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 14, title: 'India and Her Neighbours', conceptId: 'c7-soc-atmosphere' },
  { id: 'c7-ss-15', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 15, title: 'Empires and Kingdoms: 6th to 10th Centuries', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-16', grade: 7, domain: 'social', discipline: 'History', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 16, title: 'Turning Tides: 11th and 12th Centuries', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-17', grade: 7, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 17, title: 'India, a Home to Many', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-18', grade: 7, domain: 'social', discipline: 'Civics', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 18, title: 'The State, the Government, and You', conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-19', grade: 7, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 19, title: "Infrastructure: Engine of India's Development", conceptId: 'c7-soc-gov' },
  { id: 'c7-ss-20', grade: 7, domain: 'social', discipline: 'Economics', bookTitle: 'Exploring Society (Part 2)', chapterNumber: 20, title: 'Banks and the Magic of Finance', conceptId: 'c7-soc-gov' },

  // Class 7 Mental Ability
  { id: 'c7-ma-1', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 1, title: 'Arithmetic & Difference Pattern Series', conceptId: 'c7-mental-series' },
  { id: 'c7-ma-2', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 2, title: 'Alphabet & Letter-Shift Coding', conceptId: 'c7-mental-coding' },
  { id: 'c7-ma-3', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 3, title: 'Cardinal Direction Sense', conceptId: 'c7-mental-series' },
  { id: 'c7-ma-4', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 4, title: 'Mirror & Water Symmetry Reflections', conceptId: 'c7-mental-coding' },
  { id: 'c7-ma-5', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 5, title: 'Mathematical Operations & Puzzles', conceptId: 'c7-mental-series' },
  { id: 'c7-ma-6', grade: 7, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VII', chapterNumber: 6, title: 'Visual Embedded Figures & Counting', conceptId: 'c7-mental-coding' },

  // ============================================================================
  // CLASS 8 — NCERT (Mathematics 13 ch, Science 13 ch, Social Science 22 ch + Mental Ability)
  // ============================================================================
  // Class 8 Mathematics (13 rationalised chapters)
  { id: 'c8-m-1', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 1, title: 'Rational Numbers', conceptId: 'math-ratio-proportion' },
  { id: 'c8-m-2', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 2, title: 'Linear Equations in One Variable', conceptId: 'math-linear-equations' },
  { id: 'c8-m-3', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 3, title: 'Understanding Quadrilaterals', conceptId: 'math-mensuration' },
  { id: 'c8-m-4', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 4, title: 'Data Handling', conceptId: 'math-data-interpretation' },
  { id: 'c8-m-5', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 5, title: 'Squares and Square Roots', conceptId: 'math-linear-equations' },
  { id: 'c8-m-6', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 6, title: 'Cubes and Cube Roots', conceptId: 'math-linear-equations' },
  { id: 'c8-m-7', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 7, title: 'Comparing Quantities (Percentages, Profit-Loss & CI)', conceptId: 'math-percentages' },
  { id: 'c8-m-8', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 8, title: 'Algebraic Expressions and Identities', conceptId: 'math-linear-equations' },
  { id: 'c8-m-9', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 9, title: 'Mensuration', conceptId: 'math-mensuration' },
  { id: 'c8-m-10', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 10, title: 'Exponents and Powers', conceptId: 'math-linear-equations' },
  { id: 'c8-m-11', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 11, title: 'Direct and Inverse Proportions', conceptId: 'math-ratio-proportion' },
  { id: 'c8-m-12', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 12, title: 'Factorisation', conceptId: 'math-linear-equations' },
  { id: 'c8-m-13', grade: 8, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics VIII', chapterNumber: 13, title: 'Introduction to Graphs', conceptId: 'math-data-interpretation' },

  // Class 8 Science (13 rationalised chapters)
  { id: 'c8-s-1', grade: 8, domain: 'science', discipline: 'Biology', bookTitle: 'Science VIII', chapterNumber: 1, title: 'Crop Production and Management', conceptId: 'science-cells' },
  { id: 'c8-s-2', grade: 8, domain: 'science', discipline: 'Biology', bookTitle: 'Science VIII', chapterNumber: 2, title: 'Microorganisms: Friend and Foe', conceptId: 'science-cells' },
  { id: 'c8-s-3', grade: 8, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science VIII', chapterNumber: 3, title: 'Coal and Petroleum', conceptId: 'science-current' },
  { id: 'c8-s-4', grade: 8, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science VIII', chapterNumber: 4, title: 'Combustion and Flame', conceptId: 'science-current' },
  { id: 'c8-s-5', grade: 8, domain: 'science', discipline: 'Biology', bookTitle: 'Science VIII', chapterNumber: 5, title: 'Conservation of Plants and Animals', conceptId: 'science-cells' },
  { id: 'c8-s-6', grade: 8, domain: 'science', discipline: 'Biology', bookTitle: 'Science VIII', chapterNumber: 6, title: 'Reproduction in Animals', conceptId: 'science-cells' },
  { id: 'c8-s-7', grade: 8, domain: 'science', discipline: 'Biology', bookTitle: 'Science VIII', chapterNumber: 7, title: 'Reaching the Age of Adolescence', conceptId: 'science-cells' },
  { id: 'c8-s-8', grade: 8, domain: 'science', discipline: 'Physics', bookTitle: 'Science VIII', chapterNumber: 8, title: 'Force and Pressure', conceptId: 'science-force-pressure' },
  { id: 'c8-s-9', grade: 8, domain: 'science', discipline: 'Physics', bookTitle: 'Science VIII', chapterNumber: 9, title: 'Friction', conceptId: 'science-friction' },
  { id: 'c8-s-10', grade: 8, domain: 'science', discipline: 'Physics', bookTitle: 'Science VIII', chapterNumber: 10, title: 'Sound', conceptId: 'science-sound' },
  { id: 'c8-s-11', grade: 8, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science VIII', chapterNumber: 11, title: 'Chemical Effects of Electric Current', conceptId: 'science-current' },
  { id: 'c8-s-12', grade: 8, domain: 'science', discipline: 'Physics', bookTitle: 'Science VIII', chapterNumber: 12, title: 'Some Natural Phenomena', conceptId: 'science-force-pressure' },
  { id: 'c8-s-13', grade: 8, domain: 'science', discipline: 'Physics', bookTitle: 'Science VIII', chapterNumber: 13, title: 'Light', conceptId: 'science-light-reflection' },

  // Class 8 Social Science (Geography 6 + History 8 + Civics 8 = 22 chapters)
  { id: 'c8-g-1', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 1, title: 'Resources', conceptId: 'social-map-scale' },
  { id: 'c8-g-2', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 2, title: 'Land, Soil, Water, Natural Vegetation and Wildlife Resources', conceptId: 'social-resource-data' },
  { id: 'c8-g-3', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 3, title: 'Mineral and Power Resources', conceptId: 'social-resource-data' },
  { id: 'c8-g-4', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 4, title: 'Agriculture', conceptId: 'social-resource-data' },
  { id: 'c8-g-5', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 5, title: 'Industries', conceptId: 'social-resource-data' },
  { id: 'c8-g-6', grade: 8, domain: 'social', discipline: 'Geography', bookTitle: 'Resources & Development', chapterNumber: 6, title: 'Human Resources', conceptId: 'social-resource-data' },
  { id: 'c8-h-1', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 1, title: 'How, When and Where', conceptId: 'social-timelines' },
  { id: 'c8-h-2', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 2, title: 'From Trade to Territory', conceptId: 'social-timelines' },
  { id: 'c8-h-3', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 3, title: 'Ruling the Countryside', conceptId: 'social-timelines' },
  { id: 'c8-h-4', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 4, title: 'Tribals, Dikus and the Vision of a Golden Age', conceptId: 'social-timelines' },
  { id: 'c8-h-5', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 5, title: 'When People Rebel: 1857 and After', conceptId: 'social-timelines' },
  { id: 'c8-h-6', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 6, title: 'Civilising the "Native", Educating the Nation', conceptId: 'social-timelines' },
  { id: 'c8-h-7', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 7, title: 'Women, Caste and Reform', conceptId: 'social-timelines' },
  { id: 'c8-h-8', grade: 8, domain: 'social', discipline: 'History', bookTitle: 'Our Pasts – III', chapterNumber: 8, title: 'The Making of the National Movement: 1870s–1947', conceptId: 'social-timelines' },
  { id: 'c8-c-1', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 1, title: 'The Indian Constitution', conceptId: 'social-civics' },
  { id: 'c8-c-2', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 2, title: 'Understanding Secularism', conceptId: 'social-civics' },
  { id: 'c8-c-3', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 3, title: 'Parliament and the Making of Laws', conceptId: 'social-civics' },
  { id: 'c8-c-4', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 4, title: 'Judiciary', conceptId: 'social-civics' },
  { id: 'c8-c-5', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 5, title: 'Understanding Marginalisation', conceptId: 'social-civics' },
  { id: 'c8-c-6', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 6, title: 'Confronting Marginalisation', conceptId: 'social-civics' },
  { id: 'c8-c-7', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 7, title: 'Public Facilities', conceptId: 'social-civics' },
  { id: 'c8-c-8', grade: 8, domain: 'social', discipline: 'Civics', bookTitle: 'Social & Political Life – III', chapterNumber: 8, title: 'Law and Social Justice', conceptId: 'social-civics' },

  // Class 8 Mental Ability
  { id: 'c8-ma-1', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 1, title: 'Number & Alphanumeric Series', conceptId: 'mental-number-series' },
  { id: 'c8-ma-2', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 2, title: 'Direction Sense & Displacement', conceptId: 'mental-direction-sense' },
  { id: 'c8-ma-3', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 3, title: 'Coding & Decoding Systems', conceptId: 'mental-coding-decoding' },
  { id: 'c8-ma-4', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 4, title: 'Syllogisms & Logical Deduction', conceptId: 'mental-syllogisms' },
  { id: 'c8-ma-5', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 5, title: 'Clocks, Angles & Spatial Reasoning', conceptId: 'mental-clocks-spatial' },
  { id: 'c8-ma-6', grade: 8, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability VIII (NMMS)', chapterNumber: 6, title: 'Missing Numbers & Grid Matrices', conceptId: 'mental-number-series' },

  // ============================================================================
  // CLASS 9 — NCERT (Mathematics 12 ch, Science 12 ch [2025-26], Social Science 20 ch + Mental Ability)
  // ============================================================================
  // Class 9 Mathematics (12 rationalised chapters)
  { id: 'c9-m-1', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 1, title: 'Number Systems', conceptId: 'c9-math-polynomials' },
  { id: 'c9-m-2', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 2, title: 'Polynomials', conceptId: 'c9-math-polynomials' },
  { id: 'c9-m-3', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 3, title: 'Coordinate Geometry', conceptId: 'c9-math-coord' },
  { id: 'c9-m-4', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 4, title: 'Linear Equations in Two Variables', conceptId: 'c9-math-coord' },
  { id: 'c9-m-5', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 5, title: "Introduction to Euclid's Geometry", conceptId: 'c9-math-heron' },
  { id: 'c9-m-6', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 6, title: 'Lines and Angles', conceptId: 'c9-math-heron' },
  { id: 'c9-m-7', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 7, title: 'Triangles', conceptId: 'c9-math-heron' },
  { id: 'c9-m-8', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 8, title: 'Quadrilaterals', conceptId: 'c9-math-heron' },
  { id: 'c9-m-9', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 9, title: 'Circles', conceptId: 'c9-math-heron' },
  { id: 'c9-m-10', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 10, title: "Heron's Formula", conceptId: 'c9-math-heron' },
  { id: 'c9-m-11', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 11, title: 'Surface Areas and Volumes', conceptId: 'c9-math-heron' },
  { id: 'c9-m-12', grade: 9, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics IX', chapterNumber: 12, title: 'Statistics', conceptId: 'c9-math-coord' },

  // Class 9 Science (Official Reprint 2025–26 — 12 chapters)
  { id: 'c9-s-1', grade: 9, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science IX (NCERT)', chapterNumber: 1, title: 'Matter in Our Surroundings', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-2', grade: 9, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science IX (NCERT)', chapterNumber: 2, title: 'Is Matter Around Us Pure?', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-3', grade: 9, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science IX (NCERT)', chapterNumber: 3, title: 'Atoms and Molecules', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-4', grade: 9, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science IX (NCERT)', chapterNumber: 4, title: 'Structure of the Atom', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-5', grade: 9, domain: 'science', discipline: 'Biology', bookTitle: 'Science IX (NCERT)', chapterNumber: 5, title: 'The Fundamental Unit of Life', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-6', grade: 9, domain: 'science', discipline: 'Biology', bookTitle: 'Science IX (NCERT)', chapterNumber: 6, title: 'Tissues', conceptId: 'c9-sci-mole' },
  { id: 'c9-s-7', grade: 9, domain: 'science', discipline: 'Physics', bookTitle: 'Science IX (NCERT)', chapterNumber: 7, title: 'Motion', conceptId: 'c9-sci-motion' },
  { id: 'c9-s-8', grade: 9, domain: 'science', discipline: 'Physics', bookTitle: 'Science IX (NCERT)', chapterNumber: 8, title: 'Force and Laws of Motion', conceptId: 'c9-sci-motion' },
  { id: 'c9-s-9', grade: 9, domain: 'science', discipline: 'Physics', bookTitle: 'Science IX (NCERT)', chapterNumber: 9, title: 'Gravitation', conceptId: 'c9-sci-motion' },
  { id: 'c9-s-10', grade: 9, domain: 'science', discipline: 'Physics', bookTitle: 'Science IX (NCERT)', chapterNumber: 10, title: 'Work and Energy', conceptId: 'c9-sci-motion' },
  { id: 'c9-s-11', grade: 9, domain: 'science', discipline: 'Physics', bookTitle: 'Science IX (NCERT)', chapterNumber: 11, title: 'Sound', conceptId: 'c9-sci-motion' },
  { id: 'c9-s-12', grade: 9, domain: 'science', discipline: 'Biology', bookTitle: 'Science IX (NCERT)', chapterNumber: 12, title: 'Improvement in Food Resources', conceptId: 'c9-sci-mole' },

  // Class 9 Social Science (History 5 + Geography 6 + Civics 5 + Economics 4 = 20 chapters)
  { id: 'c9-h-1', grade: 9, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – I', chapterNumber: 1, title: 'The French Revolution', conceptId: 'c9-soc-democracy' },
  { id: 'c9-h-2', grade: 9, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – I', chapterNumber: 2, title: 'Socialism in Europe and the Russian Revolution', conceptId: 'c9-soc-democracy' },
  { id: 'c9-h-3', grade: 9, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – I', chapterNumber: 3, title: 'Nazism and the Rise of Hitler', conceptId: 'c9-soc-democracy' },
  { id: 'c9-h-4', grade: 9, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – I', chapterNumber: 4, title: 'Forest Society and Colonialism', conceptId: 'c9-soc-democracy' },
  { id: 'c9-h-5', grade: 9, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – I', chapterNumber: 5, title: 'Pastoralists in the Modern World', conceptId: 'c9-soc-democracy' },
  { id: 'c9-g-1', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 1, title: 'India — Size and Location', conceptId: 'c9-soc-geo' },
  { id: 'c9-g-2', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 2, title: 'Physical Features of India', conceptId: 'c9-soc-geo' },
  { id: 'c9-g-3', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 3, title: 'Drainage', conceptId: 'c9-soc-geo' },
  { id: 'c9-g-4', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 4, title: 'Climate', conceptId: 'c9-soc-geo' },
  { id: 'c9-g-5', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 5, title: 'Natural Vegetation and Wildlife', conceptId: 'c9-soc-geo' },
  { id: 'c9-g-6', grade: 9, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – I', chapterNumber: 6, title: 'Population', conceptId: 'c9-soc-geo' },
  { id: 'c9-c-1', grade: 9, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – I', chapterNumber: 1, title: 'What Is Democracy? Why Democracy?', conceptId: 'c9-soc-democracy' },
  { id: 'c9-c-2', grade: 9, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – I', chapterNumber: 2, title: 'Constitutional Design', conceptId: 'c9-soc-democracy' },
  { id: 'c9-c-3', grade: 9, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – I', chapterNumber: 3, title: 'Electoral Politics', conceptId: 'c9-soc-democracy' },
  { id: 'c9-c-4', grade: 9, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – I', chapterNumber: 4, title: 'Working of Institutions', conceptId: 'c9-soc-democracy' },
  { id: 'c9-c-5', grade: 9, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – I', chapterNumber: 5, title: 'Democratic Rights', conceptId: 'c9-soc-democracy' },
  { id: 'c9-e-1', grade: 9, domain: 'social', discipline: 'Economics', bookTitle: 'Economics IX', chapterNumber: 1, title: 'The Story of Village Palampur', conceptId: 'c9-soc-democracy' },
  { id: 'c9-e-2', grade: 9, domain: 'social', discipline: 'Economics', bookTitle: 'Economics IX', chapterNumber: 2, title: 'People as Resource', conceptId: 'c9-soc-democracy' },
  { id: 'c9-e-3', grade: 9, domain: 'social', discipline: 'Economics', bookTitle: 'Economics IX', chapterNumber: 3, title: 'Poverty as a Challenge', conceptId: 'c9-soc-democracy' },
  { id: 'c9-e-4', grade: 9, domain: 'social', discipline: 'Economics', bookTitle: 'Economics IX', chapterNumber: 4, title: 'Food Security in India', conceptId: 'c9-soc-democracy' },

  // Class 9 Mental Ability
  { id: 'c9-ma-1', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 1, title: 'Second-Order & Square-Cube Series', conceptId: 'c9-mental-series' },
  { id: 'c9-ma-2', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 2, title: 'Logical Venn Diagrams & Syllogisms', conceptId: 'c9-mental-series' },
  { id: 'c9-ma-3', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 3, title: 'Blood Relations & Coded Family Trees', conceptId: 'c9-mental-series' },
  { id: 'c9-ma-4', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 4, title: 'Cube Nets, Dice & Spatial Folding', conceptId: 'c9-mental-series' },
  { id: 'c9-ma-5', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 5, title: 'Seating Arrangements & Ranking Logic', conceptId: 'c9-mental-series' },
  { id: 'c9-ma-6', grade: 9, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability IX (NTSE)', chapterNumber: 6, title: 'Calendar & Clock Deduction', conceptId: 'c9-mental-series' },

  // ============================================================================
  // CLASS 10 — NCERT (Mathematics 14 ch, Science 13 ch [2026-27], Social Science 21 ch + Mental Ability)
  // ============================================================================
  // Class 10 Mathematics (14 chapters)
  { id: 'c10-m-1', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 1, title: 'Real Numbers', conceptId: 'c10-math-quadratics' },
  { id: 'c10-m-2', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 2, title: 'Polynomials', conceptId: 'c10-math-quadratics' },
  { id: 'c10-m-3', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 3, title: 'Pair of Linear Equations in Two Variables', conceptId: 'c10-math-quadratics' },
  { id: 'c10-m-4', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 4, title: 'Quadratic Equations', conceptId: 'c10-math-quadratics' },
  { id: 'c10-m-5', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 5, title: 'Arithmetic Progressions', conceptId: 'c10-math-ap' },
  { id: 'c10-m-6', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 6, title: 'Triangles', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-7', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 7, title: 'Coordinate Geometry', conceptId: 'c10-math-quadratics' },
  { id: 'c10-m-8', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 8, title: 'Introduction to Trigonometry', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-9', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 9, title: 'Some Applications of Trigonometry', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-10', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 10, title: 'Circles', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-11', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 11, title: 'Areas Related to Circles', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-12', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 12, title: 'Surface Areas and Volumes', conceptId: 'c10-math-trigonometry' },
  { id: 'c10-m-13', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 13, title: 'Statistics', conceptId: 'c10-math-ap' },
  { id: 'c10-m-14', grade: 10, domain: 'math', discipline: 'Mathematics', bookTitle: 'Mathematics X', chapterNumber: 14, title: 'Probability', conceptId: 'c10-math-ap' },

  // Class 10 Science (Official Reprint 2026–27 — 13 chapters)
  { id: 'c10-s-1', grade: 10, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science X (NCERT)', chapterNumber: 1, title: 'Chemical Reactions and Equations', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-2', grade: 10, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science X (NCERT)', chapterNumber: 2, title: 'Acids, Bases and Salts', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-3', grade: 10, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science X (NCERT)', chapterNumber: 3, title: 'Metals and Non-metals', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-4', grade: 10, domain: 'science', discipline: 'Chemistry', bookTitle: 'Science X (NCERT)', chapterNumber: 4, title: 'Carbon and its Compounds', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-5', grade: 10, domain: 'science', discipline: 'Biology', bookTitle: 'Science X (NCERT)', chapterNumber: 5, title: 'Life Processes', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-6', grade: 10, domain: 'science', discipline: 'Biology', bookTitle: 'Science X (NCERT)', chapterNumber: 6, title: 'Control and Coordination', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-7', grade: 10, domain: 'science', discipline: 'Biology', bookTitle: 'Science X (NCERT)', chapterNumber: 7, title: 'How do Organisms Reproduce?', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-8', grade: 10, domain: 'science', discipline: 'Biology', bookTitle: 'Science X (NCERT)', chapterNumber: 8, title: 'Heredity', conceptId: 'c10-sci-chem' },
  { id: 'c10-s-9', grade: 10, domain: 'science', discipline: 'Physics', bookTitle: 'Science X (NCERT)', chapterNumber: 9, title: 'Light – Reflection and Refraction', conceptId: 'c10-sci-lenses' },
  { id: 'c10-s-10', grade: 10, domain: 'science', discipline: 'Physics', bookTitle: 'Science X (NCERT)', chapterNumber: 10, title: 'The Human Eye and the Colourful World', conceptId: 'c10-sci-lenses' },
  { id: 'c10-s-11', grade: 10, domain: 'science', discipline: 'Physics', bookTitle: 'Science X (NCERT)', chapterNumber: 11, title: 'Electricity', conceptId: 'c10-sci-electricity' },
  { id: 'c10-s-12', grade: 10, domain: 'science', discipline: 'Physics', bookTitle: 'Science X (NCERT)', chapterNumber: 12, title: 'Magnetic Effects of Electric Current', conceptId: 'c10-sci-electricity' },
  { id: 'c10-s-13', grade: 10, domain: 'science', discipline: 'Biology', bookTitle: 'Science X (NCERT)', chapterNumber: 13, title: 'Our Environment', conceptId: 'c10-sci-chem' },

  // Class 10 Social Science (History 5 + Geography 7 + Civics 5 + Economics 4 = 21 chapters)
  { id: 'c10-h-1', grade: 10, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – II', chapterNumber: 1, title: 'The Rise of Nationalism in Europe', conceptId: 'c10-soc-fed' },
  { id: 'c10-h-2', grade: 10, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – II', chapterNumber: 2, title: 'Nationalism in India', conceptId: 'c10-soc-fed' },
  { id: 'c10-h-3', grade: 10, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – II', chapterNumber: 3, title: 'The Making of a Global World', conceptId: 'c10-soc-economy' },
  { id: 'c10-h-4', grade: 10, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – II', chapterNumber: 4, title: 'The Age of Industrialisation', conceptId: 'c10-soc-economy' },
  { id: 'c10-h-5', grade: 10, domain: 'social', discipline: 'History', bookTitle: 'India & the Contemporary World – II', chapterNumber: 5, title: 'Print Culture and the Modern World', conceptId: 'c10-soc-fed' },
  { id: 'c10-g-1', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 1, title: 'Resources and Development', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-2', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 2, title: 'Forest and Wildlife Resources', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-3', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 3, title: 'Water Resources', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-4', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 4, title: 'Agriculture', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-5', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 5, title: 'Minerals and Energy Resources', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-6', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 6, title: 'Manufacturing Industries', conceptId: 'c10-soc-economy' },
  { id: 'c10-g-7', grade: 10, domain: 'social', discipline: 'Geography', bookTitle: 'Contemporary India – II', chapterNumber: 7, title: 'Lifelines of National Economy', conceptId: 'c10-soc-economy' },
  { id: 'c10-c-1', grade: 10, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – II', chapterNumber: 1, title: 'Power Sharing', conceptId: 'c10-soc-fed' },
  { id: 'c10-c-2', grade: 10, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – II', chapterNumber: 2, title: 'Federalism', conceptId: 'c10-soc-fed' },
  { id: 'c10-c-3', grade: 10, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – II', chapterNumber: 3, title: 'Gender, Religion and Caste', conceptId: 'c10-soc-fed' },
  { id: 'c10-c-4', grade: 10, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – II', chapterNumber: 4, title: 'Political Parties', conceptId: 'c10-soc-fed' },
  { id: 'c10-c-5', grade: 10, domain: 'social', discipline: 'Civics', bookTitle: 'Democratic Politics – II', chapterNumber: 5, title: 'Outcomes of Democracy', conceptId: 'c10-soc-fed' },
  { id: 'c10-e-1', grade: 10, domain: 'social', discipline: 'Economics', bookTitle: 'Understanding Economic Development', chapterNumber: 1, title: 'Development', conceptId: 'c10-soc-economy' },
  { id: 'c10-e-2', grade: 10, domain: 'social', discipline: 'Economics', bookTitle: 'Understanding Economic Development', chapterNumber: 2, title: 'Sectors of the Indian Economy', conceptId: 'c10-soc-economy' },
  { id: 'c10-e-3', grade: 10, domain: 'social', discipline: 'Economics', bookTitle: 'Understanding Economic Development', chapterNumber: 3, title: 'Money and Credit', conceptId: 'c10-soc-economy' },
  { id: 'c10-e-4', grade: 10, domain: 'social', discipline: 'Economics', bookTitle: 'Understanding Economic Development', chapterNumber: 4, title: 'Globalisation and the Indian Economy', conceptId: 'c10-soc-economy' },

  // Class 10 Mental Ability (NTSE Stage I & II / Olympiad)
  { id: 'c10-ma-1', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 1, title: 'Compound Sequences & Number Matrices', conceptId: 'c10-mental-cond' },
  { id: 'c10-ma-2', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 2, title: 'Conditional Statements & Syllogistic Logic', conceptId: 'c10-mental-cond' },
  { id: 'c10-ma-3', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 3, title: 'Multi-Variable Analytical Caselets', conceptId: 'c10-mental-cond' },
  { id: 'c10-ma-4', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 4, title: 'Spatial Projection, Paper Folding & Bearings', conceptId: 'c10-mental-cond' },
  { id: 'c10-ma-5', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 5, title: 'Data Sufficiency & Critical Reasoning', conceptId: 'c10-mental-cond' },
  { id: 'c10-ma-6', grade: 10, domain: 'mental', discipline: 'Mental Ability', bookTitle: 'Mental Ability X (NTSE)', chapterNumber: 6, title: 'Cryptarithmetic & Quantitative Logic Puzzles', conceptId: 'c10-mental-cond' },
];

export function filterNcertChapters(
  grade: 'all' | GradeLevel,
  subject: NcertSubjectFilter,
  query = ''
): NcertChapterEntry[] {
  const q = query.trim().toLowerCase();

  return NCERT_CHAPTERS.filter((ch) => {
    if (grade !== 'all' && ch.grade !== grade) return false;

    if (subject === 'math' && ch.domain !== 'math') return false;
    if (subject === 'science' && ch.domain !== 'science') return false;
    if (subject === 'physics' && ch.discipline !== 'Physics') return false;
    if (subject === 'chemistry' && ch.discipline !== 'Chemistry') return false;
    if (subject === 'biology' && ch.discipline !== 'Biology') return false;
    if (subject === 'social' && ch.domain !== 'social') return false;
    if (subject === 'mental' && ch.domain !== 'mental') return false;

    if (q.length > 0) {
      const hay = `${ch.title} ${ch.bookTitle} ${ch.discipline} class ${ch.grade}`.toLowerCase();
      return hay.includes(q);
    }

    return true;
  });
}

export function getNcertChapterCountsByGrade(grade: GradeLevel): {
  total: number;
  math: number;
  science: number;
  physics: number;
  chemistry: number;
  biology: number;
  social: number;
  mental: number;
} {
  const list = NCERT_CHAPTERS.filter((ch) => ch.grade === grade);
  return {
    total: list.length,
    math: list.filter((c) => c.domain === 'math').length,
    science: list.filter((c) => c.domain === 'science').length,
    physics: list.filter((c) => c.discipline === 'Physics').length,
    chemistry: list.filter((c) => c.discipline === 'Chemistry').length,
    biology: list.filter((c) => c.discipline === 'Biology').length,
    social: list.filter((c) => c.domain === 'social').length,
    mental: list.filter((c) => c.domain === 'mental').length,
  };
}
