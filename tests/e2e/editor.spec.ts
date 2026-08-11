import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const isMobileProject = (projectName: string) => projectName.startsWith("mobile-");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("desktop supports live editing, persistence, and accessible UI", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "desktop behavior");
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
  test.skip(!isMobileProject(testInfo.project.name), "mobile behavior");
  const editor = page.getByLabel("Markdown editor");
  await expect(editor).toBeVisible();
  const fontSize = await editor.evaluate((element) =>
    Number.parseFloat(getComputedStyle(element).fontSize),
  );
  expect(fontSize).toBeGreaterThanOrEqual(16);
  await editor.fill("## Mobile thought");
  await editor.focus();
  await page.getByRole("tab", { name: "Preview" }).tap();
  await expect(editor).toBeHidden();
  await expect(page.getByRole("heading", { name: "Mobile thought" })).toBeVisible();
  await page.getByRole("tab", { name: "Edit" }).click();
  await expect(editor).toHaveValue("## Mobile thought");
});

test("opens a selected local Markdown file on desktop and mobile", async ({ page }, testInfo) => {
  const exactMarkdown = "# Opened file\n\nExact trailing space  \n";
  const editor = page.getByLabel("Markdown editor");

  if (isMobileProject(testInfo.project.name)) {
    await page.getByRole("tab", { name: "Preview" }).click();
    await expect(editor).toBeHidden();
  }

  const chooserPromise = page.waitForEvent("filechooser");
  const openAction = page.getByRole("button", { name: "Open Markdown file" });
  if (isMobileProject(testInfo.project.name)) {
    await openAction.tap();
  } else {
    await openAction.click();
  }
  const chooser = await chooserPromise;
  await chooser.setFiles({
    name: "local.markdown",
    mimeType: "text/markdown",
    buffer: Buffer.from(exactMarkdown),
  });

  await expect(editor).toHaveValue(exactMarkdown);
  await expect.poll(() => page.evaluate(() => {
    const saved = localStorage.getItem("md-editor:content:v1");
    return saved ? JSON.parse(saved).content : null;
  })).toBe(exactMarkdown);
  await expect(page.getByRole("status")).toContainText("Saved locally", { timeout: 1500 });
  if (isMobileProject(testInfo.project.name)) {
    await expect(page.getByRole("tab", { name: "Edit" })).toHaveAttribute("aria-selected", "true");
    await expect(editor).toBeVisible();
    await page.getByRole("tab", { name: "Preview" }).click();
  }
  await expect(page.getByRole("heading", { name: "Opened file" })).toBeVisible();
});
