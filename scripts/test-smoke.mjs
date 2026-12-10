// Smoke tests for the prototype: the flows that must work before a usability test.
// Uses the installed `playwright` package (no extra dependency) and a tiny assertion helper.
//
// Usage: start the dev server (npm run dev), then run:  npm run test:smoke
// Options: BASE_URL=http://localhost:3000 (default) · npm run test:smoke -- search
// Exits with 1 if a test fails.
import { chromium } from 'playwright'

const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000'
const only = process.argv.slice(2)

const results = []

function check(name, condition, detail = '') {
  results.push({ name, ok: Boolean(condition), detail })
  const mark = condition ? '✔' : '✖'
  console.log(`  ${mark} ${name}${condition || !detail ? '' : ` – ${detail}`}`)
}

function swissNumber(value) {
  return new Intl.NumberFormat('de-CH').format(value).replace(/[’]/g, '\'')
}

async function test(name, fn) {
  if (only.length && !only.some(filter => name.includes(filter))) {
    return
  }
  console.log(`\n${name}`)
  try {
    await fn()
  } catch (error) {
    check(`${name} threw`, false, error.message)
  }
}

/** Waits until the page shows the given text (or fails after the timeout) */
/**
 * Opens a file preview: clicks the button and waits for the dialog. A click right after navigating can land before
 * the page is hydrated and then does nothing, so the click is repeated (up to three times).
 */
// The preview of a file is on the page of the distribution (team review, 9 December 2026): open it with the title link
async function openPreview(page, name) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.getByRole('link', { name }).first().click()
    try {
      await page.waitForURL(/\/distributions\//, { timeout: 3000 })
      await page.getByRole('heading', { name: 'Preview' }).first().waitFor({ timeout: 5000 })
      return
    } catch {
      // not hydrated yet: try again
    }
  }
}

async function expectText(page, text, timeout = 8000) {
  try {
    await page.getByText(text, { exact: false }).first().waitFor({ timeout })
    return true
  } catch {
    return false
  }
}

const browser = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch())
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const page = await context.newPage()

const consoleErrors = []
page.on('console', (message) => {
  if (message.type() === 'error') {
    consoleErrors.push(`${page.url()} → ${message.text().slice(0, 160)}`)
  }
})
page.on('pageerror', error => consoleErrors.push(`pageerror: ${error.message.slice(0, 160)}`))

