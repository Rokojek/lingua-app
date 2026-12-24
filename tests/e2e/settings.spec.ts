import { expect, test } from "@playwright/test";
import { ready } from "./ready";
import { voicesOf } from "../../src/config/voices";

test("switching languages changes the course and the interface, and back", async ({
  page,
}) => {
  await page.goto("./");
  await page.getByRole("link", { name: /^Zmień język/ }).click();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Croatian" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Food and drink" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await ready(page);

  // The app opens the last course next time.
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Croatian" })).toBeVisible();

  await page.getByRole("link", { name: /^Change language/ }).click();
  await page.getByRole("link", { name: "Polski", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Chorwacki" })).toBeVisible();

  await page.goto("./courses/hr-from-pl/settings");
  await page.getByRole("link", { name: "Hiszpański", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Hiszpański" })).toBeVisible();
  await page.getByRole("link", { name: /^Zmień język/ }).click();
  await page.getByRole("link", { name: "Chorwacki", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Chorwacki" })).toBeVisible();
});

test("the learner chooses who reads", async ({ page }) => {
  test.skip(voicesOf("hr").length < 2, "only one voice is recorded");
  const readBy = async () => {
    await page.goto("./courses/hr-from-pl/family-and-home/3");
    const recording = page.waitForRequest((request) => request.url().endsWith(".mp3"));
    await page.getByRole("button", { name: /^Odtwórz/ }).click();
    return (await recording).url();
  };
  await page.goto("./courses/hr-from-pl/settings");
  await page.getByRole("button", { name: "Mężczyzna" }).click();
  await expect(page.getByRole("button", { name: "Mężczyzna" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await readBy()).toContain("/hr/male/");
  await page.goto("./courses/hr-from-pl/settings");
  await page.getByRole("button", { name: "Kobieta" }).click();
  await expect(page.getByRole("button", { name: "Kobieta" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(await readBy()).toContain("/hr/female/");
});
