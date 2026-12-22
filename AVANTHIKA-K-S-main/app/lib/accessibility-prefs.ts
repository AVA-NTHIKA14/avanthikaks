// Accessibility preferences for the desktop, saved on this device for the next visit.

export type AccessibilityPrefs = {
  highContrast: boolean;
  largeText: boolean;
  reducedMotion: boolean;
};

export const STORAGE_KEY = "avanthika-desktop-accessibility";

function systemPrefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function defaultPrefs(): AccessibilityPrefs {
  return { highContrast: false, largeText: false, reducedMotion: systemPrefersReducedMotion() };
}

// Storage can be blocked (private mode, disabled cookies). Fall back to defaults in that case.
export function readPrefs(): AccessibilityPrefs {
  const fallback = defaultPrefs();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AccessibilityPrefs>;
    return {
      highContrast: typeof parsed.highContrast === "boolean" ? parsed.highContrast : fallback.highContrast,
      largeText: typeof parsed.largeText === "boolean" ? parsed.largeText : fallback.largeText,
      reducedMotion: typeof parsed.reducedMotion === "boolean" ? parsed.reducedMotion : fallback.reducedMotion,
    };
  } catch {
    return fallback;
  }
}

export function writePrefs(prefs: AccessibilityPrefs): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Not saved; the settings still apply for this visit.
  }
}
