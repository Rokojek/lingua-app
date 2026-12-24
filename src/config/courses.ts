export type CourseConfig = {
  slug: string;
  base: string;
  target: string;
  /** Written in the base language. */
  title: string;
  description: string;
  /** Kept in the database, but not offered to learners. */
  hidden?: boolean;
};

export const courses: CourseConfig[] = [
  {
    slug: "hr-from-pl",
    base: "pl",
    target: "hr",
    title: "Chorwacki",
    description: "Chorwacki od pierwszych słów, krok po kroku.",
  },
  {
    slug: "hr-from-en",
    base: "en",
    target: "hr",
    title: "Croatian",
    description: "Croatian from the first words, step by step.",
  },
  {
    slug: "es-from-en",
    base: "en",
    target: "es",
    title: "Spanish",
    description:
      "Learn Spanish from the first words, through listening, speaking and writing.",
  },
  {
    slug: "es-from-pl",
    base: "pl",
    target: "es",
    title: "Hiszpański",
    description: "Hiszpański od pierwszych słów: słuchanie, mówienie i pisanie.",
  },
];

/** Active after the first setup. The learner can switch in the settings. */
export const defaultCourseSlug = "hr-from-pl";
