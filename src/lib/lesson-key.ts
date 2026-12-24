/** Name of a lesson in the saved progress. */
export const lessonKey = (course: string, unit: string, position: number) =>
  `${course}/${unit}/${position}`;
