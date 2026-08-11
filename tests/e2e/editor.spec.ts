import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const isMobileProject = (projectName: string) => projectName.startsWith("mobile-");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("desktop drags the pane divider and restores the split after reload", async ({ page }, testInfo) => {
  test.skip(isMobileProject(testInfo.project.name), "desktop behavior");
  const separator = page.getByRole("separator", { name: "Resize editor and preview panes" });
  const editorPane = page.getByLabel("Markdown source");
  await expect(separator).toBeVisible();
  await expect(separator).toHaveAttribute("aria-valuenow", "50");

  const dividerBox = await separator.boundingBox();
  const layoutBox = await page.locator("main").boundingBox();
  expect(dividerBox).not.toBeNull();
  expect(layoutBox).not.toBeNull();
  await page.mouse.move(dividerBox!.x + dividerBox!.width / 2, dividerBox!.y + 80);
  await page.mouse.down();
  await page.mouse.move(layoutBox!.x + layoutBox!.width * 0.65, dividerBox!.y + 80, { steps: 8 });
  await page.mouse.up();

  await expect(separator).toHaveAttribute("aria-valuenow", "65");
  await expect.poll(async () => (await editorPane.boundingBox())!.width / layoutBox!.width).toBeCloseTo(0.65, 1);
  await page.reload();
  await expect(separator).toHaveAttribute("aria-valuenow", "65");
  await expect.poll(async () => (await editorPane.boundingBox())!.width / (await page.locator("main").boundingBox())!.width).toBeCloseTo(0.65, 1);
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
  await page.locator("label.pane-label-preview").tap();
  await expect(editor).toBeHidden();
  await expect(page.getByRole("heading", { name: "Mobile thought" })).toBeVisible();
  await page.locator("label.pane-label-edit").tap();
  await expect(editor).toHaveValue("## Mobile thought");
});

test("opens a selected local Markdown file on desktop and mobile", async ({ page }, testInfo) => {
  const exactMarkdown = "# Opened file\n\nExact trailing space  \n";
  const editor = page.getByLabel("Markdown editor");

  if (isMobileProject(testInfo.project.name)) {
    await page.locator("label.pane-label-preview").tap();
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
    await expect(page.getByRole("radio", { name: "Edit" })).toBeChecked();
    await expect(editor).toBeVisible();
    await page.locator("label.pane-label-preview").tap();
  }
  await expect(page.getByRole("heading", { name: "Opened file" })).toBeVisible();
});

test("settings apply live and persist after reload", async ({ page }) => {
  await page.getByRole("button", { name: "Settings" }).click();
  const dialog = page.getByRole("dialog", { name: "Settings" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("slider", { name: "Editor font size" }).fill("20");
  await dialog.getByRole("slider", { name: "Preview font size" }).fill("18");
  await dialog.getByRole("combobox", { name: "Line spacing" }).selectOption("compact");
  await dialog.getByRole("checkbox", { name: "Word wrap" }).uncheck();
  await dialog.getByRole("checkbox", { name: "Spellcheck" }).uncheck();
  await dialog.getByRole("checkbox", { name: "Show word and line stats" }).uncheck();
  await dialog.getByRole("button", { name: "Close", exact: true }).click();

  const editor = page.getByLabel("Markdown editor");
  await expect(editor).toHaveCSS("font-size", "20px");
  await expect(editor).toHaveAttribute("wrap", "off");
  await expect(editor).toHaveAttribute("spellcheck", "false");
  await expect(page.getByLabel("Preview content")).toHaveCSS("font-size", "18px");
  await expect(page.locator("#document-count")).toHaveCount(0);

  await page.reload();
  await expect(editor).toHaveCSS("font-size", "20px");
  await expect(editor).toHaveAttribute("wrap", "off");
  await expect(page.getByLabel("Preview content")).toHaveCSS("font-size", "18px");
});

test("toolbar does not overflow a 320px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await expect(page.getByRole("button", { name: "Settings" })).toBeVisible();
  const overflow = await page.locator(".editor-toolbar").evaluate((toolbar) =>
    toolbar.scrollWidth > toolbar.clientWidth,
  );
  expect(overflow).toBe(false);
});
