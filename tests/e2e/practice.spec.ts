import { expect, test, type Page } from "@playwright/test";

const practiceUrl = "./courses/hr-from-pl/food-and-drink/1/practice";
const words = (text: string) => text.toLowerCase().match(/\p{L}+/gu) ?? [];
const status = (page: Page) => page.getByRole("status");
const question = (page: Page) => page.locator("main form").innerText();

async function answer(page: Page, solution: string) {
  const field = page.getByLabel("Twoja odpowiedź");
  const tiles = page.getByRole("group", { name: "Dostępne słowa" });
  if (await field.isVisible()) {
    await field.fill(solution);
  } else if (await tiles.isVisible()) {
    for (const word of words(solution)) {
      await tiles.getByRole("button", { name: word, exact: true }).first().click();
    }
  } else if (await page.getByRole("img", { name: "Zdjęcie 1" }).isVisible()) {
    await page.locator(`main form button:has(img[src="${solution}"])`).click();
  } else {
    await page.getByRole("button", { name: solution, exact: true }).click();
  }
  await page.getByRole("button", { name: "Sprawdź" }).click();
}

test("a whole session: wrong answers come back until they are right", async ({
  page,
}) => {
  await page.goto(practiceUrl);
  const solutions = new Map<string, string>();

  // First round: learn every answer from "I don't know". Second round: use them.
  while (!(await page.getByText("Lekcja przećwiczona!").isVisible())) {
    const quiet = page.getByRole("button", { name: "Nie mogę teraz mówić" });
    if (await quiet.isVisible()) {
      await quiet.click();
      continue;
    }
    const asked = await question(page);
    const known = solutions.get(asked);
    if (known) {
      await answer(page, known);
      await expect(status(page)).toContainText("Dobrze!");
    } else {
      await page.getByRole("button", { name: "Nie wiem" }).click();
      // For photos the answer is the address of the one marked as right.
      const photo = page.locator("main form button.border-success img");
      solutions.set(
        asked,
        (await photo.isVisible())
          ? (await photo.getAttribute("src"))!
          : await status(page).locator("strong").innerText(),
      );
    }
    await page.getByRole("button", { name: "Dalej" }).click();
  }

  expect(solutions.size).toBe(16); // 7 words, 3 grammar questions and 6 sentences
  await expect(page.getByText("0 z 16 dobrze za pierwszym razem")).toBeVisible();
  await page.getByRole("button", { name: "Ćwicz jeszcze raz" }).click();
  await expect(page.getByRole("button", { name: "Nie wiem" })).toBeVisible();

  await page.goto("./");
  await expect(page.getByRole("link", { name: "Przy stole (ukończona)" })).toBeVisible();
});

test("a disputed answer is saved and the session goes on", async ({ page }) => {
  await page.goto(practiceUrl);
  while (!(await page.getByLabel("Twoja odpowiedź").isVisible())) {
    await page.getByRole("button", { name: "Nie wiem" }).click();
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  const asked = await page.getByRole("heading", { level: 2 }).innerText();
  await answer(page, "ništa");
  await expect(status(page)).toContainText("Nie tym razem");

  await page.getByRole("button", { name: "Moja odpowiedź też była dobra" }).click();
  await expect(page.getByText("Zapisane. Wyślesz to w Ustawieniach.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toHaveText(asked);

  // Enter continues, because the button gets focus after checking.
  await page.getByRole("button", { name: "Dalej" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 2 })).not.toHaveText(asked);

  await page.goto("./courses/hr-from-pl/settings");
  await expect(page.getByText("Zgłoszone odpowiedzi: 1")).toBeVisible();
  await page.getByRole("button", { name: "Usuń" }).click();
  await expect(page.getByText("Zgłoszone odpowiedzi")).toBeHidden();
});

test("letter buttons insert at the cursor", async ({ page }) => {
  await page.goto(practiceUrl);
  while (!(await page.getByLabel("Twoja odpowiedź").isVisible())) {
    await page.getByRole("button", { name: "Nie wiem" }).click();
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  const field = page.getByLabel("Twoja odpowiedź");
  await field.fill("aj");
  await field.press("Home");
  await page.getByRole("button", { name: "Wstaw č" }).click();
  await expect(field).toHaveValue("čaj");
});

test("photos: every option loads and the lesson shows them next to words", async ({
  page,
}) => {
  const loaded = (images: HTMLImageElement[]) =>
    images.every((image) => image.complete && image.naturalWidth === 480);

  await page.goto(practiceUrl);
  await expect(page.getByText("Wybierz zdjęcie")).toBeVisible();
  const options = page.getByRole("img", { name: /^Zdjęcie \d$/ });
  await expect(options).toHaveCount(4);
  await expect.poll(() => options.evaluateAll(loaded as never)).toBe(true);

  await page.goto("./courses/hr-from-pl/food-and-drink/1");
  for (let step = 0; step < 8; step++) {
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  const photos = page.locator("main li img");
  await expect(photos).toHaveCount(7);
  await photos.last().scrollIntoViewIfNeeded();
  await expect.poll(() => photos.evaluateAll(loaded as never)).toBe(true);
});
