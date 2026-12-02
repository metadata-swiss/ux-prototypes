// Topics for the simulated AI mode of the search (team workshop, November 2026: "Search with AI mode",
// off = keyword search, on = semantic search). There is no language model in the prototype: a question is
// "understood" by recognising the topics below and searching their related words, in English, German and French.
// Words are lower case, without accents and in the singular form used by the search (see app/utils/semantic.ts).
// German compounds match by their first part only (e.g. "verkehr" finds "Verkehrsdaten").
// [Assumption] A fixed word list is enough to test whether users understand and trust a search by meaning.

export interface SemanticTopic {
  id: string
  /** Shown in "Topics recognised" */
  label: string
  words: string[]
}

export const semanticTopics: SemanticTopic[] = [
  {
    id: 'mobility',
    label: 'Mobility and traffic',
    words: ['mobility', 'traffic', 'transport', 'road', 'street', 'bicycle', 'bike', 'cycle', 'cycling', 'cyclist', 'velo', 'car', 'vehicle', 'train', 'railway', 'bus', 'tram', 'timetable', 'parking', 'commute', 'commuter', 'verkehr', 'strasse', 'fahrzeug', 'fahrplan', 'parkplatz', 'trafic', 'circulation', 'mobilite']
  },
  {
    id: 'energy',
    label: 'Energy',
    words: ['energy', 'electricity', 'power', 'solar', 'photovoltaic', 'heating', 'consumption', 'charging', 'fuel', 'hydropower', 'wind', 'energie', 'strom', 'elektrizitat', 'wasserkraft', 'treibstoff', 'electricite', 'chauffage']
  },
  {
    id: 'environment',
    label: 'Environment and climate',
    words: ['environment', 'climate', 'weather', 'temperature', 'air', 'pollution', 'emission', 'noise', 'heatwave', 'storm', 'forest', 'tree', 'nature', 'biodiversity', 'umwelt', 'klima', 'wetter', 'luft', 'larm', 'wald', 'baum', 'environnement', 'meteo', 'foret', 'arbre']
  },
  {
    id: 'water',
    label: 'Water',
    words: ['water', 'river', 'lake', 'groundwater', 'flood', 'hydrology', 'hydrometry', 'aare', 'wasser', 'gewasser', 'grundwasser', 'hochwasser', 'hydrometrie', 'eau', 'riviere', 'lac']
  },
  {
    id: 'health',
    label: 'Health',
    words: ['health', 'hospital', 'patient', 'doctor', 'physician', 'disease', 'medicine', 'medical', 'care', 'vaccination', 'gesundheit', 'spital', 'arzt', 'krankheit', 'arzneimittel', 'sante', 'hopital', 'medecin', 'maladie']
  },
  {
    id: 'education',
    label: 'Education',
    words: ['education', 'school', 'pupil', 'student', 'teacher', 'university', 'apprentice', 'apprenticeship', 'graduate', 'training', 'bildung', 'schule', 'schuler', 'lehrer', 'hochschule', 'lehre', 'ecole', 'eleve', 'enseignant', 'formation']
  },
  {
    id: 'population',
    label: 'Population',
    words: ['population', 'resident', 'inhabitant', 'birth', 'death', 'migration', 'household', 'age', 'nationality', 'gender', 'sex', 'bevolkerung', 'einwohner', 'geburt', 'haushalt', 'habitant', 'naissance', 'menage']
  },
  {
    id: 'work',
    label: 'Work and economy',
    words: ['work', 'job', 'employment', 'unemployment', 'unemployed', 'labour', 'worker', 'occupation', 'salary', 'wage', 'company', 'business', 'enterprise', 'economy', 'arbeit', 'arbeitslos', 'erwerb', 'beruf', 'lohn', 'unternehmen', 'wirtschaft', 'emploi', 'chomage', 'travail', 'salaire', 'entreprise', 'economie']
  },
  {
    id: 'tourism',
    label: 'Tourism',
    words: ['tourism', 'tourist', 'hotel', 'accommodation', 'overnight', 'guest', 'tourismus', 'beherbergung', 'ubernachtung', 'tourisme', 'hebergement', 'nuitee']
  },
  {
    id: 'building',
    label: 'Buildings and housing',
    words: ['building', 'housing', 'dwelling', 'apartment', 'rent', 'construction', 'gebaude', 'wohnung', 'miete', 'bau', 'batiment', 'logement', 'loyer']
  },
  {
    id: 'spatial',
    label: 'Maps and land use',
    words: ['map', 'geodata', 'land', 'zone', 'zoning', 'parcel', 'cadastre', 'orthophoto', 'boundary', 'address', 'coordinate', 'karte', 'nutzungsplan', 'kataster', 'grenze', 'adresse', 'carte', 'parcelle']
  },
  {
    id: 'politics',
    label: 'Politics and elections',
    words: ['politics', 'vote', 'voting', 'election', 'referendum', 'parliament', 'council', 'abstimmung', 'wahl', 'parlament', 'rat', 'grossrat', 'votation', 'parlement', 'conseil']
  },
  {
    id: 'animals',
    label: 'Animals and agriculture',
    words: ['animal', 'dog', 'cat', 'livestock', 'agriculture', 'farm', 'farming', 'crop', 'tier', 'hund', 'katze', 'landwirtschaft', 'animaux', 'chien', 'chat']
  },
  {
    id: 'administration',
    label: 'Administrative units',
    words: ['municipality', 'commune', 'gemeinde', 'canton', 'kanton', 'district', 'bezirk', 'postcode', 'plz', 'region', 'agglomeration', 'municipalite']
  }
]

