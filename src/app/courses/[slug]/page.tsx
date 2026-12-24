import type { Metadata } from "next";
import { CourseView } from "@/components/course/CourseView";
import { getCurrentCourse } from "@/lib/courses";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getCurrentCourse()).title };
}

export default async function CoursePage() {
  return <CourseView course={await getCurrentCourse()} />;
}
