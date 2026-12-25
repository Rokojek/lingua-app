import { expect, test } from "@playwright/test";
import { ready } from "./ready";

test("a learner goes from the map through the words to practice", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Chorwacki" })).toBeVisible();
  await page.getByRole("link", { name: /^W domu/ }).click();

  await expect(page.getByRole("heading", { name: "kuća" })).toBeVisible();
  await expect(page.getByText("Nie kuchnia!")).toBeVisible();
  await ready(page);
  const recording = page.waitForResponse((response) => response.url().endsWith(".mp3"));
  await page.getByRole("button", { name: "Odtwórz: kuća" }).click();
  expect((await recording).ok()).toBe(true);

  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByRole("heading", { name: "vrata" })).toBeVisible();
  await page.getByRole("button", { name: "Poprzednie słowo" }).click();
  await expect(page.getByRole("heading", { name: "kuća" })).toBeVisible();

  for (let word = 0; word < 7; word++) {
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  await expect(page.getByRole("heading", { name: "Jeden, jedna, jedno" })).toBeVisible();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByText("Vrata su otvorena.")).toBeVisible();
  await page.getByRole("link", { name: "Ćwicz" }).click();
  await expect(page.getByRole("button", { name: "Sprawdź" })).toBeVisible();
});

test("a grammar rule can be read and practiced from the menu", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Gramatyka", exact: true }).first().click();
  await page.getByRole("link", { name: /^Jestem, jesteś, jest/ }).click();
  await expect(page.getByRole("cell", { name: "sam", exact: true })).toBeVisible();
  await ready(page);
  await page.getByRole("button", { name: "Ćwicz" }).click();
  await expect(page.getByText("Wybierz pasującą formę")).toBeVisible();

  // The rule comes back when the answer is wrong.
  await page.getByRole("button", { name: "Nie wiem" }).click();
  await expect(page.getByRole("status")).toContainText("Ja sam, ti si, on je, ona je.");
});

test("the map links to the grammar of a unit", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Gramatyka: Jedzenie i picie" }).click();
  await expect(page.getByText("Kawa, kawę: kava, kavu")).toBeVisible();
});

test("sources are reachable from the settings and show licenses", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Ustawienia", exact: true }).click();
  await page.getByRole("link", { name: "Źródła i licencje" }).click();
  await expect(page.getByRole("heading", { name: "Źródła i licencje" })).toBeVisible();
  await expect(page.getByRole("link", { name: "CC BY 2.0 FR" }).first()).toBeVisible();
});

for (const path of [
  "/courses/nope",
  "/courses/hr-from-pl/nope",
  "/courses/hr-from-pl/food-and-drink/99",
  "/courses/hr-from-pl/food-and-drink/99/grammar",
]) {
  test(`${path} shows the not found page`, async ({ page }) => {
    await page.goto(`.${path}`);
    await expect(page.getByText("Nie ma takiej strony")).toBeVisible();
  });
}

for (const path of [
  "/courses/hr-from-pl",
  "/courses/hr-from-pl/food-and-drink",
  "/courses/hr-from-pl/food-and-drink/4",
  "/courses/hr-from-en/family-and-home/1",
  "/courses/es-from-pl/food-and-drink/1",
  "/courses/hr-from-pl/family-and-home/4/practice",
  "/courses/hr-from-pl/family-and-home/3/grammar",
  "/courses/hr-from-pl/grammar",
  "/courses/hr-from-pl/speaking",
  "/courses/hr-from-pl/meeting-people/2/speaking",
  "/courses/hr-from-pl/placement",
  "/courses/hr-from-pl/settings",
  "/courses/hr-from-pl/sources",
  "/styleguide",
]) {
  test(`${path} loads without errors or sideways scrolling`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const response = await page.goto(`.${path}`);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
