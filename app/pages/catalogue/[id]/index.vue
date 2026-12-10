<script setup lang="ts">
import type { ContentLanguage } from '~/composables/useContentLanguage'
import type { BreadcrumbItem, ButtonProps } from '@nuxt/ui'
import { accessRights, resourceTypes, languages as languageLabels, publicationStatuses, QUALITY_MAX, signals } from '~/data/vocabularies'

// Prototype B · Detail pages (see context/APPROACH.md, phase 3)
// Step 1: breadcrumb, header, "Can I use this data?" (since 9 December 2026 the section "Data usage"), key facts, downloads with link status (FR-06, FR-11)
// Step 2: preview as a table with column descriptions, shown before the downloads (FR-07)
// Step 3: relationships and explanations of technical terms (FR-08, FR-12)
// Step 4: content per type – API, code list, public service, access request, superseded notice (FR-09, FR-10)
// Step 5: questions and answers, share link, canonical URL and structured data (FR-11, prepares FR-14)
// Revision 18.11.2026 (UX brief "Proposed structure of a dataset detail page"): one scrolling template for all
// types; the hero holds title, description and the trust indicators (licence, how up to date, publisher);
// data access comes first in the main column, then the metadata in sections; the right column holds actions
// and system information (lifecycle, organisation, metadata quality), not the metadata itself.
definePageMeta({ layout: 'portal' })

const route = useRoute()
const router = useRouter()
const { getItem, getOrganization, getRelations, getLinkedDataModels, getAccessGroup, getSeries, getSeriesItems, getTypeLabel, getTypeIcon, getQualityRating } = useCatalog()
const { isOpenDataView, setView } = useCatalogueView()

// Curated mock entries come from app/data/; entries imported from opendata.swiss come from the
// SQLite database via /api/catalogue/item (decision E9 in context/APPROACH.md).
const { getItem: getDatabaseItem, toCatalogItem } = useCatalogueDatabase()

const mockItem = getItem(String(route.params.id))
const databaseItem = mockItem
  ? undefined
  : await getDatabaseItem(String(route.params.id)).then(row => row ? toCatalogItem(row) : undefined)

const baseItem = mockItem ?? databaseItem
if (!baseItem) {
  throw createError({ statusCode: 404, statusMessage: 'Entry not found' })
}

// Changes made in the entry editor (/publish/entries/[id]) are kept in the browser, so they are
// only applied after mounting – otherwise server and client would render different content.
const { withEdits } = useEntryEdits()
const { isOwnOrganisation, canPublish } = usePrototype()

// localStorage is only read after mounting (comparison, favourites, edits)
// Arrived through an old opendata.swiss address (FR-23, CatalogLegacyRedirect)
const movedFrom = computed(() => route.query.moved === 'opendata.swiss' ? String(route.query.from ?? '') : '')
const newAddress = computed(() => `${useRequestURL().origin}/catalogue/${String(route.params.id)}`)
const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const item = computed(() => isMounted.value ? withEdits(baseItem) : baseItem)

// Drafts and entries in review are not part of the public catalogue (FR-28). Only members of the
// publishing organisation may open them, so that scenario 11 can be solved.
const isUnpublished = computed(() => item.value.publicationStatus !== 'published')
const isOwnUnpublished = computed(() => isUnpublished.value && isOwnOrganisation(item.value.publisherId))

if (isUnpublished.value && !isOwnUnpublished.value) {
  throw createError({ statusCode: 404, statusMessage: 'Entry not found' })
}

