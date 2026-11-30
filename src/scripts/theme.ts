import { THEME_COLORS } from "../consts";

export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";

/**
 * The effective theme for a stored override + system preference. Anything
 * but a valid override (missing, or garbage someone wrote to localStorage)
 * falls through to the system.
 */
export function resolveCurrentTheme(
  override: string | null,
  systemDark: boolean,
): Theme {
  if (override === "light" || override === "dark") return override;
  return systemDark ? "dark" : "light";
}

export function resolveThemeOverride(
  selected: Theme,
  system: Theme,
): Theme | null {
  return selected === system ? null : selected;
}

export function mountThemeToggle(fieldset: HTMLFieldSetElement): void {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  const choices = fieldset.querySelectorAll<HTMLInputElement>("input");

  const syncSelection = () => {
    const current = resolveCurrentTheme(
      document.documentElement.dataset.theme ?? null,
      systemDark.matches,
    );
    for (const choice of choices) choice.checked = choice.value === current;
  };

  fieldset.addEventListener("change", (event) => {
    if (!(event.target instanceof HTMLInputElement)) return;
    const selected = event.target.value;
    if (selected !== "dark" && selected !== "light") return;
    const system: Theme = systemDark.matches ? "dark" : "light";
    const stored = resolveThemeOverride(selected, system);

    if (stored) {
      document.documentElement.dataset.theme = stored;
    } else {
      delete document.documentElement.dataset.theme;
    }
    try {
      if (stored) {
        localStorage.setItem(STORAGE_KEY, stored);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Storage can be unavailable (private mode); the theme still applies
      // for this visit.
    }

    // With an override, both metas pin to its color; without one, each meta
    // falls back to its own `media` match again.
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => {
        meta.content = stored
          ? THEME_COLORS[stored]
          : meta.media.includes("dark")
            ? THEME_COLORS.dark
            : THEME_COLORS.light;
      });
  });

  systemDark.addEventListener("change", syncSelection);
  syncSelection();
  fieldset.disabled = false;
}
