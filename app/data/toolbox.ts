// Toolbox: small helpers offered by the platform (based on the I14Y toolbox).
// Fictional demo data; the tools are described, not implemented, except where a page exists.
import type { ToolboxTool } from '~/types/catalog'

export const toolboxTools: ToolboxTool[] = [
  {
    id: 'tool-schema-converter',
    title: 'Convert a schema to a data structure',
    summary: 'Turn an XSD or JSON Schema into a data structure that can be described in the catalogue.',
    description: 'Upload a schema file and get a draft data structure with fields, types and descriptions. You can then link it to a dataset or publish it as a standard.',
    icon: 'i-lucide-file-json',
    input: 'XSD or JSON Schema file',
    output: 'Draft data structure (SHACL)',
    placeholder: true
  },
  {
    id: 'tool-csv-profile',
    title: 'Profile a CSV file',
    summary: 'See the columns, data types and value distributions of a table before you describe it.',
    description: 'The profiler reads a CSV file in your browser – nothing is uploaded – and shows the columns with their types, the number of empty values and the most frequent values. This helps you write a correct description and spot interoperability problems early.',
    icon: 'i-lucide-table',
    input: 'CSV file',
    output: 'Column profile with types and value counts',
    url: '/toolbox/csv-profiler',
    placeholder: false
  },
  {
    id: 'tool-mapping',
    title: 'Create a mapping table',
    summary: 'Map the codes of your own list to a standard code list.',
    description: 'Choose a source list and a target list, then map the codes. The result can be published as a mapping table so that others can reuse it.',
    icon: 'i-lucide-arrow-left-right',
    input: 'Two code lists',
    output: 'Mapping table (SKOS)',
    placeholder: true
  },
  {
    id: 'tool-keyword-check',
    title: 'Check keywords against controlled vocabularies',
    summary: 'Find out whether your keywords exist in TERMDAT, GEMET or Wikidata.',
    description: 'Keywords should come from controlled vocabularies so that entries can be found reliably. The checker compares your keywords with TERMDAT, GEMET and Wikidata and suggests matches.',
    icon: 'i-lucide-tags',
    input: 'List of keywords',
    output: 'Matches and suggestions',
    placeholder: true
  },
  {
    id: 'tool-link-check',
    title: 'Check download links',
    summary: 'Test whether the download addresses of an entry still work.',
    description: 'The platform checks every link automatically every day. This tool lets data providers run the check immediately for all entries of their organisation, for example before a publication. Sign in as a data provider to use it.',
    icon: 'i-lucide-link',
    input: 'The download addresses of your entries',
    output: 'Status per link with the date of the check',
    url: '/publish/quality#link-check',
    placeholder: false
  },
  {
    id: 'tool-api-console',
    title: 'Try the API',
    summary: 'Query the catalogue API and see the response – useful for developers.',
    description: 'The API console lets you send requests to the catalogue API and inspect the JSON response. It documents the endpoints for search, single entries and code lists.',
    icon: 'i-lucide-terminal',
    input: 'Endpoint and parameters',
    output: 'JSON response',
    placeholder: true
  },
  {
    id: 'tool-validator',
    title: 'Validate metadata against DCAT-AP CH',
    summary: 'Check whether a metadata file conforms to the Swiss application profile.',
    description: 'Upload a DCAT-AP CH file (RDF, Turtle or JSON-LD) and get a list of missing or invalid properties, based on SHACL shapes.',
    icon: 'i-lucide-shield-check',
    input: 'DCAT-AP CH file',
    output: 'Validation report',
    placeholder: true
  }
]
