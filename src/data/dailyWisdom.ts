export type WisdomTheme =
  | 'Curiosity'
  | 'Persistence'
  | 'Growth Mindset'
  | 'Deep Understanding';

export interface DailyWisdomQuote {
  id: string;
  quote: string;
  author: string;
  role: string;
  theme: WisdomTheme;
  studyNote: string;
}

export interface DailyWisdomSnapshot {
  quote: DailyWisdomQuote;
  dayNumber: number;
  totalQuotes: number;
  dateKey: string;
  dateLabel: string;
  nextChangeLabel: string;
}

export const DAILY_WISDOM_QUOTES: DailyWisdomQuote[] = [
  {
    id: 'wisdom-01',
    quote: 'The beauty of mathematics only shows itself to more patient followers.',
    author: 'Maryam Mirzakhani',
    role: 'Fields Medal Mathematician',
    theme: 'Persistence',
    studyNote: 'Staying calm through a tricky multi-step problem reveals patterns hidden on the first read.',
  },
  {
    id: 'wisdom-02',
    quote: 'The important thing is not to stop questioning. Curiosity has its own reason for existing.',
    author: 'Albert Einstein',
    role: 'Theoretical Physicist',
    theme: 'Curiosity',
    studyNote: 'Asking why a shortcut works turns memorized formulas into lasting intuition.',
  },
  {
    id: 'wisdom-03',
    quote: 'If you can’t solve a problem, then there is an easier problem you can solve: find it.',
    author: 'George Pólya',
    role: 'Mathematician & Educator',
    theme: 'Deep Understanding',
    studyNote: 'Test a smaller number or sketch a quick diagram whenever an Olympiad prompt feels dense.',
  },
  {
    id: 'wisdom-04',
    quote: 'Nothing in life is to be feared, it is only to be understood. Now is the time to understand more, so that we may fear less.',
    author: 'Marie Curie',
    role: 'Nobel Laureate in Physics & Chemistry',
    theme: 'Deep Understanding',
    studyNote: 'Topics that feel intimidating shrink fast once you break them into simple first principles.',
  },
  {
    id: 'wisdom-05',
    quote: 'Do the best you can until you know better. Then when you know better, do better.',
    author: 'Maya Angelou',
    role: 'Poet & Educator',
    theme: 'Growth Mindset',
    studyNote: 'Every missed diagnostic item is a clear clue pointing to tomorrow’s strongest gain.',
  },
  {
    id: 'wisdom-06',
    quote: 'I would rather have questions that can’t be answered than answers that can’t be questioned.',
    author: 'Richard Feynman',
    role: 'Nobel Laureate in Physics',
    theme: 'Curiosity',
    studyNote: 'Experiment with sliders in the Skill Lab until you can predict the change before moving them.',
  },
  {
    id: 'wisdom-07',
    quote: 'There is no royal road to geometry.',
    author: 'Euclid',
    role: 'Mathematician of Alexandria',
    theme: 'Persistence',
    studyNote: 'Steady daily practice builds mastery that no last-minute shortcut can replace.',
  },
  {
    id: 'wisdom-08',
    quote: 'It is impossible for a man to learn what he thinks he already knows.',
    author: 'Epictetus',
    role: 'Stoic Philosopher',
    theme: 'Growth Mindset',
    studyNote: 'Verify your reasoning step by step instead of rushing past familiar-looking questions.',
  },
  {
    id: 'wisdom-09',
    quote: 'Learning never exhausts the mind.',
    author: 'Leonardo da Vinci',
    role: 'Renaissance Polymath',
    theme: 'Curiosity',
    studyNote: 'Mixing numbers, science models, and logic puzzles keeps your thinking sharp across subjects.',
  },
  {
    id: 'wisdom-10',
    quote: 'It does not matter how slowly you go as long as you do not stop.',
    author: 'Confucius',
    role: 'Philosopher & Teacher',
    theme: 'Persistence',
    studyNote: 'Even ten focused questions today add up to hundreds of mastered concepts over a term.',
  },
  {
    id: 'wisdom-11',
    quote: 'Chance favors only the prepared mind.',
    author: 'Louis Pasteur',
    role: 'Microbiologist & Chemist',
    theme: 'Deep Understanding',
    studyNote: 'Timed fluency comes naturally after you have practiced the underlying pattern calmly.',
  },
  {
    id: 'wisdom-12',
    quote: 'Becoming is better than being.',
    author: 'Carol S. Dweck',
    role: 'Psychologist & Mindset Researcher',
    theme: 'Growth Mindset',
    studyNote: 'Measure progress by how much clearer today’s reasoning feels compared with last week.',
  },
  {
    id: 'wisdom-13',
    quote: 'An investment in knowledge pays the best interest.',
    author: 'Benjamin Franklin',
    role: 'Scientist & Statesman',
    theme: 'Deep Understanding',
    studyNote: 'Understanding ratios, percentages, and units now pays off across every future grade.',
  },
  {
    id: 'wisdom-14',
    quote: 'Somewhere, something incredible is waiting to be known.',
    author: 'Carl Sagan',
    role: 'Astrophysicist & Author',
    theme: 'Curiosity',
    studyNote: 'Treat each concept lab as a small discovery instrument rather than a checklist.',
  },
  {
    id: 'wisdom-15',
    quote: 'While we teach, we learn.',
    author: 'Seneca',
    role: 'Philosopher & Essayist',
    theme: 'Deep Understanding',
    studyNote: 'Try explaining your solution path out loud in one clear sentence after each check.',
  },
  {
    id: 'wisdom-16',
    quote: 'Like what you do, and then you will do your best.',
    author: 'Katherine Johnson',
    role: 'NASA Orbital Mathematician',
    theme: 'Growth Mindset',
    studyNote: 'Find the visual puzzle inside each problem and let curiosity drive your accuracy.',
  },
  {
    id: 'wisdom-17',
    quote: 'Wisdom begins in wonder.',
    author: 'Socrates',
    role: 'Classical Greek Philosopher',
    theme: 'Curiosity',
    studyNote: 'Notice what surprises you when a force, angle, or percentage changes unexpectedly.',
  },
  {
    id: 'wisdom-18',
    quote: 'Education is the most powerful weapon which you can use to change the world.',
    author: 'Nelson Mandela',
    role: 'Statesman & Nobel Laureate',
    theme: 'Persistence',
    studyNote: 'Every disciplined study session strengthens your ability to solve real-world problems.',
  },
  {
    id: 'wisdom-19',
    quote: 'Learning gives creativity, creativity leads to thinking, thinking provides knowledge, knowledge makes you great.',
    author: 'A. P. J. Abdul Kalam',
    role: 'Aerospace Scientist & Educator',
    theme: 'Growth Mindset',
    studyNote: 'Connect ideas between math, science, and geography to see the bigger picture.',
  },
  {
    id: 'wisdom-20',
    quote: 'You cannot teach a man anything; you can only help him find it within himself.',
    author: 'Galileo Galilei',
    role: 'Astronomer & Physicist',
    theme: 'Deep Understanding',
    studyNote: 'Working through a problem yourself before checking hints builds durable recall.',
  },
  {
    id: 'wisdom-21',
    quote: 'If I have seen further, it is by standing on the shoulders of giants.',
    author: 'Isaac Newton',
    role: 'Mathematician & Physicist',
    theme: 'Curiosity',
    studyNote: 'Mastering classic rules unlocks faster, cleaner ways to solve unfamiliar questions.',
  },
  {
    id: 'wisdom-22',
    quote: 'One child, one teacher, one book, one pen can change the world.',
    author: 'Malala Yousafzai',
    role: 'Education Advocate & Nobel Laureate',
    theme: 'Persistence',
    studyNote: 'Consistent daily habits with simple tools outlast bursts of last-minute cramming.',
  },
  {
    id: 'wisdom-23',
    quote: 'Knowledge itself is power.',
    author: 'Francis Bacon',
    role: 'Philosopher & Scientist',
    theme: 'Deep Understanding',
    studyNote: 'Knowing how to check units and proportions protects you from common trap answers.',
  },
  {
    id: 'wisdom-24',
    quote: 'Don’t limit a child to your own learning, for he was born in another time.',
    author: 'Rabindranath Tagore',
    role: 'Poet & Educational Reformer',
    theme: 'Growth Mindset',
    studyNote: 'Explore multiple ways to visualize a question until one model clicks effortlessly.',
  },
];

