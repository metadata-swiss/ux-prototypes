// Short explanations of technical terms in plain English (prototype B, step 3, FR-12).
// Shown in popovers next to the terms. Background: context/DOMAIN.md
import { QUALITY_MAX } from '~/data/vocabularies'

export interface GlossaryEntry {
  title: string
  text: string
}

export type GlossaryTerm
  = | 'dataset'
    | 'dataservice'
    | 'concept'
    | 'publicservice'
    | 'open-data'
    | 'access-level'
    | 'terms-of-use'
    | 'metadata-quality'
    | 'link-check'
    | 'harvesting'
    | 'relationships'
    | 'registration-status'
    | 'publication-level'
    | 'dataset-series'
    | 'showcase'
    | 'multilingual'
    | 'metadata-export'
    | 'ai-mode'

export const glossary: Record<GlossaryTerm, GlossaryEntry> = {
  'dataset': {
    title: 'Dataset',
    text: 'A collection of data on one topic, e.g. a table or geodata. A dataset can be offered in several files and formats, such as CSV or Excel.'
  },
  'dataservice': {
    title: 'API',
    text: 'An interface that lets software retrieve data automatically and always get the current state. Useful if you build an app or want to update data regularly.'
  },
  'concept': {
    title: 'Code list / standard',
    text: 'Binding values, classifications or data structures, e.g. the municipality numbers. If several organisations use the same code list, their data can be combined easily.'
  },
  'publicservice': {
    title: 'Public service',
    text: 'A service provided by an authority, for example an online application. Public services have no files to download.'
  },
  'open-data': {
    title: 'Open data',
    text: 'Open Government Data (OGD): data from the public administration that anyone may use free of charge, for any purpose, under the terms of use given.'
  },
  'access-level': {
    title: 'Access level',
    text: 'Public: anyone can see and use the entry. Restricted: the data is available on request or under a contract. Non-public: only the description is visible; the data itself is for authorised administrative units only.'
  },
  'terms-of-use': {
    title: 'Terms of use',
    text: 'What you are allowed to do with the data. "Open use" means free use; some terms require you to name the source or to ask before using the data commercially.'
  },
  'metadata-quality': {
    title: 'Metadata quality',
    text: `How completely and correctly the entry is described, not how good the data itself is. Rated with the European Metadata Quality Assessment (MQA) from 0 to ${QUALITY_MAX} points and shown in three levels: Good (green), Fair (orange) or Poor (red).`
  },
  'link-check': {
    title: 'Link check',
    text: 'metadata.swiss checks every download link automatically every day. If a link does not work, the publisher is informed. "Checked on" shows the date of the last check.'
  },
  'harvesting': {
    title: 'Harvesting',
    text: 'The entry is imported automatically from another catalogue, e.g. a cantonal data portal. Changes are made there and appear here after the next import.'
  },
  'registration-status': {
    title: 'Registration status',
    text: 'How mature an entry is: Initial (being recorded), Candidate (complete, not reviewed), Recorded (reviewed by a data steward), Qualified, Standard, Preferred standard. "Superseded" means a newer version exists and should be used instead.'
  },
  'publication-level': {
    title: 'Publication level',
    text: 'Whether the description is visible in the public catalogue or only within the administration. This is independent of the access level: an internal entry can describe data that is public.'
  },
  'dataset-series': {
    title: 'Dataset series',
    text: 'Several datasets published over time under a common title, for example a yearly statistical series. The newest dataset in the series is usually the one to use.'
  },
  'showcase': {
    title: 'Showcase',
    text: 'An application, visualisation or story that someone built with data from the catalogue. Showcases show what the data can be used for.'
  },
  'metadata-export': {
    title: 'Export metadata',
    text: 'The description of this entry as a machine-readable file (JSON, JSON-LD, Turtle or RDF/XML). It contains the metadata, not the data itself. Other catalogues and applications can import it.'
  },
  'multilingual': {
    title: 'Languages',
    text: 'Metadata of the federal administration must be available in at least two official languages (German, French or Italian). English is optional. Keywords should come from controlled vocabularies such as TERMDAT, GEMET or Wikidata.'
  },
  'relationships': {
    title: 'Relationships',
    text: 'How this entry is connected to others: which code lists it uses, through which API it can be retrieved, which entries use it, or which version replaces it.'
  },
  'ai-mode': {
    title: 'AI mode',
    text: 'Off: the search finds entries that contain all the words you type. On: you can ask a question in your own words. The search recognises the topic and also finds entries with related terms, also in German and French. Results that contain your own words come first.'
  }
}
