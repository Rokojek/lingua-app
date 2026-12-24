import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Badge, Card, Heading, Stack, Text } from "@/components/ui";
import { getPhotoCredits, getSentenceCredits, getSources } from "@/lib/sources";

const linkClass = "text-primary underline underline-offset-4 hover:text-primary-hover";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getTranslations("sources"))("title") };
}

export default async function SourcesPage() {
  const t = await getTranslations("sources");
  const [sources, credits, photos] = await Promise.all([
    getSources(),
    getSentenceCredits(),
    getPhotoCredits(),
  ]);

  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Heading level={1} size="display">
          {t("title")}
        </Heading>
        <Text muted>{t("intro")}</Text>
      </Stack>
      <ul className="grid gap-md md:grid-cols-2">
        {sources.map((source) => {
          const usage = [
            source.words > 0 && t("words", { count: source.words }),
            source.sentences > 0 && t("sentences", { count: source.sentences }),
            source.assets > 0 && t("assets", { count: source.assets }),
          ].filter((label) => label !== false);

          return (
            <li key={source.id}>
              <Card className="h-full">
                <Stack gap="sm">
                  <Heading level={2} size="heading">
                    <a href={source.url} className={linkClass}>
                      {source.name}
                    </a>
                  </Heading>
                  <Text>{source.attribution}</Text>
                  <Text size="small">
                    {t("license")}:{" "}
                    <a href={source.licenseUrl} className={linkClass}>
                      {source.license}
                    </a>
                  </Text>
                  <Stack direction="row" gap="xs">
                    {usage.length === 0 && <Badge>{t("unused")}</Badge>}
                    {usage.map((label) => (
                      <Badge key={label} tone="primary">
                        {label}
                      </Badge>
                    ))}
                  </Stack>
                </Stack>
              </Card>
            </li>
          );
        })}
      </ul>
      {photos.length > 0 && (
        <details>
          <summary className="min-h-control cursor-pointer text-heading font-bold">
            {t("photosTitle")}
          </summary>
          <ul className="grid gap-xs">
            {photos.map(({ id, author, authorUrl, originalUrl, lexeme, source }) => (
              <li key={id} className="text-small">
                <a href={originalUrl} lang={lexeme?.languageCode} className={linkClass}>
                  {lexeme?.lemma}
                </a>{" "}
                <a href={authorUrl ?? originalUrl} className={linkClass}>
                  {t("sentenceAuthor", { author })}
                </a>{" "}
                ({source.name})
              </li>
            ))}
          </ul>
        </details>
      )}
      {credits.length > 0 && (
        <details>
          <summary className="min-h-control cursor-pointer text-heading font-bold">
            {t("sentencesTitle")}
          </summary>
          <ul className="grid gap-xs">
            {credits.map(({ id, text, author, externalId, languageCode }) => (
              <li key={id} className="text-small">
                <a
                  href={`https://tatoeba.org/sentences/show/${externalId}`}
                  lang={languageCode}
                  className={linkClass}
                >
                  {text}
                </a>{" "}
                {author && t("sentenceAuthor", { author })}
              </li>
            ))}
          </ul>
        </details>
      )}
    </Stack>
  );
}
