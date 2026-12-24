import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { OfflineSupport } from "./OfflineSupport";
import "@/styles/globals.css";

// Change the app font here. latin-ext covers Polish and Croatian letters.
const appFont = Nunito({ variable: "--font-app", subsets: ["latin", "latin-ext"] });

export async function documentMetadata(): Promise<Metadata> {
  const t = await getTranslations("app");
  return {
    title: { default: t("name"), template: `%s | ${t("name")}` },
    description: t("description"),
    appleWebApp: { title: t("name") },
  };
}

export const documentViewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    // The same as --color-surface, the color of the header.
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1c2e40" },
  ],
};

/** The html of every page. Each course has its own language, so there are a few layouts. */
export async function Document({ children }: { children: ReactNode }) {
  return (
    <html lang={await getLocale()} className={appFont.variable}>
      <body className="antialiased">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <OfflineSupport />
      </body>
    </html>
  );
}