try {
  await test('Home page', async () => {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'domcontentloaded' })
    check('hero is visible', await expectText(page, 'Find and understand data'))
    check('task cards are visible', await expectText(page, 'Download data'))
    check('recently updated is visible', await expectText(page, 'Recently updated'))
    const downloadResult = await fetch(`${BASE_URL}/api/catalogue/search?type=dataset&access=open&pageSize=1`).then(response => response.json())
    const downloadCard = page.locator('a[href="/search?type=dataset&access=open"]').first()
    const cardText = await page.getByText(/open datasets that you can download and reuse/).textContent()
    const count = Number(cardText?.match(/([\d'’]+) open datasets/)?.[1]?.replace(/\D/g, '') ?? 0)
    check('download card count matches its search results', count === downloadResult.total, `card ${count}, search ${downloadResult.total}`)
    check('download card links to the matching open-data search', await downloadCard.count() === 1)
  })

  await test('Search with database', async () => {
    await page.goto(`${BASE_URL}/search?q=wald`, { waitUntil: 'domcontentloaded' })
    check('results are shown', await expectText(page, 'entries for'))
    const count = await page.locator('main').getByText(/^\d+ entries for/).first().textContent()
    const total = Number(count?.match(/\d+/)?.[0] ?? 0)
    check('database returns more than the mock data', total > 10, `got ${total}`)
    check('database hint is shown', await expectText(page, 'catalogue database'))
  })

  await test('Search synonyms', async () => {
    await page.goto(`${BASE_URL}/search?q=plz`, { waitUntil: 'domcontentloaded' })
    const count = await page.locator('main').getByText(/^\d+ entries for/).first().textContent()
    const total = Number(count?.match(/\d+/)?.[0] ?? 0)
    check('"plz" finds postcode entries', total > 0, `got ${total}`)
  })

  await test('Search filters', async () => {
    const allResults = await fetch(`${BASE_URL}/api/catalogue/search?pageSize=1`).then(response => response.json())
    const geoPackage = allResults.facets.format.find(entry => entry.value === 'GeoPackage')
    const switzerland = allResults.facets.space.find(entry => entry.value === 'Switzerland')
    check('database format values are normalised and complete', Boolean(geoPackage?.count) && allResults.facets.format.some(entry => entry.value === 'DXF'))
    check('equivalent area values share one facet', Boolean(switzerland?.count) && !allResults.facets.space.some(entry => ['CH', 'CHE', 'Schweiz', 'Suisse'].includes(entry.value)))

    const geoPackageResults = await fetch(`${BASE_URL}/api/catalogue/search?format=GeoPackage&pageSize=1`).then(response => response.json())
    check('normalised format facet remains filterable', geoPackageResults.total === geoPackage?.count, `facet ${geoPackage?.count}, results ${geoPackageResults.total}`)

    const switzerlandResults = await fetch(`${BASE_URL}/api/catalogue/search?space=Switzerland&pageSize=1`).then(response => response.json())
    check('normalised area facet remains filterable', switzerlandResults.total === switzerland?.count, `facet ${switzerland?.count}, results ${switzerlandResults.total}`)

    // The type is a tab, so two other filters are needed for "Clear all filters"
    await page.goto(`${BASE_URL}/search?type=dataset&level=federal&format=CSV`, { waitUntil: 'domcontentloaded' })
    check('filter chips are shown', await expectText(page, 'Clear all filters'))
    const count = await page.locator('main').getByText(/^\d+ entries/).first().textContent()
    check('filtered result count is shown', Boolean(count?.match(/\d+/)))

    await page.goto(`${BASE_URL}/search?format=GeoPackage`, { waitUntil: 'domcontentloaded' })
    const formatCount = await page.locator('main').getByText(/^[\d'’]+ entries/).first().textContent()
    check('format filter is preserved from the URL', Number(formatCount?.match(/^[\d'’]+/)?.[0]?.replace(/\D/g, '') ?? 0) === geoPackage?.count)

    await page.goto(`${BASE_URL}/search`, { waitUntil: 'domcontentloaded' })
    const totalCount = await page.locator('main').getByText(/^[\d'’]+ entries/).first().textContent()
    check('the whole catalogue is searched by default', Boolean(totalCount?.startsWith(swissNumber(allResults.total))), totalCount ?? '')
    const openDataOnly = page.getByRole('button', { name: 'Open data only' }).first()
    check('"Open data only" toggle is off by default', await openDataOnly.getAttribute('aria-pressed') === 'false')
    check('access is a drop-down list in the filter bar', await page.getByRole('button', { name: 'Access', exact: true }).count() > 0)
    check('no advanced criteria: no time period', !(await page.getByText('Time period').count()))

    // The type is chosen with tabs (team workshop, November 2026)
    await page.goto(`${BASE_URL}/search?type=concept`, { waitUntil: 'networkidle' })
    await page.getByRole('tab', { selected: true }).first().waitFor({ timeout: 8000 })
    check('the type of the URL is the selected tab', (await page.getByRole('tab', { selected: true }).first().textContent())?.includes('Code lists & standards'))
    await page.getByRole('tab', { name: /^All/ }).click()
    await page.waitForURL(url => !url.searchParams.has('type'), { timeout: 8000 }).catch(() => {})
    check('the tab "All" removes the type filter', !new URL(page.url()).searchParams.has('type'), page.url())
  })

  await test('Search filters stay visible', async () => {
    // Selecting a filter must not remove the options of the other facets: they stay, disabled
    const filtered = await fetch(`${BASE_URL}/api/catalogue/search?q=charging&type=concept&pageSize=1`).then(response => response.json())
    check('options ignore the facet filters', filtered.options.theme.length > filtered.facets.theme.length, `options ${filtered.options.theme.length}, facets ${filtered.facets.theme.length}`)
    check('options still respect the search text', filtered.options.theme.every(entry => entry.count > 0))

    // The options of a drop-down list: open the list "Theme" and read its options
    async function themeOptions(url) {
      await page.goto(url, { waitUntil: 'networkidle' })
      await page.getByRole('button', { name: /^Theme/ }).first().click()
      await page.getByRole('option').first().waitFor({ timeout: 8000 })
      const options = await page.getByRole('option').evaluateAll(elements => elements.map(element => ({
        label: element.querySelector('[data-slot="itemLabel"]')?.textContent?.trim() ?? element.textContent?.trim(),
        disabled: element.hasAttribute('data-disabled')
      })))
      await page.keyboard.press('Escape')
      return options
    }

    const conceptThemes = await themeOptions(`${BASE_URL}/search?q=charging&type=concept`)
    check('options without results are disabled instead of hidden', conceptThemes.some(option => option.disabled), `${conceptThemes.filter(option => option.disabled).length} disabled`)
    check('options with results stay selectable', conceptThemes.some(option => !option.disabled))

    // The order must not change when a filter is selected
    const unfiltered = (await themeOptions(`${BASE_URL}/search?q=charging`)).map(option => option.label)
    const filteredLabels = (await themeOptions(`${BASE_URL}/search?q=charging&type=concept&theme=energy`)).map(option => option.label)
    check('option order does not depend on the selection', JSON.stringify(unfiltered) === JSON.stringify(filteredLabels))
  })

  await test('Detail page of a curated entry', async () => {
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'domcontentloaded' })
    check('title is shown', await expectText(page, 'Charging stations for electric vehicles'))
    check('"Data usage" is shown', await expectText(page, 'Data usage'))
    check('data access is shown', await expectText(page, 'Data access'))
    check('downloads say that their page has a preview', await expectText(page, 'Preview on its page'))
  })

  await test('Detail page of an imported entry', async () => {
    // The imported records change when the snapshot is refreshed, so the id is looked up
    const response = await fetch(`${BASE_URL}/api/catalogue/search?q=wald&pageSize=1`)
    const result = await response.json()
    const id = result.rows?.[0]?.id
    check('the database has imported records', Boolean(id), 'no result for "wald"')
    if (!id) {
      return
    }
    await page.goto(`${BASE_URL}/catalogue/${id}`, { waitUntil: 'domcontentloaded' })
    check('title is shown', await expectText(page, result.rows[0].title.slice(0, 25)))
    check('data access is shown', await expectText(page, 'Data access'))
  })

  await test('Organisations', async () => {
    const stats = await fetch(`${BASE_URL}/api/catalogue/stats`).then(response => response.json())
    const ownCount = stats.byOrganization.find(entry => entry.value === 'fso')?.count ?? 0
    const childCount = stats.byOrganization.find(entry => entry.value === 'fso-poku')?.count ?? 0
    await page.goto(`${BASE_URL}/organisations`, { waitUntil: 'domcontentloaded' })
    check('list is shown', await expectText(page, 'Federal Statistical Office'))
    check('organisation list totals match published database records', await expectText(page, `${swissNumber(stats.organisations)} organisations`) && await expectText(page, `${swissNumber(stats.total)} entries`))
    await page.goto(`${BASE_URL}/organisations/fso`, { waitUntil: 'domcontentloaded' })
    check('detail page total includes its sub-unit entries', await expectText(page, `Show all ${swissNumber(ownCount + childCount)} entries`))
    const ownCountText = await page.locator('dt').filter({ hasText: 'Entries of this unit' }).locator('xpath=following-sibling::dd[1]').textContent()
    check('detail page own count matches the organisation list', ownCountText?.trim() === swissNumber(ownCount), `expected ${swissNumber(ownCount)}, got ${ownCountText?.trim()}`)
    check('detail page count tiles link to a search that includes its sub-unit', await page.locator('a[href^="/search?org=fso,fso-poku&type="]').count() > 0)
    // Team review, 9 December 2026: no list of entries, but a link to the filtered search and all six resource types
    check('detail page links to the filtered search', await page.locator('a[href="/search?org=fso,fso-poku"]').count() > 0)
    check('detail page shows all six resource types', await expectText(page, 'Data models') && await expectText(page, 'Mapping tables'))
    check('detail page shows the logo', await page.locator('img[alt="Logo: Federal Statistical Office"]').count() > 0)
  })

  await test('Organisation network', async () => {
    await page.goto(`${BASE_URL}/organisations`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Network' }).click({ force: true })
    await page.waitForTimeout(800)
    const nodes = await page.locator('svg [data-organisation-node]').count()
    check('network shows all organisations', nodes > 20, `found ${nodes} nodes`)
    check('parent relations are drawn', await expectText(page, 'parent/sub-unit relations'))
  })

  await test('opendata.swiss view', async () => {
    await page.goto(`${BASE_URL}/search`, { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => {
      document.cookie = 'md-view=opendata; path=/'
    })
    await page.reload({ waitUntil: 'domcontentloaded' })
    check('open data notice is shown', await expectText(page, 'Open data only'))
    await page.evaluate(() => {
      document.cookie = 'md-view=metadata; path=/'
    })
  })

  await test('Test session and feedback', async () => {
    // A ?session= link sets the code (the plugin adopts it on the client)
    await page.goto(`${BASE_URL}/test-session?session=T5`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)
    check('session code is adopted from the URL', await expectText(page, 'Active: T5'))
    const cookie = await page.evaluate(() => document.cookie)
    check('session cookie is set', cookie.includes('md-session=T5'), cookie)

    await page.goto(`${BASE_URL}/search?q=wald`, { waitUntil: 'networkidle' })
    // The feedback dialog is opened from the role menu at the top right (the prototype banner was removed)
    await page.getByRole('button', { name: /switch role/i }).first().click()
    await page.getByRole('menuitem', { name: 'Feedback on the prototype' }).click()
    await page.waitForTimeout(800)
    const textarea = page.locator('textarea').first()
    check('feedback form opens', await textarea.count() > 0)
    await textarea.fill('Smoke test feedback')
    await page.waitForTimeout(300)
    await page.getByRole('button', { name: 'Save feedback' }).click({ force: true })
    await page.waitForTimeout(1500)
    check('feedback is confirmed', await expectText(page, 'Thank you for your feedback'))

    await page.goto(`${BASE_URL}/admin/feedback`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)
    check('evaluation shows the feedback', await expectText(page, 'Smoke test feedback'))
  })

  await test('Entry wizard', async () => {
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/new`, { waitUntil: 'domcontentloaded' })
    check('wizard is shown', await expectText(page, 'Describe a new entry'))
    check('quality sidebar is shown', await expectText(page, 'Metadata quality'))
  })

  await test('Edit an existing entry', async () => {
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])

    // The editor starts from the values of the entry, not from an empty form
    await page.goto(`${BASE_URL}/publish/entries/ds-be-car-parks`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    check('editor is shown', await expectText(page, 'Edit the entry'))
    check('existing title is filled in', await expectText(page, 'Public car parks and occupancy'))
    check('draft status is explained', await expectText(page, 'still a draft'))

    // Scenario 13: an internal entry becomes open data without a second entry
    await page.goto(`${BASE_URL}/publish/entries/ds-be-energy-consumption`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    check('non-open entry is explained', await expectText(page, 'not open data yet'))
    await page.getByRole('button', { name: 'Continue' }).first().evaluate(el => el.click())
    await page.waitForTimeout(800)
    check('access step is reachable', await expectText(page, 'Access level of the data'))
    check('OGD switch is offered', await expectText(page, 'Also publish as open data'))
  })

  await test('Drafts are not public', async () => {
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    const response = await page.goto(`${BASE_URL}/catalogue/ds-be-car-parks`, { waitUntil: 'domcontentloaded' })
    check('draft returns 404 for the public', response?.status() === 404, `status ${response?.status()}`)

    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    const own = await page.goto(`${BASE_URL}/catalogue/ds-be-car-parks`, { waitUntil: 'domcontentloaded' })
    check('own organisation can open the draft', own?.status() === 200, `status ${own?.status()}`)
    check('draft notice is shown', await expectText(page, 'not in the public catalogue'))
  })

  await test('Favourites and notifications', async () => {
    // Explicit cookies: the test must not depend on what an earlier test left behind
    const session = 'T5'
    await context.addCookies([
      { name: 'md-role', value: 'denise', url: BASE_URL },
      { name: 'md-session', value: session, url: BASE_URL }
    ])

    await fetch(`${BASE_URL}/api/feedback/favourite?session=${session}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: 'ds-charging-stations', favourite: true })
    })

    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)
    const favouriteButton = page.getByRole('button', { name: /Add to favourites|In favourites/ }).first()
    check('favourite button is shown', await favouriteButton.count() > 0)
    check('entry is marked as favourite', (await favouriteButton.textContent())?.includes('In favourites'))

    await page.goto(`${BASE_URL}/publish/favourites`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(2000)
    check('old favourites address leads to the account', page.url().includes('/account/favourites'))
    check('favourite is listed', await expectText(page, 'Charging stations for electric vehicles'))
    await page.goto(`${BASE_URL}/account/notifications`, { waitUntil: 'networkidle' })
    check('notifications page is shown', await expectText(page, 'unread'))
  })

  await test('Metadata export', async () => {
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1000)
    check('export section is shown', await expectText(page, 'Export metadata'))
    const formats = await page.getByRole('button', { name: /^(JSON|JSON-LD|Turtle|RDF\/XML)$/ }).count()
    check('four export formats are offered', formats >= 4, `found ${formats}`)
  })

  await test('Bulk actions in my entries', async () => {
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/entries`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    const checkboxes = await page.getByRole('checkbox').count()
    check('rows have checkboxes', checkboxes > 1, `found ${checkboxes}`)
    await page.getByRole('checkbox').nth(1).click({ force: true })
    await page.waitForTimeout(600)
    check('bulk bar appears', await expectText(page, 'selected'))
  })

  await test('Blog, handbook and toolbox', async () => {
    await page.goto(`${BASE_URL}/blog`, { waitUntil: 'networkidle' })
    check('blog lists posts', await expectText(page, 'One catalogue for opendata.swiss and I14Y'))
    check('draft is not listed', !(await page.evaluate(() => document.body.innerText.includes('Accessibility: what we still have to do'))))

    await page.goto(`${BASE_URL}/blog/blog-code-lists`, { waitUntil: 'networkidle' })
    check('post shows its paragraphs', await expectText(page, 'Many datasets can only be combined'))
    check('post links to entries', await expectText(page, 'Entries mentioned in this post'))

    await page.goto(`${BASE_URL}/handbook`, { waitUntil: 'networkidle' })
    check('handbook lists sections', await expectText(page, 'Publishing metadata'))
    await page.goto(`${BASE_URL}/handbook/hb-first-entry`, { waitUntil: 'networkidle' })
    check('article shows steps', await expectText(page, 'four steps'))

    await page.goto(`${BASE_URL}/toolbox`, { waitUntil: 'networkidle' })
    check('toolbox lists tools', await expectText(page, 'Profile a CSV file'))
  })

  await test('Command palette', async () => {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    // The palette is opened from the "Resources" menu of the main navigation
    await page.getByRole('button', { name: 'Resources' }).hover()
    await page.waitForTimeout(500)
    await page.getByText('Search and navigate (Ctrl+K)').click({ force: true })
    await page.waitForTimeout(900)
    check('palette opens', await expectText(page, 'Pages'))
    await page.keyboard.type('wald')
    await page.waitForTimeout(1600)
    const options = await page.getByRole('option').count()
    check('palette searches the database', options > 0, `found ${options} options`)
    await page.keyboard.press('Escape')
  })

  await test('Quality dashboard', async () => {
    await context.addCookies([{ name: 'md-role', value: 'jim', url: BASE_URL }])
    await page.goto(`${BASE_URL}/quality`, { waitUntil: 'domcontentloaded' })
    check('quality per organisation is shown', await expectText(page, 'Quality per organisation'))
  })

  await test('Saved searches and comparison', async () => {
    await page.goto(`${BASE_URL}/search?q=charging&type=dataset`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1500)
    await page.getByRole('button', { name: 'Save this search' }).click()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Save search' }).click()
    await page.waitForTimeout(1200)
    check('search is saved', await expectText(page, 'Search saved'))
  })

  await test('Scenario runner', async () => {
    await page.goto(`${BASE_URL}/test-session?session=T7`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    await page.goto(`${BASE_URL}/test-session/scenarios`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(1200)
    check('scenarios are listed', await expectText(page, 'Find a dataset and clarify its use'))
    await page.getByRole('button', { name: 'Start' }).first().click()
    await page.waitForTimeout(1200)
    check('running scenario shows the task', await expectText(page, 'Record outcome'))
    await page.getByRole('button', { name: 'Record outcome' }).click()
    await page.waitForTimeout(700)
    await page.getByRole('button', { name: 'Solved independently' }).click()
    await page.getByRole('button', { name: 'Save outcome' }).click()
    await page.waitForTimeout(1500)
    check('outcome is recorded', await expectText(page, 'Scenarios run'))
  })

  await test('Showcase review', async () => {
    await context.addCookies([{ name: 'md-role', value: 'jim', url: BASE_URL }])
    await page.goto(`${BASE_URL}/quality/showcases`, { waitUntil: 'networkidle' })
    check('review queue is shown', await expectText(page, 'Queue ('))
    check('demo entry is marked', await expectText(page, 'Demo data'))
  })

  await test('Roles and permissions', async () => {
    // Anonymous visitors: no questions and favourites without an account, subscribing asks for an e-mail address
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    check('anonymous visitors are asked to sign in before asking a question', await expectText(page, 'Sign in to ask a question'))
    await page.getByRole('button', { name: 'Subscribe to changes' }).first().click()
    check('anonymous subscription asks for an e-mail address', await expectText(page, 'Subscribe by e-mail'))
    await page.keyboard.press('Escape')

    // Data user account: account area yes, data provider area no
    await context.addCookies([{ name: 'md-role', value: 'christina', url: BASE_URL }])
    await page.goto(`${BASE_URL}/account`, { waitUntil: 'networkidle' })
    check('data user sees the account overview', await expectText(page, 'Welcome back, Christina'))
    check('answers to own questions are shown', await expectText(page, 'Answers to my questions'))
    await page.goto(`${BASE_URL}/account/feedback`, { waitUntil: 'networkidle' })
    check('own questions are listed', await expectText(page, 'Police crime statistics by municipality and offence'))
    await page.goto(`${BASE_URL}/publish`, { waitUntil: 'networkidle' })
    check('data user is sent to the sign-in page for /publish', page.url().includes('/sign-in'))

    // Executing data provider: quality and link check yes, harvesting no
    await context.addCookies([{ name: 'md-role', value: 'luna', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/quality`, { waitUntil: 'networkidle' })
    check('data provider sees the quality of the own entries', await expectText(page, 'Entries to correct'))
    await page.getByRole('button', { name: 'Check all download links now' }).click()
    check('link check reports a result', await expectText(page, 'Checked on'))
    await page.goto(`${BASE_URL}/publish/harvesting`, { waitUntil: 'networkidle' })
    check('submitter cannot manage harvesters', page.url().includes('/sign-in'))
  })

  await test('Status proposals', async () => {
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/proposals`, { waitUntil: 'networkidle' })
    check('open proposals are listed', await expectText(page, 'Awaiting my review (3)'))
    await page.getByRole('button', { name: 'Approve' }).first().click()
    check('approved proposal moves to "Decided"', await expectText(page, 'Awaiting my review (2)'))
    await page.goto(`${BASE_URL}/publish/harvesting`, { waitUntil: 'networkidle' })
    check('local data steward sees the job history', await expectText(page, 'Job history'))
  })

  await test('Review fixes', async () => {
    // Entries of a sub-unit belong to the own organisation (ds-be-school-locations: education department, in review)
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    const response = await page.goto(`${BASE_URL}/catalogue/ds-be-school-locations`, { waitUntil: 'networkidle' })
    check('entry of a sub-unit in review opens for its organisation', response?.status() === 200, `status ${response?.status()}`)
    await page.goto(`${BASE_URL}/publish/entries/ds-be-school-locations`, { waitUntil: 'networkidle' })
    check('entry of a sub-unit can be edited', !(await expectText(page, 'belongs to another organisation', 2000)))
    // Relationships never point to entries the public cannot open
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-zh-schools`, { waitUntil: 'networkidle' })
    check('no relationship links to an entry in review', await page.locator('a[href="/catalogue/ds-be-school-locations"]').count() === 0)
    // Submitters propose a registration status instead of setting it
    await context.addCookies([{ name: 'md-role', value: 'luna', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/entries`, { waitUntil: 'networkidle' })
    await page.getByRole('checkbox').nth(1).click()
    check('submitter cannot set the registration status in bulk', await page.getByRole('combobox', { name: 'Set registration status for the selected entries' }).count() === 0)
  })

  await test('Detail pages per type', async () => {
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/dstruct-charging-station`, { waitUntil: 'networkidle' })
    check('data structure is labelled by its kind', await expectText(page, 'Data structure'))
    check('attributes link to their code list', await expectText(page, 'Values: Official list of Swiss municipalities'))
    check('version history is shown', await expectText(page, 'Version history'))
    await page.goto(`${BASE_URL}/catalogue/map-municipality-changes`, { waitUntil: 'networkidle' })
    check('mapping table shows old and new values', await expectText(page, 'Old value'))
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    check('the hero shows the metadata quality as a traffic light', await page.getByRole('link', { name: /^Metadata quality: (Good|Fair|Poor)/ }).count() === 1)
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations/distributions/d1`, { waitUntil: 'networkidle' })
    check('distribution page shows its metadata', await expectText(page, 'About this download'))
    // A real mouse click on the arrow left of the title (it was once covered by the page header, 10 December 2026)
    await page.getByRole('link', { name: 'Back to the entry' }).click()
    await page.waitForURL(/\/catalogue\/ds-charging-stations#data-access$/, { timeout: 5000 }).catch(() => {})
    check('the arrow left of the title leads back to the entry', page.url().endsWith('/catalogue/ds-charging-stations#data-access'))

    // Sub-resource pages ("embedded subpages", team workshop November 2026): own page, path in the breadcrumb, back link
    await page.goto(`${BASE_URL}/catalogue/dstruct-charging-station/structure`, { waitUntil: 'networkidle' })
    check('data structure sub-page lists the attributes', await expectText(page, 'Attributes (') && await page.getByRole('link', { name: 'Back to the entry' }).count() === 1)
    await page.goto(`${BASE_URL}/catalogue/cl-municipality-numbers/codes`, { waitUntil: 'networkidle' })
    check('codes sub-page shows the codes and the total', await expectText(page, 'Winterthur') && await expectText(page, 'of 2\'110 codes'))
    await page.getByRole('textbox', { name: 'Filter codes' }).fill('bern')
    check('codes can be filtered', await expectText(page, '1 of 6 codes shown'))
    await page.goto(`${BASE_URL}/catalogue/map-municipality-changes/mapping`, { waitUntil: 'networkidle' })
    check('mapping sub-page shows the relations', await expectText(page, 'Mapping relations') && await expectText(page, 'Valid from'))
    await page.goto(`${BASE_URL}/catalogue/ps-report-a-move`, { waitUntil: 'networkidle' })
    check('a public service lists its channels', await expectText(page, 'How to use this service') && await expectText(page, 'At the counter'))
    await page.goto(`${BASE_URL}/catalogue/ps-report-a-move/channels/counter`, { waitUntil: 'networkidle' })
    check('channel sub-page shows its details', await expectText(page, 'About this channel') && await expectText(page, 'Opening hours'))
    check('sub-page breadcrumb shows the whole path', await page.getByRole('navigation', { name: /breadcrumb/i }).getByText('Public services').count() > 0)
    // Editing on the detail page (preparation for phase 2): only for the own organisation, saved in the browser
    await context.addCookies([{ name: 'md-role', value: 'luna', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-be-tree-register`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Edit', exact: true }).click()
    await page.waitForURL(/edit=1/, { timeout: 8000 }).catch(() => {})
    check('"Edit" switches the detail page to edit mode', await page.getByRole('region', { name: 'Editing this entry' }).count() > 0)
    await page.getByLabel('Title').fill('Tree register Bern (edited in the smoke test)')
    await page.getByRole('button', { name: 'Save changes' }).click()
    check('saved changes appear on the page', await expectText(page, 'Tree register Bern (edited in the smoke test)'))
    await page.evaluate(() => localStorage.removeItem('md-entry-edits'))
    await context.addCookies([{ name: 'md-role', value: 'christina', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-be-tree-register?edit=1`, { waitUntil: 'networkidle' })
    check('other roles cannot edit, even with ?edit=1', !(await page.getByRole('region', { name: 'Editing this entry' }).count()))
    await context.clearCookies({ name: 'md-role' })

    const missing = await fetch(`${BASE_URL}/catalogue/ds-charging-stations/codes`)
    check('a sub-page that does not exist gives 404', missing.status === 404, String(missing.status))

    // Preview of one file before downloading (FR-07): table for CSV files, map for geodata
    await page.goto(`${BASE_URL}/catalogue/ds-be-tree-register`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Tree locations \(table\)/)
    await page.waitForTimeout(300)
    check('CSV preview shows the first rows', await expectText(page, 'First 6 of 24\'318 rows'))
    await page.getByLabel('Filter the preview rows').fill('oak')
    await page.waitForTimeout(300)
    check('preview rows can be filtered', await expectText(page, 'English oak') && await page.locator('main').getByText('Ginkgo biloba').count() === 0)
    await page.goto(`${BASE_URL}/catalogue/ds-localities-postcodes`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Locality boundaries/)
    await page.waitForTimeout(300)
    check('geodata preview offers the swisstopo map', await expectText(page, 'Load interactive map'))
    check('the external map is not loaded before the click', await page.locator('iframe[src*="map.geo.admin.ch"]').count() === 0)
    // Other file types: first page of a PDF, files in an archive, content of an XML file
    await page.goto(`${BASE_URL}/catalogue/ds-traffic-counts`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Annual report on traffic development/)
    await page.waitForTimeout(300)
    check('PDF preview shows the first page and the contents', await expectText(page, 'Page 1 of 36') && await expectText(page, 'Congestion hours'))
    await page.goto(`${BASE_URL}/catalogue/ds-public-transport-timetable`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Timetable 2026/)
    await page.waitForTimeout(300)
    check('archive preview lists the files inside', await expectText(page, '7 files in the archive') && await expectText(page, 'First rows of stops.txt'))
    // Two files share the title "List of municipalities": the XML file is d2
    await page.goto(`${BASE_URL}/catalogue/cl-municipality-numbers/distributions/d2`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(300)
    check('XML preview shows the content of the file', await expectText(page, '<?xml version'))
    // Excel files show their sheet, not a CSV separator; a file with other content shows its own rows
    await page.goto(`${BASE_URL}/catalogue/ds-tax-burden`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Tax burden 2025/)
    await page.waitForTimeout(300)
    check('Excel preview has no CSV separator', !(await page.locator('main').getByText('Separator').count()))
    await page.goto(`${BASE_URL}/catalogue/ds-weather-stations`, { waitUntil: 'networkidle' })
    await openPreview(page, /^Historical time series/)
    await page.waitForTimeout(300)
    check('a file with other content shows its own rows', await expectText(page, '1864-01-01'))
    // On the entry there is no preview any more, only the link to the page of the distribution
    await page.goto(`${BASE_URL}/catalogue/ds-localities-postcodes`, { waitUntil: 'networkidle' })
    check('the entry has no preview button', await page.getByRole('button', { name: /^Preview / }).count() === 0)
    check('the entry has no preview section', await page.locator('section#preview').count() === 0)
    await page.goto(`${BASE_URL}/catalogue/ds-localities-postcodes/distributions/d1`, { waitUntil: 'networkidle' })
    check('distribution page shows the preview on the page', await page.getByRole('heading', { name: 'Preview' }).count() > 0)
    // APIs have their own page and no file preview
    await page.goto(`${BASE_URL}/catalogue/api-geoadmin`, { waitUntil: 'networkidle' })
    check('APIs have no file preview', await page.getByRole('button', { name: /^Preview / }).count() === 0)
    await page.goto(`${BASE_URL}/series/series-crime`, { waitUntil: 'networkidle' })
    check('series page lists its datasets', await expectText(page, 'Datasets of the series'))
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    await page.getByRole('tab', { name: 'Graph' }).click()
    check('relationships can be shown as a graph', await expectText(page, 'You are here'))
    await page.getByRole('tab', { name: 'List' }).click()
  })

  await test('Showcases', async () => {
    await page.goto(`${BASE_URL}/showcases`, { waitUntil: 'networkidle' })
    check('popular showcases are shown', await expectText(page, 'Popular showcases'))
    await page.getByRole('textbox', { name: 'Search showcases' }).fill('charging')
    check('search filters the showcases', await expectText(page, '1 showcase found'))
    await page.goto(`${BASE_URL}/showcases/sc-charging-map`, { waitUntil: 'networkidle' })
    check('showcase detail lists the data used', await expectText(page, 'Data used (2)'))
    check('comments are shown', await expectText(page, 'Comments ('))
    // Team review E21: the real showcase "Weg der Vielfalt" with picture, video and the real dataset
    await page.goto(`${BASE_URL}/showcases`, { waitUntil: 'networkidle' })
    check('the showcase list shows pictures', await page.locator('img[src="/showcases/weg-der-vielfalt.jpg"]').count() > 0)
    await page.goto(`${BASE_URL}/showcases/sc-weg-der-vielfalt`, { waitUntil: 'networkidle' })
    check('the real showcase has use cases', await expectText(page, 'Concrete use cases'))
    check('the real showcase has a demo video', await page.locator('video source[src="/showcases/weg-der-vielfalt-demo.webm"]').count() === 1)
    check('the real showcase lists its real dataset', await expectText(page, 'Weg der Vielfalt Stadt St.Gallen'))
  })

  await test('Metadata quality filter', async () => {
    // Wish of the client (9 December 2026): the three quality levels as a search filter
    await page.goto(`${BASE_URL}/search?quality=poor`, { waitUntil: 'networkidle' })
    check('the quality filter is shown', await page.locator('[aria-label^="Metadata quality"]').count() === 1)
    check('the selected level is shown as a chip', await expectText(page, 'Quality: Poor'))
    check('every result has the selected level', await page.getByText('Metadata quality: Good').count() === 0 && await page.getByText('Metadata quality: Fair').count() === 0)
  })

  await test('Decisions E10 and E11', async () => {
    // E10: a fresh browser (no role cookie) starts signed in as Christina
    const fresh = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const freshPage = await fresh.newPage()
    await freshPage.goto(`${BASE_URL}/account`, { waitUntil: 'networkidle' })
    check('the prototype starts signed in as Christina', await expectText(freshPage, 'Welcome back, Christina'))
    await fresh.close()

    // E11: the anchor bar sticks to the top of the window (the site header scrolls away, E13) and highlights the section in view
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.getElementById('details')?.scrollIntoView())
    await page.waitForTimeout(600)
    const bar = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="On this page"]')
      return nav ? { top: Math.round(nav.getBoundingClientRect().top), text: nav.textContent ?? '' } : undefined
    })
    check('anchor bar stays visible while scrolling', Boolean(bar && bar.top >= 0 && bar.top <= 80), JSON.stringify(bar))
    check('anchor bar lists the sections', Boolean(bar?.text.includes('Data access') && bar.text.includes('Questions')))
  })

  await test('Real records from I14Y', async () => {
    // Multilingual search: the German word finds the real code list "Swiss cantons" (titles in DE/FR/IT are indexed)
    const result = await (await fetch(`${BASE_URL}/api/catalogue/search?q=kantone&type=concept&pageSize=10`)).json()
    check('German search term finds the real I14Y code list', result.rows?.some(row => row.id === 'i14y-hgde-kt-1-0-0'))
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/i14y-hgde-kt-1-0-0`, { waitUntil: 'networkidle' })
    check('real record is marked', await expectText(page, 'Real record · I14Y'))
    check('code sample of the real code list is shown', await expectText(page, 'Extract: 6 of 26 codes'))
    await page.goto(`${BASE_URL}/catalogue/i14y-api-card-api`, { waitUntil: 'networkidle' })
    check('publisher of an organisation outside the mock data is shown', await expectText(page, 'Swiss Fintech Innovations'))
  })

  await test('Requirements coverage (19 November 2026)', async () => {
    // FR-23: an old opendata.swiss address redirects permanently and the entry explains the move
    const redirect = await fetch(`${BASE_URL}/de/dataset/ladestationen-elektromobilitaet`, { redirect: 'manual' })
    check('old address answers with a permanent redirect', redirect.status === 301 && (redirect.headers.get('location') ?? '').includes('/catalogue/ds-charging-stations'))
    const unknown = await fetch(`${BASE_URL}/de/dataset/gibt-es-nicht-mehr`, { redirect: 'manual' })
    check('unknown old address answers 404 with a helpful page', unknown.status === 404 && (await unknown.text()).includes('This address no longer exists'))
    const ckan = await fetch(`${BASE_URL}/api/3/action/package_show?id=ladestationen-elektromobilitaet`)
    const ckanJson = await ckan.json()
    check('old CKAN API answers with the new address and a sunset date', ckanJson.result?.metadata_swiss_id === 'ds-charging-stations' && Boolean(ckan.headers.get('sunset')))
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/de/dataset/ladestationen-elektromobilitaet`, { waitUntil: 'networkidle' })
    check('moved entry shows the notice', await expectText(page, 'This entry has moved from opendata.swiss'))

    // Finding 1: hint for visitors from a search engine
    await page.goto(`${BASE_URL}/catalogue/ds-localities-postcodes?from=search`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    check('visitors from a search engine get a hint', await expectText(page, 'Welcome to metadata.swiss'))

    // FR-47: column profile in the file preview
    await openPreview(page, /^Directory of localities/)
    await page.waitForTimeout(300)
    await page.getByRole('tab', { name: 'Profile' }).click()
    await page.waitForTimeout(300)
    check('file preview profiles the columns', await expectText(page, 'Different values'))

    // Finding 4: code examples on the distribution page
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations/distributions/d1`, { waitUntil: 'networkidle' })
    check('distribution page offers code examples', await expectText(page, 'Use it in your code') && await expectText(page, 'import requests'))

    // FR-41: the CSV profiler works with the example file
    await page.goto(`${BASE_URL}/toolbox/csv-profiler`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Try it with an example' }).click()
    await page.waitForTimeout(500)
    check('CSV profiler profiles the example', await expectText(page, 'example-municipalities.csv') && await expectText(page, '1 of 6'))

    // Finding 6: only entries whose downloads work
    const all = await (await fetch(`${BASE_URL}/api/catalogue/search?q=traffic&pageSize=50`)).json()
    const working = await (await fetch(`${BASE_URL}/api/catalogue/search?q=traffic&pageSize=50&links=working`)).json()
    check('working-links filter hides the broken entry', all.rows.some(row => row.id === 'ds-traffic-counts') && !working.rows.some(row => row.id === 'ds-traffic-counts'))

    // Research variants (cookie, set on /test-session)
    await context.addCookies([{ name: 'md-variants', value: encodeURIComponent(JSON.stringify({ quality: 'level', entryForm: 'single', accessHelp: 'explained' })), url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-charging-stations`, { waitUntil: 'networkidle' })
    check('quality variant "level only" hides the points', !(await page.getByText('of 405 points').count()) && await expectText(page, 'The description is complete or nearly complete'))
    check('access variant explains the badge', await expectText(page, 'free to use under the terms of use'))
    await context.addCookies([{ name: 'md-role', value: 'luna', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/new`, { waitUntil: 'networkidle' })
    check('entry form variant "one page" shows all sections without "Continue"', await page.getByRole('heading', { name: 'Access and use' }).count() > 0 && !(await page.getByRole('button', { name: 'Continue' }).count()))
    await context.clearCookies({ name: 'md-variants' })

    // FR-49: a submitter proposes, the data steward sees the proposal
    await page.goto(`${BASE_URL}/publish/entries/ds-be-tree-register`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    await page.getByText('Choose a status …').click()
    await page.getByRole('option', { name: 'Recorded' }).click()
    await page.getByRole('button', { name: 'Propose status change' }).click()
    await page.waitForTimeout(500)
    check('submitter can propose a status change', await expectText(page, 'A status change is waiting for a decision'))
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/proposals`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(500)
    check('data steward sees the new proposal', await expectText(page, 'Tree register Bern'))

    // FR-30: trends
    await page.goto(`${BASE_URL}/publish/usage`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(800)
    check('usage page shows the trends', await expectText(page, 'Views per month') && await page.locator('figure svg').count() >= 2)
  })

  await test('Bilingual demo publisher: Canton of Bern (20 November 2026)', async () => {
    // The demo publisher of Luna and Denise is the bilingual Canton of Bern
    await context.addCookies([{ name: 'md-role', value: 'denise', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/entries`, { waitUntil: 'networkidle' })
    check('Denise manages the entries of the Canton of Bern', await expectText(page, 'Canton of Bern') && await expectText(page, 'Tree register Bern'))

    // FR-29: the detail page switches the title and description between English, German and French
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }])
    await page.goto(`${BASE_URL}/catalogue/ds-aare-temperature`, { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'French' }).click()
    await page.waitForTimeout(300)
    check('metadata can be read in French', (await page.locator('h1').textContent())?.includes('Température et niveau de l’Aar'))
    check('the French title is marked as French', await page.locator('h1 [lang="fr"]').count() === 1)

    // German and French titles are searchable
    const result = await (await fetch(`${BASE_URL}/api/catalogue/search?q=baumkataster&pageSize=20`)).json()
    check('the German title finds the Bern entry', result.rows?.some(row => row.id === 'ds-be-tree-register'))

    // The entry form has fields for each chosen official language
    await context.addCookies([{ name: 'md-role', value: 'luna', url: BASE_URL }])
    await page.goto(`${BASE_URL}/publish/entries/ds-be-school-locations`, { waitUntil: 'networkidle' })
    check('the form has title and description fields per language', await expectText(page, 'Title (French, optional)') && await expectText(page, 'Description (German, optional)'))
  })

  await test('Global content language and real records of the Canton of Bern (20 November 2026)', async () => {
    // The language selection in the top bar switches titles and descriptions on all pages (FR-29)
    await context.addCookies([{ name: 'md-role', value: 'public', url: BASE_URL }, { name: 'md-content-language', value: 'fr', url: BASE_URL }])
    await page.goto(`${BASE_URL}/search?q=aare`, { waitUntil: 'networkidle' })
    check('the result list shows the French title', await expectText(page, 'Température et niveau de l’Aar'))
    check('the French title is marked as French in the list', await page.locator('[lang="fr"]').count() > 0)
    await page.goto(`${BASE_URL}/catalogue/ds-statpop`, { waitUntil: 'networkidle' })
    check('an entry without translation says that it is in English only', await expectText(page, 'in English only'))
    await context.addCookies([{ name: 'md-content-language', value: 'en', url: BASE_URL }])
    await page.goto(`${BASE_URL}/search?q=aare`, { waitUntil: 'networkidle' })
    check('back in English', await expectText(page, 'Water temperature and level of the Aare'))

    // The Canton of Basel-Stadt is gone; real records of the Canton of Bern come from opendata.swiss
    const basel = await (await fetch(`${BASE_URL}/api/catalogue/search?q=basel-stadt&pageSize=50`)).json()
    check('no entry is published by the Canton of Basel-Stadt', !basel.rows?.some(row => /basel/i.test(`${row.publisherId} ${row.publisherName ?? ''}`)))
    const bern = await (await fetch(`${BASE_URL}/api/catalogue/search?org=canton-be-geo&pageSize=5`)).json()
    check('real records of the Office for Geoinformation of the Canton of Bern', (bern.total ?? bern.rows?.length ?? 0) > 0)
  })

  await test('No console errors', async () => {
    // The draft check above requests a page that must return 404 – that is the expected result
    const relevant = consoleErrors.filter(error => !error.includes('favicon') && !error.includes('404'))
    check('no console errors on the tested pages', relevant.length === 0, relevant.slice(0, 3).join(' | '))
  })
} finally {
  await browser.close()
}

const failed = results.filter(result => !result.ok)
console.log(`\n${results.length - failed.length} of ${results.length} checks passed`)
if (failed.length) {
  console.log(`\nFailed:\n- ${failed.map(result => `${result.name}${result.detail ? ` (${result.detail})` : ''}`).join('\n- ')}`)
  process.exit(1)
}
