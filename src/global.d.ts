import type messages from "../messages/en.json";

// Makes message keys type-checked: a typo in t("...") fails the build.
declare module "next-intl" {
  interface AppConfig {
    Messages: typeof messages;
  }
}