/** Words of a question that carry no topic ("Where can I find …"), compared before the singular form */
export const questionWords = [
  'what', 'where', 'which', 'who', 'how', 'when', 'why', 'is', 'are', 'was', 'were', 'there', 'find', 'show', 'need',
  'want', 'looking', 'look', 'search', 'get', 'give', 'list', 'all', 'any', 'some', 'about', 'from', 'i', 'me', 'my',
  'we', 'our', 'you', 'can', 'could', 'would', 'do', 'does', 'information', 'info', 'please', 'available', 'have',
  'has', 'this', 'that', 'these', 'those', 'like', 'also', 'more', 'most', 'many', 'much', 'number', 'people', 'person', 'it', 'at', 'per',
  'between', 'over', 'up', 'be', 'should', 'download', 'dataset', 'datasets', 'data',
  // German and French question words ("Wo finde ich Daten zur Luftqualität?")
  'wo', 'wie', 'welche', 'welcher', 'welches', 'gibt', 'es', 'finde', 'finden', 'suche', 'ich', 'mir', 'wir',
  'zur', 'zum', 'zu', 'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'und', 'oder', 'fur', 'mit',
  'von', 'im', 'uber', 'auf', 'daten', 'datensatz', 'datensatze', 'alle', 'ou', 'quel', 'quelle', 'quels', 'quelles',
  'je', 'cherche', 'trouver', 'trouve', 'les', 'le', 'la', 'de', 'du', 'sur', 'pour', 'donnees', 'avec', 'en', 'est',
  'il', 'au', 'aux', 'une', 'un', 'et'
]

/** Places that are shown as "Place" in the interpretation (the word is still searched) */
export const knownPlaces: Record<string, string> = {
  bern: 'Bern',
  berne: 'Bern',
  thun: 'Thun',
  biel: 'Biel/Bienne',
  bienne: 'Biel/Bienne',
  zurich: 'Zürich',
  basel: 'Basel',
  geneva: 'Geneva',
  geneve: 'Geneva',
  lausanne: 'Lausanne',
  lucerne: 'Lucerne',
  luzern: 'Lucerne',
  switzerland: 'Switzerland',
  schweiz: 'Switzerland',
  suisse: 'Switzerland'
}

/** Words that point to a type of entry; the search then suggests the matching filter */
export const typeWords: Record<string, 'dataset' | 'dataservice' | 'concept' | 'publicservice'> = {
  api: 'dataservice',
  interface: 'dataservice',
  webservice: 'dataservice',
  endpoint: 'dataservice',
  codelist: 'concept',
  classification: 'concept',
  nomenclature: 'concept',
  standard: 'concept',
  table: 'dataset',
  csv: 'dataset',
  apply: 'publicservice',
  application: 'publicservice',
  permit: 'publicservice'
}

/** Words that point to open data; the search then suggests "Open data only" */
export const openDataWords = ['open', 'free', 'reuse', 'ogd']
