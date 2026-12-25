import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlacementTest } from "@/components/placement/PlacementTest";
import { getLanguage } from "@/config/languages";
import { getCurrentCourse } from "@/lib/courses";
import { getPlacementUnits } from "@/lib/placement";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("placement"))("title") };
}

export default async function PlacementPage() {
  const t = await getTranslations("placement");
  const course = await getCurrentCourse();

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-md">
      <h1 className="sr-only">{t("title")}</h1>
      <PlacementTest
        course={course.slug}
        units={await getPlacementUnits(course)}
        language={getLanguage(course.pair.targetCode)}
      />
    </div>
  );
}
