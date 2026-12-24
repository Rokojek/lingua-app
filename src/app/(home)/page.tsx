"use client";

import { useEffect } from "react";
import { Mascot } from "@/components/art/Mascot";
import { courses, defaultCourseSlug } from "@/config/courses";
import { publicUrl } from "@/config/site";
import { readLearner } from "@/lib/learner";

/** Opens the course the learner used last. */
export default function HomePage() {
  useEffect(() => {
    const last = readLearner().course;
    const slug = courses.some((course) => course.slug === last)
      ? last
      : defaultCourseSlug;
    window.location.replace(publicUrl(`/courses/${slug}/`));
  }, []);

  return (
    <div className="flex min-h-[80dvh] flex-col items-center justify-center gap-md">
      <Mascot mood="happy" className="w-40" />
      <h1 className="text-heading font-extrabold">LinguaApp</h1>
    </div>
  );
}
