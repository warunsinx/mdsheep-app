import { describe, expect, it } from "vitest";
import { nextTheme, resolveTheme } from "@/lib/theme";

describe("theme utilities", () => {
  it.each([
    ["light", false, "light"], ["light", true, "light"],
    ["dark", false, "dark"], ["dark", true, "dark"],
    ["system", false, "light"], ["system", true, "dark"],
  ] as const)("resolves %s with system dark=%s", (preference, systemDark, expected) => {
    expect(resolveTheme(preference, systemDark)).toBe(expected);
  });

  it("cycles light, dark, then system", () => {
    expect(nextTheme("light")).toBe("dark");
    expect(nextTheme("dark")).toBe("system");
    expect(nextTheme("system")).toBe("light");
  });
});
