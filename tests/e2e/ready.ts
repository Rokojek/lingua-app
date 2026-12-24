import type { Page } from "@playwright/test";

/** The page is visible a moment before it reacts to clicks. React marks what is ready. */
export const ready = (page: Page) =>
  page.waitForFunction(() => {
    const main = document.querySelector("main");
    return main && Object.keys(main).some((key) => key.startsWith("__reactFiber"));
  });
