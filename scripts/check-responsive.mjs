// Responsive check for the prototypes (CLAUDE.md rule 4).
// Opens the pages below at 375, 768 and 1440 px, saves full-page screenshots and reports
// horizontal overflow, console errors and page errors. Exits with 1 if a problem was found.
//
// Usage: start the dev server (npm run dev), then run:  npm run check:responsive
// Options: BASE_URL=http://localhost:3000 (default) · npm run check:responsive -- /search /handbook
// Screenshots: .screenshots/<width>-<page>.png (ignored by git)
import { mkdirSync, rmSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const OUT_DIR = '.screenshots'

const viewports = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 }
]

// Dark mode is checked for a few representative pages only (DARK=1)
const darkMode = process.env.DARK === '1'
const darkPages = ['home', 'search', 'catalogue-dataset', 'catalogue-codelist', 'publish', 'publish-edit', 'quality', 'personas']

// [name, path, role, view, searchMode] – role is the simulated sign-in (cookie md-role, see usePrototype()),
// view is the catalogue view (cookie md-view, see useCatalogueView()), searchMode 'ai' switches the AI mode on
// (cookie md-search-mode, see useSearchMode())
const defaultPages = [
  ['home', '/', 'public'],
  ['home-opendata', '/', 'public', 'opendata'],
  ['search', '/search', 'public'],
  ['search-opendata', '/search', 'public', 'opendata'],
  ['search-query', '/search?q=municipality&type=concept,dataset', 'public'],
  ['search-admin-only', '/search?access=restricted,non-public', 'public'],
  ['search-empty', '/search?q=xyzzy', 'public'],
  ['search-filters', '/search?level=cantonal&format=CSV&from=2020&to=2026', 'public'],
  ['search-database', '/search?q=wald', 'public'],
  ['home-ai', '/?ai', 'public', 'metadata', 'ai'],
  ['search-ai', '/search?q=Is there an API for companies?', 'public', 'metadata', 'ai'],
  // An imported record; the id changes when the opendata.swiss snapshot is refreshed
  ['catalogue-imported', '/catalogue/odsn-bodenkartierung-der-waldflachen-teilgebiet', 'public'],
  ['organisations', '/organisations', 'public'],
  ['organisation-detail', '/organisations/fso', 'public'],
  ['showcases', '/showcases', 'public'],
  ['showcase-submit', '/showcases/submit', 'public'],
  ['blog', '/blog', 'public'],
  ['blog-post', '/blog/blog-code-lists', 'public'],
  ['handbook', '/handbook', 'public'],
  ['handbook-article', '/handbook/hb-first-entry', 'public'],
  ['toolbox', '/toolbox', 'public'],
  ['csv-profiler', '/toolbox/csv-profiler', 'public'],
  ['handbook-migration', '/handbook/hb-migration', 'public'],
  ['catalogue-dataset', '/catalogue/ds-charging-stations', 'public'],
  ['catalogue-map', '/catalogue/ds-localities-postcodes', 'public'],
  ['catalogue-api', '/catalogue/api-zefix', 'public'],
  ['catalogue-codelist', '/catalogue/cl-municipality-numbers', 'public'],
  ['catalogue-restricted', '/catalogue/ds-ber', 'public'],
  ['catalogue-restricted-opendata', '/catalogue/ds-ber', 'public', 'opendata'],
  ['catalogue-non-public', '/catalogue/ds-infostar', 'public'],
  ['catalogue-superseded', '/catalogue/nom-sbn-2000', 'public'],
  ['catalogue-datastructure', '/catalogue/dstruct-charging-station', 'public'],
  ['catalogue-series', '/catalogue/ds-crime-statistics', 'public'],
  ['catalogue-governance', '/catalogue/ds-charging-stations', 'denise'],
  ['catalogue-public-service', '/catalogue/ps-report-a-move', 'public'],
  ['about', '/about', 'public'],
  ['personas', '/personas', 'public'],
  ['personas-p7', '/personas?persona=P7', 'public'],
  ['test-session', '/test-session', 'public'],
  ['test-scenarios', '/test-session/scenarios', 'public'],
  ['admin-feedback', '/admin/feedback', 'public'],
  ['publish', '/publish', 'denise'],
  ['publish-entries', '/publish/entries', 'denise'],
  ['publish-harvesting', '/publish/harvesting', 'denise'],
  ['publish-new', '/publish/new', 'denise'],
  ['publish-edit', '/publish/entries/ds-be-car-parks', 'denise'],
  ['sign-in', '/publish', 'public'],
  ['catalogue-mapping', '/catalogue/map-municipality-changes', 'public'],
  ['catalogue-i14y-codelist', '/catalogue/i14y-hgde-kt-1-0-0', 'public'],
  ['catalogue-i14y-api', '/catalogue/i14y-api-card-api', 'public'],
  ['catalogue-distribution', '/catalogue/ds-charging-stations/distributions/d1', 'public'],
  // Editing on the detail page (preparation for phase 2, admin frontend)
  ['catalogue-inline-edit', '/catalogue/ds-aare-temperature?edit=1', 'luna'],
  // Sub-resource pages ("embedded subpages", team workshop November 2026)
  ['subpage-structure', '/catalogue/dstruct-charging-station/structure', 'public'],
  ['subpage-codes', '/catalogue/cl-municipality-numbers/codes', 'public'],
  ['subpage-mapping', '/catalogue/map-municipality-changes/mapping', 'public'],
  ['subpage-channel', '/catalogue/ps-report-a-move/channels/online', 'public'],
  ['series', '/series/series-crime', 'public'],
  ['showcase-detail', '/showcases/sc-charging-map', 'public'],
  ['showcase-detail-real', '/showcases/sc-weg-der-vielfalt', 'public'],
  ['showcases-filtered', '/showcases?type=application', 'public'],
  ['account', '/account', 'christina'],
  ['account-favourites', '/account/favourites', 'christina'],
  ['account-subscriptions', '/account/subscriptions', 'christina'],
  ['account-notifications', '/account/notifications', 'christina'],
  ['account-feedback', '/account/feedback', 'christina'],
  ['account-profile', '/account/profile', 'denise'],
  ['publish-quality', '/publish/quality', 'luna'],
  ['publish-proposals', '/publish/proposals', 'denise'],
  ['publish-usage', '/publish/usage', 'denise'],
  ['quality', '/quality', 'jim'],
  ['quality-showcases', '/quality/showcases', 'jim']
]

