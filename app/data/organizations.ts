// Publishing organisations. Names are real public bodies so that stakeholders recognise them,
// but all catalogue entries, figures and states in app/data/ are fictional demo data.
// Hierarchy (parentId) and descriptions follow the organisation list wireframe
// (context/sources/Layouts/opendata-organisationen.html).
import type { Organization } from '~/types/catalog'

export const organizations: Organization[] = [
  { id: 'fso', name: 'Federal Statistical Office', shortName: 'FSO', level: 'federal', website: 'https://www.bfs.admin.ch', initials: 'FSO', description: 'Central statistical authority of the Confederation, part of the Federal Department of Home Affairs.' },
  { id: 'swisstopo', name: 'Federal Office of Topography', shortName: 'swisstopo', level: 'federal', website: 'https://www.swisstopo.admin.ch', initials: 'SW', description: 'Official geodata and national surveying of Switzerland.' },
  { id: 'sfoe', name: 'Swiss Federal Office of Energy', shortName: 'SFOE', level: 'federal', website: 'https://www.bfe.admin.ch', initials: 'SFE', description: 'Energy policy, energy statistics and the energy dashboard of the Confederation.' },
  { id: 'foph', name: 'Federal Office of Public Health', shortName: 'FOPH', level: 'federal', website: 'https://www.bag.admin.ch', initials: 'FPH', description: 'Public health, health insurance and health statistics.' },
  { id: 'foen', name: 'Federal Office for the Environment', shortName: 'FOEN', level: 'federal', website: 'https://www.bafu.admin.ch', initials: 'FEN', description: 'Environment, air quality, water and nature protection.' },
  { id: 'meteoswiss', name: 'Federal Office of Meteorology and Climatology', shortName: 'MeteoSwiss', level: 'federal', website: 'https://www.meteoswiss.admin.ch', initials: 'MS', description: 'Weather and climate measurements of the Confederation.' },
  { id: 'fedro', name: 'Federal Roads Office', shortName: 'FEDRO', level: 'federal', website: 'https://www.astra.admin.ch', initials: 'FDR', description: 'National roads, traffic management and road data.' },
  { id: 'fot', name: 'Federal Office of Transport', shortName: 'FOT', level: 'federal', website: 'https://www.bav.admin.ch', initials: 'FOT', description: 'Public transport, rail infrastructure and transport data.' },
  { id: 'seco', name: 'State Secretariat for Economic Affairs', shortName: 'SECO', level: 'federal', website: 'https://www.seco.admin.ch', initials: 'SEC', description: 'Economic policy, labour market statistics and business services.' },
  { id: 'fta', name: 'Federal Tax Administration', shortName: 'FTA', level: 'federal', website: 'https://www.estv.admin.ch', initials: 'FTA', description: 'Tax statistics and fiscal data of the Confederation.' },
  { id: 'foj', name: 'Federal Office of Justice', shortName: 'FOJ', level: 'federal', website: 'https://www.bj.admin.ch', initials: 'FOJ', description: 'Commercial register, civil status and criminal records.' },
  { id: 'sfa', name: 'Swiss Federal Archives', shortName: 'SFA', level: 'federal', website: 'https://www.bar.admin.ch', initials: 'SFA', description: 'Archiving of federal records and operation of LINDAS.' },
  { id: 'elcom', name: 'Federal Electricity Commission', shortName: 'ElCom', level: 'federal', website: 'https://www.elcom.admin.ch', initials: 'EC', description: 'Regulation of the electricity market and electricity statistics.' },
  { id: 'canton-zh', name: 'Canton of Zurich, Statistical Office', shortName: 'Canton of Zurich', level: 'cantonal', canton: 'ZH', website: 'https://www.zh.ch', initials: 'ZH', description: 'Statistical office of the canton of Zurich with departments and specialist units.' },
  { id: 'canton-be', name: 'Canton of Bern', shortName: 'Canton of Bern', level: 'cantonal', canton: 'BE', website: 'https://www.be.ch', initials: 'BE', description: 'Cantonal administration of Bern with its specialist offices; a bilingual canton (German and French). Demo publisher of the prototype.' },
  { id: 'city-zurich', name: 'City of Zurich', shortName: 'City of Zurich', level: 'communal', canton: 'ZH', website: 'https://www.stadt-zuerich.ch', initials: 'SZ', description: 'City administration of Zurich with its municipal offices and statistical office.' },

  // Sub-units: the organisation list shows them nested under their parent (wireframe opendata-organisationen.html)
  { id: 'fso-poku', name: 'FSO, Politics, Culture and Media section', shortName: 'FSO POKU', level: 'federal', website: 'https://www.bfs.admin.ch', initials: 'PK', parentId: 'fso', description: 'Section of the FSO responsible for politics, culture and media statistics.' },
  { id: 'canton-be-geo', name: 'Canton of Bern, Office for Geoinformation', shortName: 'BE Geoinformation', level: 'cantonal', canton: 'BE', website: 'https://www.be.ch', initials: 'AGI', parentId: 'canton-be', description: 'Office for Geoinformation of the canton of Bern; publishes geodata of the canton (real records from opendata.swiss).' },
  { id: 'canton-be-education', name: 'Canton of Bern, Education and Culture Directorate', shortName: 'BE Education', level: 'cantonal', canton: 'BE', website: 'https://www.be.ch', initials: 'BKD', parentId: 'canton-be', description: 'Education and Culture Directorate of the canton of Bern (German and French-speaking schools).' },
  { id: 'city-zurich-statistics', name: 'Statistical Office of the City of Zurich', shortName: 'Statistics Zurich', level: 'communal', canton: 'ZH', website: 'https://www.stadt-zuerich.ch', initials: 'ST', parentId: 'city-zurich', description: 'Statistical office of the City of Zurich.' },

  // Organisations that only appear in the imported opendata.swiss records
  { id: 'canton-tg', name: 'Canton of Thurgau', shortName: 'Canton of Thurgau', level: 'cantonal', canton: 'TG', website: 'https://www.tg.ch', initials: 'TG', description: 'Cantonal administration of Thurgau with its offices and specialist units.' },
  { id: 'canton-ge', name: 'Canton of Geneva', shortName: 'Canton of Geneva', level: 'cantonal', canton: 'GE', website: 'https://www.ge.ch', initials: 'GE', description: 'Cantonal administration of Geneva with its offices and statistical service.' },
  { id: 'canton-fl', name: 'Office of Statistics, Principality of Liechtenstein', shortName: 'Liechtenstein', level: 'other', website: 'https://www.llv.li', initials: 'FL', description: 'Statistical office of the Principality of Liechtenstein; publishes its data on opendata.swiss.' },
  { id: 'canton-ag', name: 'AGIS Service Center, Canton of Aargau', shortName: 'AGIS Aargau', level: 'cantonal', canton: 'AG', website: 'https://www.ag.ch', initials: 'AG', description: 'Geoinformation service of the canton of Aargau.' },
  { id: 'identitas', name: 'Identitas AG', shortName: 'Identitas', level: 'other', website: 'https://www.identitas.ch', initials: 'ID', description: 'Swiss animal movement database and livestock statistics.' },
  { id: 'envidat', name: 'EnviDat, WSL', shortName: 'EnviDat', level: 'federal', website: 'https://www.envidat.ch', initials: 'ED', description: 'Environmental data portal of the Swiss Federal Institute for Forest, Snow and Landscape Research.' }
]
