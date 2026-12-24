import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("the whole app works without the internet", async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto("./courses/hr-from-pl/");
  // Ready only after every page, photo and recording has been downloaded.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((resolve) =>
        navigator.serviceWorker.addEventListener("controllerchange", resolve),
      );
    }
  });
  await context.setOffline(true);

  await page.goto("./");
  await page.getByRole("link", { name: /^W domu/ }).click();
  await expect(page.getByRole("heading", { name: "kuća" })).toBeVisible();
  const photo = page.locator("main img").first();
  await expect
    .poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth))
    .toBe(480);
  const recording = page.waitForResponse((response) => response.url().endsWith(".mp3"));
  await page.getByRole("button", { name: "Odtwórz: kuća" }).click();
  expect((await recording).ok()).toBe(true);

  await page.getByRole("link", { name: "Znam to, od razu ćwiczę" }).click();
  await expect(page.getByRole("button", { name: "Sprawdź" })).toBeVisible();
});