// Resource type: data models and mapping tables lead to their own tab in the search (9 December 2026)
const resourceType = computed(() => getResourceType(item.value))
const type = computed(() => resourceTypes[resourceType.value])
const typeLabel = computed(() => getTypeLabel(item.value))
const publisher = computed(() => getOrganization(item.value.publisherId))
const access = computed(() => accessRights[item.value.accessRights])
const { variants, setVariant } = usePrototypeVariants()
// Research variant "table of contents right or left" (team review, 9 December 2026). ?toc=left or ?toc=right sets it
// directly, so that both versions can be compared with a link; the choice is kept like the other variants.
// After mounting: the static build (GitHub Pages) prerenders the page with the default, and a change before
// hydration would not reach the page.
onMounted(() => {
  const tocQuery = route.query.toc
  if (tocQuery === 'left' || tocQuery === 'right') {
    setVariant('tocPosition', tocQuery)
  }
})
const tocLeft = computed(() => variants.value.tocPosition === 'left')

// Metadata quality as a traffic-light badge in the hero (project owner, 10 December 2026: recommendation instead of the box
// "About this entry" in the right column). Follows the research variant "quality": hidden shows nothing, level only the
// level, points also the percentage. The details are in "Data usage".
const qualityRating = computed(() => getQualityRating(item.value.qualityScore))
const qualityBadgeLabel = computed(() => variants.value.quality === 'points'
  ? `Metadata quality: ${qualityRating.value.label} · ${Math.round(item.value.qualityScore / QUALITY_MAX * 100)} %`
  : `Metadata quality: ${qualityRating.value.label}`)
const languagesText = computed(() => item.value.languages.map(code => languageLabels[code].label).join(', '))

// Multilingual metadata (FR-29): entries of bilingual publishers carry their title and description in German and
// French as well. The language follows the global content language (selection in the top bar); the switch here sets
// it too. English stays the language of the prototype (E6).
const { language: contentLanguage, setLanguage, localized } = useContentLanguage()
const metadataLanguages = computed<ContentLanguage[]>(() => ['en', ...Object.keys(item.value.translations ?? {}) as ContentLanguage[]])
const shownText = computed(() => localized(item.value))

// Long descriptions are shortened in the hero, with "Show more"
const descriptionExpanded = ref(false)
const isLongDescription = computed(() => item.value.description.length > 320)

// Step 5: stable link and structured data for search engines (FR-11)
const permalink = `${useRequestURL().origin}/catalogue/${baseItem.id}`

useSeoMeta({
  title: () => item.value.title,
  description: () => item.value.description,
  ogTitle: () => item.value.title,
  ogDescription: () => item.value.description,
  ogUrl: permalink
})
useHead({
  link: [{ rel: 'canonical', href: permalink }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(catalogItemJsonLd(baseItem, getOrganization(baseItem.publisherId), permalink)) }]
})

const toast = useToast()
const { copy, copied } = useClipboard({ copiedDuring: 2000 })
async function share() {
  // Native share sheet on touch devices (phones, tablets), otherwise copy the link
  if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: item.value.title, url: permalink })
      return
    } catch {
      // cancelled or not allowed – fall back to copying
    }
  }
  await copy(permalink)
  toast.add({ title: 'Link copied', description: 'This permanent link always leads to this entry.', icon: 'i-lucide-link', color: 'success' })
}

// "Search" leads back to the result list the user came from (with query and filters), if any
const searchLink = ref('/search')
onMounted(() => {
  const back = router.options.history.state.back
  if (typeof back === 'string' && back.startsWith('/search')) {
    searchLink.value = back
  }
})

// Step 4: content per type
const replacement = computed(() => getRelations(item.value).find(relation => relation.type === 'replacedBy')?.item)
const accessGroup = computed(() => getAccessGroup(item.value))
const needsAccessRequest = computed(() => item.value.type === 'dataset'
  && !item.value.distributions.length
  && (accessGroup.value === 'restricted' || accessGroup.value === 'non-public'))

// Dataset series (dcat:inSeries) and showcases that use this entry
const itemSeries = computed(() => item.value.seriesId ? getSeries(item.value.seriesId) : undefined)
const seriesItems = computed(() => item.value.seriesId
  ? getSeriesItems(item.value.seriesId).filter(entry => entry.id !== item.value.id)
  : [])
