// Prefixes a path of a public file (avatars, favicon …) with the base URL of the app. Locally the base is "/",
// on GitHub Pages it is "/ux-prototypes/" (NUXT_APP_BASE_URL in .github/workflows/pages.yml). Links between
// pages do not need this: NuxtLink adds the base itself. Call it in setup code or templates only.
export function assetPath(path: string): string
export function assetPath(path: string | undefined): string | undefined
export function assetPath(path: string | undefined) {
  if (!path || !path.startsWith('/') || path.startsWith('//')) return path
  const base = useRuntimeConfig().app.baseURL || '/'
  return base.replace(/\/$/, '') + path
}
