import { afterEach, describe, expect, it, vi } from "vitest";
import { exportMarkdown } from "@/components/ExportButton";

describe("exportMarkdown", () => {
  afterEach(() => vi.restoreAllMocks());

  it("downloads the exact current Markdown with a dated filename", async () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
    const create = vi.fn<(blob: Blob) => string>(() => "blob:test");
    const revoke = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { configurable: true, value: create });
    Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: revoke });
    exportMarkdown("# Exact\n", new Date(2026, 7, 11));
    expect(create).toHaveBeenCalledOnce();
    const blob = create.mock.calls[0][0] as Blob;
    expect(await blob.text()).toBe("# Exact\n");
    expect(click).toHaveBeenCalledOnce();
  });
});
