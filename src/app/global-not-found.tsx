import { getTranslations } from "next-intl/server";
import { Mascot } from "@/components/art/Mascot";
import {
  Document,
  documentMetadata,
  documentViewport,
} from "@/components/layout/Document";
import { ButtonLink, EmptyState } from "@/components/ui";

export const generateMetadata = documentMetadata;
export const viewport = documentViewport;

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <Document>
      <main className="mx-auto max-w-page px-md py-xl">
        <EmptyState
          icon={<Mascot mood="think" className="w-28" />}
          title={t("title")}
          description={t("description")}
          action={<ButtonLink href="/">{t("action")}</ButtonLink>}
        />
      </main>
    </Document>
  );
}
