import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SpeakingOverview } from "@/components/speaking/SpeakingOverview";
import { Heading } from "@/components/ui";
import { getCurrentCourse } from "@/lib/courses";
import { getSentencesToSay } from "@/lib/speaking";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("speaking"))("title") };
}

export default async function SpeakingPage() {
  const t = await getTranslations("speaking");
  const course = await getCurrentCourse();

  return (
    <div className="mx-auto flex max-w-prose flex-col gap-lg">
      <Heading level={1} size="display">
        {t("title")}
      </Heading>
      <SpeakingOverview
        units={await getSentencesToSay(course)}
        language={course.pair.targetCode}
      />
    </div>
  );
}
