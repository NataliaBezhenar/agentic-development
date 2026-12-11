import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { DARK_MEDIA_QUERY, resolveTheme, THEME_STORAGE_KEY } from './src/themeConfig.ts'

// Injects the shared theme constants into the inline theme script in index.html.
function themeConstants(): Plugin {
  return {
    name: 'theme-constants',
    transformIndexHtml: (html) =>
      html
        .replaceAll('__THEME_STORAGE_KEY__', JSON.stringify(THEME_STORAGE_KEY))
        .replaceAll('__THEME_MEDIA_QUERY__', JSON.stringify(DARK_MEDIA_QUERY))
        .replaceAll('__THEME_RESOLVE__', resolveTheme.toString()),
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the build works from the GitHub Pages sub-path (/<repo>/).
  base: './',
  plugins: [react(), tailwindcss(), themeConstants()],
})
