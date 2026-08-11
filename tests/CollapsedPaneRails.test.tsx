import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EditorPane } from "@/components/EditorPane";
import { PreviewPane } from "@/components/PreviewPane";
import { DEFAULT_SETTINGS } from "@/lib/settings";

describe("collapsed desktop pane rails", () => {
  it("renders only the Markdown rail and reopens the editor", () => {
    const onReopen = vi.fn();
    render(<EditorPane value="draft" onChange={vi.fn()} settings={DEFAULT_SETTINGS} collapsed onReopen={onReopen} />);
    expect(screen.queryByRole("textbox", { name: "Markdown editor" })).not.toBeInTheDocument();
    expect(screen.queryByText(/word/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reopen Markdown editor" }));
    expect(onReopen).toHaveBeenCalledOnce();
  });

  it("renders only the Preview rail and reopens the preview", () => {
    const onReopen = vi.fn();
    render(<PreviewPane markdown="# Hidden heading" collapsed onReopen={onReopen} />);
    expect(screen.queryByRole("heading", { name: "Hidden heading" })).not.toBeInTheDocument();
    expect(screen.queryByText("Live")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reopen Preview pane" }));
    expect(onReopen).toHaveBeenCalledOnce();
  });
});
