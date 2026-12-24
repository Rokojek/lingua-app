import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import {
  Document,
  documentMetadata,
  documentViewport,
} from "@/components/layout/Document";
import { RememberCourse } from "@/components/layout/RememberCourse";
import { courses } from "@/config/courses";
import { getCourseBySlug } from "@/lib/courses";

export const generateMetadata = documentMetadata;
export const viewport = documentViewport;
export const dynamicParams = false;

export const generateStaticParams = () =>
  courses.filter(({ hidden }) => !hidden).map(({ slug }) => ({ slug }));

export default async function CourseLayout({
  params,
  children,
}: LayoutProps<"/courses/[slug]">) {
  const course = await getCourseBySlug((await params).slug);
  if (!course) notFound();
  return (
    <Document>
      <RememberCourse slug={course.slug} />
      <AppShell course={course}>{children}</AppShell>
    </Document>
  );
}
