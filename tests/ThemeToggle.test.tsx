import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ThemeProvider } from "@/context/ThemeContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_STORAGE_KEY } from "@/lib/constants";

describe("ThemeToggle", () => {
  it("cycles and persists the preference", async () => {
    const user = userEvent.setup();
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    const button = await screen.findByRole("button", { name: /System theme/i });
    await user.click(button);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    await user.click(button);
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");
  });
});
