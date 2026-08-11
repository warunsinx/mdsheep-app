import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("desktop supports live editing, persistence, and accessible UI", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "mobile", "desktop behavior");
  const editor = page.getByLabel("Markdown editor");
  await expect(page.getByLabel("Mermaid diagram")).toBeVisible({ timeout: 10_000 });
  await expect(page.getByLabel("Mermaid diagram").locator("svg text").filter({ hasText: "Write Markdown" })).toBeVisible();
  await editor.fill("```mermaid\nthis is not valid mermaid\n```");
  await expect(page.getByLabel("Rendered preview").getByRole("alert")).toContainText("Unable to render diagram", { timeout: 10_000 });
  await editor.fill("# Playwright draft\n\n**Live** preview");
  await expect(page.getByRole("heading", { name: "Playwright draft" })).toBeVisible();
  await expect(page.getByLabel("Rendered preview")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Saved locally", { timeout: 1500 });
  await page.reload();
  await expect(editor).toHaveValue(/Playwright draft/);
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((v) => ["critical", "serious"].includes(v.impact || ""))).toEqual([]);
});

test("mobile defaults to edit and preserves content across view switches", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "mobile behavior");
  const editor = page.getByLabel("Markdown editor");
  await expect(editor).toBeVisible();
  const fontSize = await editor.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
  expect(fontSize).toBeGreaterThanOrEqual(16);
  await editor.fill("## Mobile thought");
  await page.getByRole("tab", { name: "Preview" }).click();
  await expect(editor).toBeHidden();
  await expect(page.getByRole("heading", { name: "Mobile thought" })).toBeVisible();
  await page.getByRole("tab", { name: "Edit" }).click();
  await expect(editor).toHaveValue("## Mobile thought");
});
