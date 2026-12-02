// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@vueuse/nuxt'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // No dark mode: the Swiss federal design system has none (decision of the project owner, 20 November 2026)
  ui: {
    colorMode: false
  },

  routeRules: {
    '/api/**': {
      cors: true
    }
  },

  compatibilityDate: '2026-06-30',

  // The SQLite database lives in server/data/ and is read by the server API only.
  // It is not bundled into the client, so the static build keeps working without it.
  nitro: {
    externals: {
      external: ['node:sqlite']
    },
    // Persona and user photos live in app/assets/avatars. Nitro serves the folder under
    // /avatars in development and copies it into the static build.
    // The old CKAN API (FR-23) needs the database; the static build does not prerender it
    prerender: {
      ignore: ['/api/3/']
    },
    publicAssets: [
      { dir: 'app/assets/avatars', baseURL: '/avatars', maxAge: 60 * 60 * 24 * 365 }
    ]
  },

  // Pre-bundle the dependencies that Vite otherwise discovers only at runtime. Without this, a freshly
  // started dev server re-bundles during the first page loads and reloads them ("Outdated Optimize Dep"),
  // which breaks the smoke tests in CI.
  vite: {
    optimizeDeps: {
      include: ['@vue/devtools-core', '@unovis/vue']
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
