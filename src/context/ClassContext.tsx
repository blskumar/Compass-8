import { createContext, ReactNode, useCallback, useContext, useState } from 'react';
import { ClassTrackId, GradeLevel } from '../types/aptitude';
import { GRADE_LEVELS } from '../data/syllabusCatalog';

const CLASS_TRACK_STORAGE_KEY = 'scholarquest_active_class_v1';
const COMBINED_GRADES_STORAGE_KEY = 'scholarquest_combined_grades_v1';

interface ClassContextValue {
  activeClass: ClassTrackId;
  setActiveClass: (track: ClassTrackId) => void;
  combinedGrades: GradeLevel[];
  toggleCombinedGrade: (grade: GradeLevel) => void;
  setCombinedGrades: (grades: GradeLevel[]) => void;
}

const ClassContext = createContext<ClassContextValue | null>(null);

function loadStoredClassTrack(): ClassTrackId {
  if (typeof window === 'undefined') return 'class8';
  try {
    const raw = window.localStorage.getItem(CLASS_TRACK_STORAGE_KEY);
    if (
      raw === 'class6' ||
      raw === 'class7' ||
      raw === 'class8' ||
      raw === 'class9' ||
      raw === 'class10' ||
      raw === 'combined'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'class8';
}

function loadStoredCombinedGrades(): GradeLevel[] {
  if (typeof window === 'undefined') return [...GRADE_LEVELS];
  try {
    const raw = window.localStorage.getItem(COMBINED_GRADES_STORAGE_KEY);
    if (!raw) return [...GRADE_LEVELS];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (g): g is GradeLevel => g === 6 || g === 7 || g === 8 || g === 9 || g === 10
      );
      if (valid.length > 0) return Array.from(new Set(valid)).sort((a, b) => a - b);
    }
  } catch {
    // Ignore storage read errors
  }
  return [...GRADE_LEVELS];
}

export function ClassProvider({ children }: { children: ReactNode }) {
  const [activeClass, setActiveClassState] = useState<ClassTrackId>(() => loadStoredClassTrack());
  const [combinedGrades, setCombinedGradesState] = useState<GradeLevel[]>(() =>
    loadStoredCombinedGrades()
  );

  const setActiveClass = useCallback((track: ClassTrackId) => {
    setActiveClassState(track);
    try {
      window.localStorage.setItem(CLASS_TRACK_STORAGE_KEY, track);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const setCombinedGrades = useCallback((grades: GradeLevel[]) => {
    const normalized = Array.from(
      new Set(grades.filter((g): g is GradeLevel => g === 6 || g === 7 || g === 8 || g === 9 || g === 10))
    ).sort((a, b) => a - b);
    const finalList = normalized.length > 0 ? normalized : [...GRADE_LEVELS];
    setCombinedGradesState(finalList);
    try {
      window.localStorage.setItem(COMBINED_GRADES_STORAGE_KEY, JSON.stringify(finalList));
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const toggleCombinedGrade = useCallback(
    (grade: GradeLevel) => {
      setCombinedGradesState((prev) => {
        const exists = prev.includes(grade);
        if (exists && prev.length === 1) {
          // Always retain at least one active grade in the combined class
          return prev;
        }
        const next = exists
          ? prev.filter((g) => g !== grade)
          : [...prev, grade].sort((a, b) => a - b);
        try {
          window.localStorage.setItem(COMBINED_GRADES_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    },
    []
  );

  return (
    <ClassContext.Provider
      value={{
        activeClass,
        setActiveClass,
        combinedGrades,
        toggleCombinedGrade,
        setCombinedGrades,
      }}
    >
      {children}
    </ClassContext.Provider>
  );
}

export function useClassTrack(): ClassContextValue {
  const ctx = useContext(ClassContext);
  if (!ctx) {
    return {
      activeClass: 'class8',
      setActiveClass: () => {},
      combinedGrades: [...GRADE_LEVELS],
      toggleCombinedGrade: () => {},
      setCombinedGrades: () => {},
    };
  }
  return ctx;
}
