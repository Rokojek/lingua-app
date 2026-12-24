import { expect, test, type Page } from "@playwright/test";
import { ready } from "./ready";

/** Replaces the browser's speech recognition: every start() takes the next result. */
async function pretendToSpeak(page: Page, results: (string | { error: string })[]) {
  await page.addInitScript((queue) => {
    class FakeRecognition {
      lang = "";
      onresult?: (event: unknown) => void;
      onerror?: (event: unknown) => void;
      onend?: () => void;
      start() {
        (window as unknown as { spokenIn: string }).spokenIn = this.lang;
        const next = queue.shift() ?? { error: "no-speech" };
        setTimeout(() => {
          if (typeof next === "string") {
            this.onresult?.({ results: [[{ transcript: next }]] });
          } else this.onerror?.(next);
          this.onend?.();
        }, 50);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, {
      SpeechRecognition: FakeRecognition,
      webkitSpeechRecognition: FakeRecognition,
    });
  }, results);
}

/** Skips the written exercises. They come back, so they are answered on the way. */
async function goToSpeaking(page: Page) {
  await page.goto("./courses/hr-from-pl/meeting-people/2/practice");
  const speak = page.getByRole("button", { name: "Mów", exact: true });
  while (!(await speak.isVisible())) {
    await page.getByRole("button", { name: "Nie wiem" }).click();
    await page.getByRole("button", { name: "Dalej" }).click();
  }
  return speak;
}

test("the learner sees which words were heard and can try again", async ({ page }) => {
  await pretendToSpeak(page, ["xyz", { error: "no-speech" }]);
  const speak = await goToSpeaking(page);
  await speak.click();
  await expect(page.getByText("Prawie! Powtórz słowa z krzyżykiem.")).toBeVisible();
  await expect(page.getByLabel("do powtórzenia").first()).toBeVisible();
  expect(await page.evaluate("spokenIn")).toBe("hr-HR");

  await page.getByRole("button", { name: "Powiedz jeszcze raz" }).click();
  await expect(page.getByText("Nic nie słyszę.")).toBeVisible();
});

test("a reply with the learner's own name is right", async ({ page }) => {
  // One sentence is repeated first, then the mascot asks for the name.
  await pretendToSpeak(page, ["xyz", "zovem se Marko"]);
  const speak = await goToSpeaking(page);
  await speak.click();
  await page.getByRole("button", { name: "Idę dalej" }).click();

  await expect(page.getByText("Kako se zoveš?")).toBeVisible();
  await expect(page.getByText("Możesz powiedzieć własne słowo")).toBeVisible();
  await speak.click();
  await expect(page.getByText("Brawo, dobrze to słychać!")).toBeVisible();
  await page.getByRole("button", { name: "Dalej" }).click();
  await expect(page.getByText("Tko je to?")).toBeVisible();
});

test("a blocked microphone is explained and speaking can be skipped", async ({
  page,
}) => {
  await pretendToSpeak(page, [{ error: "not-allowed" }]);
  const speak = await goToSpeaking(page);
  await speak.click();
  await expect(page.getByText("Nie mam dostępu do mikrofonu.")).toBeVisible();
  await page.getByRole("button", { name: "Nie mogę teraz mówić" }).click();
  await expect(speak).toBeHidden();
});

test("the speaking page remembers sentences that were said well", async ({ page }) => {
  const lesson = "Kto to jest?";
  await page.goto("./");
  await page.getByRole("link", { name: "Mówienie", exact: true }).click();
  const link = page.getByRole("link", { name: lesson });
  await expect(link).toContainText("0 z 6");
  await link.click();

  await page.waitForURL(/2\/speaking\/$/);
  await ready(page);
  // Say exactly what is on the screen.
  await page.evaluate(() => {
    class Echo {
      onresult?: (event: unknown) => void;
      start() {
        const transcript = document.querySelector("h2")?.textContent;
        setTimeout(() => this.onresult?.({ results: [[{ transcript }]] }), 50);
      }
      stop() {}
      abort() {}
    }
    Object.assign(window, { SpeechRecognition: Echo, webkitSpeechRecognition: Echo });
  });
  await page.getByRole("button", { name: "Mów", exact: true }).click();
  await expect(page.getByText("Brawo, dobrze to słychać!")).toBeVisible();
  await page.getByRole("button", { name: "Dalej" }).click();
  await page.getByRole("button", { name: "Pomiń to zdanie" }).click();

  await page.getByRole("link", { name: "Wszystkie lekcje mówienia" }).click();
  await expect(page.getByRole("link", { name: lesson })).toContainText("1 z 6");
  await expect(page.getByRole("link", { name: "Mów dalej" })).toBeVisible();
});

test("the result is not hidden under the buttons on a small phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await pretendToSpeak(page, ["xyz"]);
  await page.goto("./courses/hr-from-pl/meeting-people/2/speaking");
  await ready(page);
  await page.getByRole("button", { name: "Mów", exact: true }).click();
  const lastWord = page.getByLabel("do powtórzenia").last();
  await expect(lastWord).toBeVisible();
  const word = await lastWord.boundingBox();
  const button = await page
    .getByRole("button", { name: "Powiedz jeszcze raz" })
    .boundingBox();
  expect(word!.y + word!.height).toBeLessThanOrEqual(button!.y);
});
