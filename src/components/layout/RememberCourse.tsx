"use client";

import { useEffect } from "react";
import { updateLearner } from "@/lib/learner";

/** The course on the screen opens again next time. */
export function RememberCourse({ slug }: { slug: string }) {
  useEffect(() => updateLearner({ course: slug }), [slug]);
  return null;
}
