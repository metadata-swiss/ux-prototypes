# Logo alternatives (not in use)

The logo in use is the **hub** (decision E14 in `context/APPROACH.md`): files in `public/logo/`,
`public/favicon.svg`, `public/favicon.ico` and the inline mark `app/components/MetadataLogoMark.vue`.

## graph – first draft (19 November 2026)

A lowercase "m" drawn as a small graph: three stems end in nodes, both arches meet in one shared red node.
Wordmark "**metadata**.swiss" (name bold, "swiss" regular).

To switch back to it:

1. Copy `graph/metadata-swiss-*.svg` to `public/logo/` and `graph/favicon.svg` / `graph/favicon.ico` to `public/`.
2. Use `MetadataLogoMarkGraph` instead of `MetadataLogoMark` in `app/components/SiteBrand.vue` and
   `app/layouts/default.vue`.
3. In `SiteBrand.vue`, swap the weights of the wordmark back: name `font-bold`, "swiss" regular (`text-toned`).
