// Themes (categories) as used on opendata.swiss. Fictional demo data, see context/DOMAIN.md
import type { Theme } from '~/types/catalog'

export const themes: Theme[] = [
  { id: 'work', label: 'Work and employment', icon: 'i-lucide-briefcase' },
  { id: 'construction', label: 'Construction and housing', icon: 'i-lucide-building-2' },
  { id: 'population', label: 'Population', icon: 'i-lucide-users' },
  { id: 'education', label: 'Education and science', icon: 'i-lucide-graduation-cap' },
  { id: 'energy', label: 'Energy', icon: 'i-lucide-zap' },
  { id: 'finances', label: 'Finances', icon: 'i-lucide-coins' },
  { id: 'geography', label: 'Geography', icon: 'i-lucide-map' },
  { id: 'legislation', label: 'Legislation', icon: 'i-lucide-scale' },
  { id: 'health', label: 'Health', icon: 'i-lucide-heart-pulse' },
  { id: 'crime', label: 'Crime and criminal justice', icon: 'i-lucide-siren' },
  { id: 'culture', label: 'Culture, media, information society, sport', icon: 'i-lucide-theater' },
  { id: 'agriculture', label: 'Agriculture and forestry', icon: 'i-lucide-wheat' },
  { id: 'mobility', label: 'Mobility and transport', icon: 'i-lucide-train-front' },
  { id: 'politics', label: 'Politics', icon: 'i-lucide-vote' },
  { id: 'territory', label: 'Territory and environment', icon: 'i-lucide-trees' },
  { id: 'social-security', label: 'Social security', icon: 'i-lucide-hand-heart' },
  { id: 'statistical-basis', label: 'Statistical basis', icon: 'i-lucide-chart-column' },
  { id: 'tourism', label: 'Tourism', icon: 'i-lucide-luggage' },
  { id: 'administration', label: 'Administration', icon: 'i-lucide-landmark' },
  { id: 'national-economy', label: 'National economy', icon: 'i-lucide-trending-up' }
]
