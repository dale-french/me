import { describe, expect, it } from "vitest";

import { resolveCurrentTheme, resolveThemeOverride } from "./theme";

describe("resolveCurrentTheme", () => {
  it("honours a valid override regardless of the system", () => {
    expect(resolveCurrentTheme("dark", false)).toBe("dark");
    expect(resolveCurrentTheme("light", true)).toBe("light");
  });

  it("follows the system when there is no override", () => {
    expect(resolveCurrentTheme(null, true)).toBe("dark");
    expect(resolveCurrentTheme(null, false)).toBe("light");
  });

  it("ignores garbage stored by other tools or old versions", () => {
    expect(resolveCurrentTheme("auto", true)).toBe("dark");
    expect(resolveCurrentTheme("", false)).toBe("light");
  });
});

describe("resolveThemeOverride", () => {
  it("stores the selected theme when it differs from the system", () => {
    expect(resolveThemeOverride("dark", "light")).toBe("dark");
    expect(resolveThemeOverride("light", "dark")).toBe("light");
  });

  it("returns to following the system when that theme is selected", () => {
    expect(resolveThemeOverride("light", "light")).toBeNull();
    expect(resolveThemeOverride("dark", "dark")).toBeNull();
  });
});
