import { slug } from "next/root-params";
import { getRequestConfig } from "next-intl/server";
import { courses, defaultCourseSlug } from "@/config/courses";

/** The interface speaks the base language of the course in the address. */
export default getRequestConfig(async () => {
  const courseSlug = (await slug()) ?? defaultCourseSlug;
  const locale = courses.find((course) => course.slug === courseSlug)?.base ?? "pl";
  return {
    locale,
    timeZone: "Europe/Warsaw",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
