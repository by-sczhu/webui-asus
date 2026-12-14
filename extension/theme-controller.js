export const THEME_CSS_FILE = "rog-theme.css";
export const BOX_CSS_FILE = "box.css";

export function normalizeState(state) {
  return {
    origin: typeof state?.origin === "string" ? state.origin : "",
    theme: ["rog", "box"].includes(state?.theme) ? state.theme : "stock"
  };
}

export function shouldInjectTab(url, state) {
  const normalized = normalizeState(state);
  if (!normalized.origin || normalized.theme === "stock") return false;
  try {
    return new URL(url).origin === normalized.origin;
  } catch {
    return false;
  }
}

export function planTabThemeChange(url, state) {
  if (shouldInjectTab(url, state)) return "insert";
  if (urlMatchesThisOrigin(url, state.origin)) return "remove";
  return "none";
}

function urlMatchesThisOrigin(url, origin) {
  if (!origin) return false;
  try {
    return new URL(url).origin === origin;
  } catch {
    return false;
  }
}
