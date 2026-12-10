// Accessibility check with axe-core (NFR-02: WCAG 2.1 AA, guideline eCH-0059).
// Opens the pages below at 1440 px and 375 px, runs axe and reports violations with the
// affected elements. Exits with 1 if a serious or critical violation was found.
//
// Usage: start the dev server (npm run dev), then run:  npm run check:a11y
// Options: BASE_URL=http://localhost:3000 (default) · npm run check:a11y -- /search /handbook
//          LEVEL=all also reports moderate and minor violations · DARK=1 checks dark mode
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const LEVEL = process.env.LEVEL ?? 'serious'

// axe-core is injected into the page; the file is read once
const axeSource = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8')

const viewports = [
  { width: 1440, height: 900 },
  { width: 375, height: 812 }
]

// Dark mode is checked for a few representative pages only (DARK=1)
const darkMode = process.env.DARK === '1'
const darkPages = ['home', 'search', 'catalogue-dataset', 'organisations', 'publish', 'publish-edit', 'quality', 'personas']

// [name, path, role, view] – same convention as check-responsive.mjs
const defaultPages = [
  ['search-ai', '/search?q=Is there an API for companies?', 'public', 'metadata', 'ai'],
  ['home', '/', 'public'],
  ['search', '/search', 'public'],
  ['search-results', '/search?q=municipality', 'public'],
  ['catalogue-dataset', '/catalogue/ds-charging-stations', 'public'],
  ['catalogue-codelist', '/catalogue/cl-municipality-numbers', 'public'],
  ['organisations', '/organisations', 'public'],
  ['showcases', '/showcases', 'public'],
  ['blog', '/blog', 'public'],
  ['handbook', '/handbook', 'public'],
  ['toolbox', '/toolbox', 'public'],
  ['csv-profiler', '/toolbox/csv-profiler', 'public'],
  ['handbook-migration', '/handbook/hb-migration', 'public'],
  ['legacy-address-unknown', '/de/dataset/gibt-es-nicht-mehr', 'public'],
  ['about', '/about', 'public'],
  ['personas', '/personas', 'public'],
  ['sign-in', '/sign-in', 'public'],
  ['test-session', '/test-session', 'public'],
  ['test-scenarios', '/test-session/scenarios', 'public'],
  ['admin-feedback', '/admin/feedback', 'public'],
  ['catalogue-datastructure', '/catalogue/dstruct-charging-station', 'public'],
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
  ['account', '/account', 'christina'],
  ['account-subscriptions', '/account/subscriptions', 'christina'],
  ['account-notifications', '/account/notifications', 'christina'],
  ['account-feedback', '/account/feedback', 'christina'],
  ['account-profile', '/account/profile', 'denise'],
  ['publish-quality', '/publish/quality', 'luna'],
  ['publish-proposals', '/publish/proposals', 'denise'],
  ['publish-usage', '/publish/usage', 'denise'],
  ['publish-harvesting', '/publish/harvesting', 'denise'],
  ['publish', '/publish', 'denise'],
  ['publish-entries', '/publish/entries', 'denise'],
  ['publish-new', '/publish/new', 'denise'],
  ['publish-edit', '/publish/entries/ds-be-car-parks', 'denise'],
  ['quality', '/quality', 'jim'],
  ['quality-showcases', '/quality/showcases', 'jim']
]

const onlyPaths = process.argv.slice(2)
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
  console.error(`check:a11y: ${BASE_URL} is not reachable. Start the dev server first (npm run dev).`)
  process.exit(1)
}

let browser
try {
  browser = await chromium.launch({ channel: 'chrome' })
} catch {
  browser = await chromium.launch()
}

const levels = LEVEL === 'all' ? ['minor', 'moderate', 'serious', 'critical'] : ['serious', 'critical']
const problems = []
let checked = 0

for (const viewport of viewports) {
  for (const [name, path, role, view, searchMode] of pages) {
    if (darkMode && !darkPages.includes(name)) {
      continue
    }
    const context = await browser.newContext({ viewport, colorScheme: darkMode ? 'dark' : 'light' })
    await context.addCookies([
      { name: 'md-role', value: role, url: BASE_URL },
      { name: 'md-view', value: view ?? 'metadata', url: BASE_URL },
      // AI mode of the search (cookie md-search-mode, see useSearchMode())
      { name: 'md-search-mode', value: searchMode ?? 'keyword', url: BASE_URL }
    ])
    const page = await context.newPage()
    const where = `[${viewport.width}] ${name}`

    await page.goto(BASE_URL + path, { waitUntil: 'networkidle' })
    // Overlays and lazy content need a moment before they can be checked
    await page.waitForTimeout(600)

    await page.addScriptTag({ content: axeSource })
    const result = await page.evaluate(async (allowed) => {
      // @ts-expect-error axe is injected above
      // The Nuxt devtools overlay is not part of the prototype, so it is excluded
      return await window.axe.run({ exclude: [['nuxt-devtools-frame'], ['#nuxt-devtools-container']] }, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] },
        resultTypes: ['violations']
      }).then(report => report.violations
        .filter(violation => allowed.includes(violation.impact))
        .map(violation => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          nodes: violation.nodes.slice(0, 3).map(node => node.target.join(' '))
        })))
    }, levels)

    checked += 1
    for (const violation of result) {
      problems.push(`${where}: ${violation.impact} – ${violation.id}: ${violation.help} (${violation.nodes.join(' | ')})`)
    }

    await context.close()
  }
}

await browser.close()

if (problems.length) {
  console.error(`check:a11y: ${problems.length} problem(s) on ${checked} page checks\n`)
  for (const problem of problems) {
    console.error(`- ${problem}`)
  }
  process.exit(1)
}

console.log(`check:a11y: OK – ${checked} page checks without ${levels.join('/')} violations`)
