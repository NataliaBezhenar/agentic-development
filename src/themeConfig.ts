// Single source of truth for theme resolution. Used by src/useTheme.ts and, via the plugin in
// vite.config.ts, inlined into the pre-paint script in index.html.
export const THEME_STORAGE_KEY = 'theme'
export const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'

/**
 * Saved choice first, then the system theme, then dark when the system theme is unknown (null).
 * Must stay self-contained (no outer references): it is stringified into index.html.
 */
export function resolveTheme(
  savedValue: string | null,
  systemDark: boolean | null,
): { dark: boolean; saved: boolean } {
  if (savedValue === 'light' || savedValue === 'dark') {
    return { dark: savedValue === 'dark', saved: true }
  }
  return { dark: systemDark === null ? true : systemDark, saved: false }
}
