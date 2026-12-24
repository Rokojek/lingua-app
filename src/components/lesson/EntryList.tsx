import { getLocale, getTranslations } from "next-intl/server";
import { Card, Photo, Text } from "@/components/ui";
import type { LessonEntry } from "@/lib/lessons";
import { PlayButton } from "./PlayButton";

type EntryListProps = { entries: LessonEntry[]; language: string; columns?: boolean };

/** Words or sentences with a play button and a translation. */
export async function EntryList({ entries, language, columns }: EntryListProps) {
  const t = await getTranslations("lesson");
  const locale = await getLocale();

  return (
    <ul className={columns ? "grid gap-sm md:grid-cols-2" : "grid gap-sm"}>
      {entries.map(({ id, text, translation, audioUrl, imageUrl }) => (
        <li key={id}>
          <Card className="flex h-full items-center gap-md py-md">
            {audioUrl && <PlayButton url={audioUrl} label={t("play", { text })} />}
            <div className="min-w-0 flex-1">
              <p>
                <span lang={language} className="text-heading font-bold">
                  {text}
                </span>
              </p>
              <Text muted lang={locale}>
                {translation}
              </Text>
            </div>
            {imageUrl && <Photo src={imageUrl} alt="" className="w-24 shrink-0" />}
          </Card>
        </li>
      ))}
    </ul>
  );
}
