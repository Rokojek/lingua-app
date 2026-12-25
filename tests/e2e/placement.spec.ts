import { expect, test, type Page } from "@playwright/test";
import { ready } from "./ready";

const question = "Od czego zaczynamy?";

async function giveUpUntilResult(page: Page) {
  const result = page.getByRole("heading", { name: /^Zacznij od działu/ });
  while (!(await result.isVisible())) {
    await page.getByRole("button", { name: "Nie wiem" }).click();
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  return result;
}

test("a beginner skips the test and is not asked again", async ({ page }) => {
  await page.goto("./courses/hr-from-pl");
  await expect(page.getByText(question)).toBeVisible();
  await page.getByRole("button", { name: "Zaczynam od zera" }).click();
  await expect(page.getByText(question)).toBeHidden();
  await page.reload();
  await ready(page);
  await expect(page.getByText(question)).toBeHidden();
});

test("the test can be left and taken later from the settings", async ({ page }) => {
  await page.goto("./courses/hr-from-pl");
  await page.getByRole("link", { name: "Sprawdź mój poziom" }).click();
  await page.getByRole("button", { name: "Zaczynamy" }).click();
  await expect(page.getByRole("button", { name: "Nie wiem" })).toBeVisible();
  await page.getByRole("link", { name: "Przerwij test" }).click();
  await expect(page.getByText(question)).toBeVisible();

  await page.goto("./courses/hr-from-pl/settings");
  await page.getByRole("link", { name: "Sprawdź mój poziom" }).click();
  await page.getByRole("button", { name: "Zaczynamy" }).click();
  await expect(await giveUpUntilResult(page)).toContainText("działu 1:");
  await expect(page.getByRole("link", { name: "Przerwij test" })).toBeHidden();
  await page.getByRole("link", { name: "Zobacz mapę" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Chorwacki" })).toBeVisible();
  await expect(page.getByText(question)).toBeHidden();
});

test("the map starts after the known units", async ({ page }) => {
  await page.goto("./courses/hr-from-pl");
  await page.evaluate(() =>
    localStorage.setItem(
      "lingua-app",
      JSON.stringify({ known: { "hr-from-pl": "food-and-drink" } }),
    ),
  );
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Przy stole (znasz to z testu)" }),
  ).toBeVisible();
  await expect(page.locator('[aria-current="step"]')).toHaveAttribute(
    "href",
    /family-and-home\/1/,
  );
  await page.getByRole("link", { name: /^Dalej: / }).click();
  await expect(page).toHaveURL(/family-and-home\/1/);
});