// Published showcases, including submissions published by the editorial team (and respecting the catalogue view)
const { published: publishedShowcases } = useShowcases()
const itemShowcases = computed(() => publishedShowcases.value.filter(showcase => showcase.itemIds.includes(item.value.id)))

/** Signed-in data providers of the publishing organisation may edit the entry (permission matrix) */
const canEdit = computed(() => isOwnOrganisation(item.value.publisherId))

// Editing on the page itself (preparation for phase 2, the admin frontend with the same look): `?edit=1`.
// The hero and "Details" show inputs; the bar at the bottom saves (useInlineEditing, CatalogEditBar).
const inlineEditing = provideInlineEditing(item, canEdit, isMounted)
const isEditing = inlineEditing.editing

// Data structure section (CatalogDataStructure): same rule as in the component – the entry's own structure (real
// I14Y datasets) or a linked data structure
const hasDataStructure = computed(() => item.value.type !== 'concept'
  && (Boolean(item.value.structure?.length) || getLinkedDataModels(item.value).length > 0))

// Governance block (CatalogGovernance): data providers and platform administrators only, same rule as there
const hasGovernance = computed(() => canPublish.value && Boolean(
  item.value.publicationLevel
  || item.value.registrationStatus
  || item.value.governance?.dataOwner
  || item.value.governance?.responsiblePerson
  || item.value.governance?.deputy
  || item.value.governance?.confidentiality
  || item.value.governance?.retentionPeriod
))

// "On this page": anchors to the sections that this entry actually has
const sections = computed(() => [
  { id: 'data-access', label: item.value.type === 'dataservice' ? 'Use the API' : item.value.type === 'publicservice' ? 'Online service' : needsAccessRequest.value ? 'Access' : 'Data access', show: true },
  { id: 'data-usage', label: 'Data usage', show: true },
  { id: 'structure', label: 'Data structure', show: hasDataStructure.value },
  { id: 'content', label: ({ datastructure: 'Structure', mapping: 'Mapping', dataelement: 'Definition' } as Record<string, string>)[item.value.conceptKind ?? ''] ?? 'Codes', show: item.value.type === 'concept' },
  { id: 'details', label: 'Details', show: true },
  { id: 'series', label: 'Series', show: Boolean(itemSeries.value) },
  { id: 'relations', label: 'Relationships', show: getRelations(item.value).length > 0 || Boolean(item.value.externalLinks?.length) },
  { id: 'showcases', label: 'Showcases', show: itemShowcases.value.length > 0 },
  { id: 'questions', label: 'Questions', show: true },
  { id: 'governance', label: 'Governance', show: hasGovernance.value },
  { id: 'export', label: 'Export metadata', show: true }
].filter(section => section.show))

const headerLinks = computed<ButtonProps[]>(() => [
  { label: 'Share', icon: 'i-lucide-share-2', color: 'neutral', variant: 'outline', onClick: share },
  ...(canEdit.value && !isEditing.value
    ? [{ label: 'Edit', icon: 'i-lucide-pencil', color: 'neutral' as const, variant: 'outline' as const, onClick: inlineEditing.start }]
    : [])
])

const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Search', icon: 'i-lucide-search', to: searchLink.value },
  { label: type.value.labelPlural ?? type.value.label, icon: type.value.icon, to: `/search?type=${resourceType.value}` },
  // Full title: the breadcrumb is only shown on large screens and cuts the title with CSS only when it does not fit
  { label: shownText.value.title, icon: getTypeIcon(item.value) }
])
</script>