const MS_PER_DAY = 86_400_000;

export function getLocalCalendarDayKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalDaySerial(date: Date = new Date()): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / MS_PER_DAY
  );
}

export function getDailyWisdomIndex(
  date: Date = new Date(),
  total: number = DAILY_WISDOM_QUOTES.length
): number {
  if (total <= 0) return 0;
  const serial = getLocalDaySerial(date);
  return ((serial % total) + total) % total;
}

export function getTimeUntilNextWisdomLabel(date: Date = new Date()): string {
  const nextMidnight = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + 1,
    0,
    0,
    0,
    0
  );
  const remainingMinutes = Math.max(
    1,
    Math.ceil((nextMidnight.getTime() - date.getTime()) / 60_000)
  );
  const hours = Math.floor(remainingMinutes / 60);
  const minutes = remainingMinutes % 60;
  if (hours > 0 && minutes > 0) {
    return `Next quote in ${hours}h ${minutes}m`;
  }
  if (hours > 0) {
    return `Next quote in ${hours}h`;
  }
  return `Next quote in ${minutes}m`;
}

export function getDailyWisdomSnapshot(date: Date = new Date()): DailyWisdomSnapshot {
  const totalQuotes = DAILY_WISDOM_QUOTES.length;
  const index = getDailyWisdomIndex(date, totalQuotes);
  const quote = DAILY_WISDOM_QUOTES[index];
  const dateLabel = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return {
    quote,
    dayNumber: index + 1,
    totalQuotes,
    dateKey: getLocalCalendarDayKey(date),
    dateLabel,
    nextChangeLabel: getTimeUntilNextWisdomLabel(date),
  };
}
