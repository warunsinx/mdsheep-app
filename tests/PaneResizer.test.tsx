import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PaneResizer } from "@/components/PaneResizer";

describe("PaneResizer", () => {
  it("exposes separator semantics and adjusts by keyboard", () => {
    const onChange = vi.fn();
    render(<PaneResizer ratio={50} onChange={onChange} />);
    const separator = screen.getByRole("separator", { name: "Resize editor and preview panes" });

    expect(separator).toHaveAttribute("aria-orientation", "vertical");
    expect(separator).toHaveAttribute("aria-valuemin", "25");
    expect(separator).toHaveAttribute("aria-valuemax", "75");
    expect(separator).toHaveAttribute("aria-valuenow", "50");
    expect(separator).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    fireEvent.keyDown(separator, { key: "Home" });
    fireEvent.keyDown(separator, { key: "End" });

    expect(onChange.mock.calls.map(([value]) => value)).toEqual([48, 52, 25, 75]);
  });

  it("clamps keyboard changes and resets to an even split on double-click", () => {
    const onChange = vi.fn();
    const { rerender } = render(<PaneResizer ratio={25} onChange={onChange} />);
    const separator = screen.getByRole("separator");
    fireEvent.keyDown(separator, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(25);

    rerender(<PaneResizer ratio={75} onChange={onChange} />);
    fireEvent.keyDown(separator, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(75);

    fireEvent.doubleClick(separator);
    expect(onChange).toHaveBeenLastCalledWith(50);
  });
});