// Optional page paths from the command line limit the check
const onlyPaths = process.argv.slice(2)
// Single paths keep the role and view of the matching default page, so that /publish/… is checked
// with a signed-in role instead of being redirected to /sign-in.
const pages = onlyPaths.length
  ? onlyPaths.map((path) => {
      const known = defaultPages.find(entry => entry[1] === path)
      const name = path.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'
      // Use the name of the default page, so that DARK=1 finds the page in darkPages
      return known ? [known[0], path, known[2], known[3], known[4]] : [name, path, 'public']
    })
  : defaultPages

try {
  await fetch(BASE_URL)
} catch {
  console.error(`check-responsive: ${BASE_URL} is not reachable. Start the dev server first (npm run dev).`)
  process.exit(1)
}

// Prefer the installed Google Chrome; fall back to Playwright's own browser if it was installed
let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
} catch {
  browser = await chromium.launch()
}

rmSync(OUT_DIR, { recursive: true, force: true })
mkdirSync(OUT_DIR, { recursive: true })

const problems = []

for (const viewport of viewports) {
  for (const [name, path, role, view, searchMode] of pages) {
    if (darkMode && !darkPages.includes(name)) {
      continue
    }
    const context = await browser.newContext({ viewport, colorScheme: darkMode ? 'dark' : 'light' })
    await context.addCookies([
      { name: 'md-role', value: role, url: BASE_URL },
      { name: 'md-view', value: view ?? 'metadata', url: BASE_URL },
      { name: 'md-search-mode', value: searchMode ?? 'keyword', url: BASE_URL }
    ])
    const page = await context.newPage()
    const where = `[${viewport.width}] ${name}`

    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type())) {
        problems.push(`${where}: console ${message.type()}: ${message.text().slice(0, 200)}`)
      }
    })
    page.on('pageerror', error => problems.push(`${where}: page error: ${error.message.slice(0, 200)}`))

    const response = await page.goto(BASE_URL + path, { waitUntil: 'networkidle' })
    if (!response || response.status() >= 400) {
      problems.push(`${where}: HTTP ${response?.status()}`)
    }
    await page.waitForTimeout(300)

    const overflow = await page.evaluate(() => {
      const root = document.documentElement
      if (root.scrollWidth <= root.clientWidth + 1) {
        return null
      }
      const wide = [...document.querySelectorAll('body *')]
        .filter(element => element.getBoundingClientRect().right > root.clientWidth + 1)
        .slice(0, 3)
        .map(element => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 60)}`)
      return `${root.scrollWidth}px > ${root.clientWidth}px (${wide.join(' | ')})`
    })
    if (overflow) {
      problems.push(`${where}: horizontal overflow ${overflow}`)
    }

    const prefix = darkMode ? 'dark-' : ''
    await page.screenshot({ path: `${OUT_DIR}/${prefix}${viewport.width}-${name}.png`, fullPage: true })
    await context.close()
  }
}

await browser.close()

if (problems.length) {
  console.error(`check-responsive: ${problems.length} problem(s)\n- ${problems.join('\n- ')}`)
  process.exit(1)
}
const checked = darkMode ? pages.filter(page => darkPages.includes(page[0])).length : pages.length
console.log(`check-responsive: OK – ${checked} pages × ${viewports.length} widths${darkMode ? ' (dark mode)' : ''}, screenshots in ${OUT_DIR}/`)
