import { getTranslations } from "next-intl/server";
import { Flag } from "@/components/art/Flag";
import { CourseMap } from "@/components/map/CourseMap";
import { WhereToStart } from "@/components/placement/WhereToStart";
import { EmptyState, Heading, Stack } from "@/components/ui";
import type { CourseWithUnits } from "@/lib/courses";

export async function CourseView({ course }: { course: CourseWithUnits }) {
  const t = await getTranslations("course");

  return (
    <Stack gap="lg">
      <div className="mx-auto flex items-center gap-md">
        <Flag language={course.pair.targetCode} className="h-8 w-12" />
        <Heading level={1} size="display">
          {course.title}
        </Heading>
      </div>
      {course.units.length === 0 ? (
        <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
      ) : (
        <>
          <WhereToStart course={course.slug} />
          <CourseMap course={course} />
        </>
      )}
    </Stack>
  );
}
