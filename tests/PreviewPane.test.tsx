import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PreviewPane } from "@/components/PreviewPane";

describe("PreviewPane", () => {
  it("renders GFM while ignoring unsafe raw HTML", () => {
    const { container } = render(<PreviewPane markdown={'## Safe\n\n~~done~~\n\n<script>window.pwned=true</script>\n\n[bad](javascript:alert(1))\n\n| A | B |\n|---|---|\n| 1 | 2 |'} />);
    expect(screen.getByRole("heading", { name: "Safe" })).toBeInTheDocument();
    expect(container.querySelector("del")).toHaveTextContent("done");
    expect(container.querySelector("script")).not.toBeInTheDocument();
    expect(container.querySelector("a")?.getAttribute("href") ?? "").not.toMatch(/^javascript:/);
    expect(container.querySelector("table")).toBeInTheDocument();
  });
});
