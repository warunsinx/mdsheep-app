import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { EditorLayout } from "@/components/EditorLayout";
import { ThemeProvider } from "@/context/ThemeContext";

describe("EditorLayout", () => {
  it("updates the live preview and switches mobile panes without losing text", async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><EditorLayout /></ThemeProvider>);
    const editor = screen.getByRole("textbox", { name: "Markdown editor" });
    await act(() => new Promise((resolve) => window.setTimeout(resolve, 1)));
    await user.clear(editor);
    await user.type(editor, "# Fresh draft");
    await user.click(screen.getByRole("tab", { name: "preview" }));
    expect(screen.getByRole("heading", { name: "Fresh draft" })).toBeInTheDocument();
    expect(screen.getByLabelText("Rendered preview")).not.toHaveClass("max-md:hidden");
    expect(screen.getByLabelText("Markdown source")).toHaveClass("max-md:hidden");
    await user.click(screen.getByRole("tab", { name: "edit" }));
    expect(editor).toHaveValue("# Fresh draft");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/Saved locally/i), { timeout: 1200 });
  });
});