<template>
  <!-- While editing, the bar at the bottom covers the end of the page: more space below -->
  <UContainer :class="isEditing ? 'pb-40' : 'pb-16'">
    <UBreadcrumb :items="breadcrumb" class="pt-6" :ui="{ list: 'flex-wrap' }" />

    <!-- Arrived from a search engine (USER-RESEARCH finding 1, scenario 9) -->
    <CatalogLandingHint />

    <!-- Arrived through an old opendata.swiss address (FR-23): explain the move and offer the new address -->
    <UAlert
      v-if="movedFrom"
      class="mt-6"
      icon="i-lucide-signpost"
      color="info"
      variant="subtle"
      title="This entry has moved from opendata.swiss to metadata.swiss"
      :description="`You followed an old address (…/dataset/${movedFrom}). It keeps working, but please update your bookmark to the new address: ${newAddress}`"
      :actions="[{ label: copied ? 'Copied' : 'Copy the new address', icon: copied ? 'i-lucide-check' : 'i-lucide-copy', color: 'info', variant: 'outline', onClick: () => copy(newAddress) }]"
    />

    <!-- Drafts and entries in review are only visible to their own organisation (FR-28) -->
    <UAlert
      v-if="isUnpublished"
      class="mt-6"
      :icon="item.publicationStatus === 'draft' ? 'i-lucide-pencil' : 'i-lucide-hourglass'"
      :color="item.publicationStatus === 'draft' ? 'warning' : 'info'"
      variant="subtle"
      :title="`This entry is ${publicationStatuses[item.publicationStatus].label.toLowerCase()} – it is not in the public catalogue`"
      description="Only members of the publishing organisation can see it. Submit it for review to publish it."
      :actions="[{ label: 'Edit the entry', icon: 'i-lucide-pencil', to: `/publish/entries/${item.id}`, color: item.publicationStatus === 'draft' ? 'warning' : 'info', variant: 'solid' }]"
    />

    <!-- Title and lead over the full width; below, the content in two thirds and the right column with the table of
         contents box of the design system (full width instead of the indented reading column: decision of the project
         owner, 20 November 2026) -->
    <div>
      <div>
        <UPageHeader
          :title="shownText.title"
          :ui="{ root: 'pt-4 border-none', title: 'text-3xl lg:text-4xl xl:text-5xl font-bold', description: 'text-lg xl:text-xl text-toned' }"
        >
          <!-- Share and Edit, then subscribe and favourite (moved here from "Can I use this data?", 9 December 2026) -->
          <template #links>
            <UButton
              v-for="link in headerLinks"
              :key="link.label"
              color="neutral"
              variant="outline"
              v-bind="link"
            />
            <CatalogFollowButtons :item="item" />
          </template>
          <template #headline>
            <span class="inline-flex items-center gap-1">
              <UIcon :name="getTypeIcon(item)" class="size-4 shrink-0" />
              {{ typeLabel }}
              <CatalogTermHelp :term="item.type" />
            </span>
            <template v-if="publisher">
              <span class="mx-1">·</span>
              <ULink :to="`/organisations/${publisher.id}`" class="hover:underline">
                {{ publisher.name }}
              </ULink>
            </template>
            <template v-else-if="item.publisherName">
              <span class="mx-1">·</span>
              {{ item.publisherName }}
            </template>
          </template>

          <template #title>
            <span v-if="isEditing">{{ inlineEditing.draft.value.title || 'Untitled entry' }}</span>
            <span v-else :lang="shownText.lang">{{ shownText.title }}</span>
          </template>

          <!-- Edit mode: title and description as fields (the heading above shows the title as it is typed) -->
          <template v-if="isEditing" #description>
            <div class="mt-2 flex flex-col gap-4 rounded-lg border border-dashed border-secondary/60 bg-elevated/40 p-4">
              <p v-if="contentLanguage !== 'en'" class="text-sm text-muted">
                You are editing the original text (English). Translations are edited in the full form.
              </p>
              <UFormField label="Title" required :error="inlineEditing.errors.value.title">
                <UInput v-model="inlineEditing.draft.value.title" class="w-full" size="xl" />
              </UFormField>
              <UFormField label="Description" required :error="inlineEditing.errors.value.description">
                <UTextarea
                  v-model="inlineEditing.draft.value.description"
                  :rows="4"
                  autoresize
                  class="w-full"
                />
              </UFormField>
            </div>
          </template>

          <template v-else #description>
            <p :lang="shownText.lang" :class="isLongDescription && !descriptionExpanded ? 'line-clamp-4' : ''">
              {{ shownText.description }}
            </p>
            <UButton
              v-if="isLongDescription"
              :label="descriptionExpanded ? 'Show less' : 'Show more'"
              color="neutral"
              variant="link"
              size="xs"
              class="px-0"
              @click="descriptionExpanded = !descriptionExpanded"
            />
          </template>

          <!-- Trust indicators of the UX brief: usability, terms of use, how up to date, publisher -->
          <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
            <!-- Real records are marked: the rest of the prototype is fictional (decision E9) -->
            <UTooltip
              v-if="item.importedFrom"
              :text="`This is a real record, copied from ${item.importedFrom === 'i14y' ? 'I14Y' : 'opendata.swiss'} into the prototype. It may be out of date.`"
            >
              <UBadge
                :label="`Real record · ${item.importedFrom === 'i14y' ? 'I14Y' : 'opendata.swiss'}`"
                icon="i-lucide-badge-check"
                color="info"
                variant="outline"
                tabindex="0"
              />
            </UTooltip>
            <span class="inline-flex items-center gap-0.5">
              <UBadge
                v-if="item.isOpenData"
                :label="signals.openData.label"
                :icon="signals.openData.icon"
                :color="signals.openData.color"
                variant="subtle"
              />
              <UBadge
                v-else
                :label="access.label"
                :icon="access.icon"
                :color="access.color"
                variant="subtle"
              />
              <CatalogTermHelp :term="item.isOpenData ? 'open-data' : 'access-level'" />
              <!-- Research question: is the access level understood without an explanation? (usePrototypeVariants) -->
              <span v-if="variants.accessHelp === 'explained'" class="text-muted">
                {{ item.isOpenData ? signals.openData.description : access.description }}
              </span>
            </span>
            <!-- Terms of use as icons (team review, 9 December 2026), explained in "Data usage" -->
            <CatalogLicenseIcons v-if="item.license !== 'none'" :license="item.license" />
            <span class="flex items-center gap-1">
              <UIcon :name="signals.updated.icon" class="size-4 shrink-0" />
              {{ signals.updated.label }} {{ formatDate(item.modified) }}
            </span>
            <ULink
              v-if="variants.quality !== 'hidden'"
              to="#data-usage"
              :aria-label="`${qualityBadgeLabel}. Details in Data usage`"
              class="rounded-full"
            >
              <UBadge
                :label="qualityBadgeLabel"
                :icon="qualityRating.icon"
                :color="qualityRating.color"
                variant="subtle"
              />
            </ULink>
            <ULink
              v-if="itemSeries"
              :to="`/series/${itemSeries.id}`"
              class="flex items-center gap-1 hover:underline"
            >
              <UIcon name="i-lucide-layers" class="size-4 shrink-0" />
              Part of the series “{{ itemSeries.title }}”
            </ULink>
            <span class="flex items-center gap-1">
              <UIcon name="i-lucide-languages" class="size-4 shrink-0" />
              {{ languagesText }}
            </span>
          </div>
          <!-- Switch between the languages of the metadata (FR-29), only for entries with translations -->
          <div v-if="metadataLanguages.length > 1" class="mt-4 flex flex-wrap items-center gap-2 text-sm text-muted">
            <span id="metadata-language-label">Metadata language:</span>
            <UFieldGroup size="sm" role="group" aria-labelledby="metadata-language-label">
              <UButton
                v-for="code in metadataLanguages"
                :key="code"
                :label="languageLabels[code].label"
                :aria-pressed="shownText.lang === code"
                v-bind="toggleButtonProps(shownText.lang === code)"
                @click="setLanguage(code)"
              />
            </UFieldGroup>
          </div>
          <!-- The chosen content language has no translation for this entry: say so instead of switching silently -->
          <p v-if="shownText.fallback" class="mt-4 flex items-center gap-1.5 text-sm text-muted">
            <UIcon name="i-lucide-info" class="size-4 shrink-0" />
            The publisher provides this entry in English only, not in {{ languageLabels[contentLanguage].label }}.
          </p>
        </UPageHeader>
      </div>
    </div>

    <UAlert
      v-if="isOpenDataView && !item.isOpenData"
      color="info"
      variant="subtle"
      icon="i-lucide-lock-open"
      title="This entry is not open data"
      description="You chose “Open data only”, but this entry is not published as Open Government Data, so it does not appear in your search results. Its description stays readable here."
      :actions="[{ label: 'Show the whole catalogue', icon: 'i-lucide-database-zap', color: 'info', variant: 'solid', onClick: () => setView('metadata') }]"
      class="mt-8"
    />

    <UAlert
      v-if="replacement"
      color="warning"
      variant="subtle"
      icon="i-lucide-triangle-alert"
      title="This entry has been superseded"
      :description="`Use the newer version “${replacement.title}” for new projects. This one is only kept for older data.`"
      :actions="[{ label: 'Go to the newer version', trailingIcon: 'i-lucide-arrow-right', to: `/catalogue/${replacement.id}`, color: 'warning', variant: 'solid' }]"
      class="mt-8"
    />

    <div class="mt-10 flex flex-col gap-8 lg:grid lg:grid-cols-3 lg:items-start lg:gap-x-10">
      <!-- Right column (variant "left": left column): only the table of contents, which sticks while scrolling. On small
           screens it comes before the content. "Can I use this data?" and "About this entry" became part of the section
           "Data usage" (team review, 9 December 2026). -->
      <aside
        class="order-1 flex flex-col gap-8 self-stretch lg:order-none lg:row-start-1"
        :class="tocLeft ? 'lg:col-start-1' : 'lg:col-start-3'"
        aria-label="Contents"
      >
        <!-- If the table of contents is taller than the window, it scrolls on its own -->
        <div class="flex flex-col gap-8 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto lg:p-1 lg:-m-1">
          <PageToc :sections="sections" />
        </div>
      </aside>

      <!-- Reading column: data access first, then content and metadata (UX brief, E11) -->
      <div
        class="order-2 flex min-w-0 flex-col gap-10 lg:order-none lg:col-span-2 lg:row-start-1"
        :class="tocLeft ? 'lg:col-start-2' : 'lg:col-start-1'"
      >
        <!-- 1. Data access (UX brief: in the hero area, before everything else) -->
        <CatalogApiAccess v-if="item.type === 'dataservice'" :item="item" />
        <CatalogPublicService v-else-if="item.type === 'publicservice'" :item="item" />
        <CatalogAccessRequest v-else-if="needsAccessRequest" :item="item" />
        <CatalogDownloads v-else :item="item" />

        <!-- Data usage: terms of use as conditions with icons, publisher and contact, quality and lifecycle
             (team review, 9 December 2026) -->
        <CatalogDataUsage :item="item" />

        <!-- 2. Content. Team review, 9 December 2026: no preview on the entry any more (it is on the page of each
             distribution), and the data structure is only a link to its sub-page -->
        <CatalogCodeList v-if="item.type === 'concept'" :item="item" />
        <CatalogDataStructure v-else :item="item" />

        <!-- 3. Metadata in sections -->
        <CatalogDetails :item="item" :permalink="permalink" />
        <CatalogSeries v-if="itemSeries" :series="itemSeries" :items="seriesItems" />
        <CatalogRelations :item="item" />
        <CatalogShowcases :showcases="itemShowcases" />
        <CatalogQuestions :item="item" />

        <!-- 4. Governance and export at the end of the reading column -->
        <CatalogGovernance :item="item" />
        <CatalogExport :item="item" :permalink="permalink" />
      </div>
    </div>

    <CatalogEditBar :item-id="item.id" />
  </UContainer>
</template>
