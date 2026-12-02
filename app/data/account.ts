// Demo content of the account area (/account). Reference: context/sources/Layouts/my-ogd-datauser.html
// and my-mds.html (panels "Notifications" and "Needs my attention"). Fictional demo data.
//
// Notifications that are created live while testing (a subscribed entry receives a question) come from
// the database (/api/feedback/notifications); these demo notifications make the account look used.

export type NotificationCategory = 'subscription' | 'feedback' | 'organisation' | 'system'

export interface DemoNotification {
  id: string
  /** Mock account in app/data/users.ts */
  userId: string
  category: NotificationCategory
  title: string
  body?: string
  /** Catalogue entry the notification is about */
  itemId?: string
  /** Other page in the prototype */
  to?: string
  /** ISO date and time */
  createdAt: string
}

export const notificationCategories: Record<NotificationCategory, { label: string, icon: string }> = {
  subscription: { label: 'Subscriptions', icon: 'i-lucide-bell' },
  feedback: { label: 'Feedback', icon: 'i-lucide-message-square' },
  organisation: { label: 'Organisation activity', icon: 'i-lucide-building-2' },
  system: { label: 'System', icon: 'i-lucide-info' }
}

export const demoNotifications: DemoNotification[] = [
  // Christina (P5, data user with an account, decision E10)
  { id: 'N01', userId: 'U05', category: 'feedback', title: 'Your question was answered', body: 'Federal Statistical Office answered your question about “Police crime statistics by municipality and offence”.', itemId: 'ds-crime-statistics', createdAt: '2026-10-23T09:14:00' },
  { id: 'N02', userId: 'U05', category: 'subscription', title: 'New data in a subscribed entry', body: 'Health insurance premiums 2027: a new distribution with the premiums per insurer was added.', itemId: 'ds-health-insurance-premiums', createdAt: '2026-11-12T07:30:00' },
  { id: 'N04', userId: 'U05', category: 'system', title: 'Planned maintenance on 25.11.2026', body: 'The search may be unavailable between 06:00 and 07:00.', createdAt: '2026-11-15T10:00:00' },
  // Luna and Denise (Canton of Bern)
  { id: 'N05', userId: 'U03', category: 'organisation', title: 'Luna proposed a status change', body: 'Public car parks and occupancy: Initial → Candidate.', to: '/publish/proposals', createdAt: '2026-10-19T11:20:00' },
  { id: 'N06', userId: 'U03', category: 'feedback', title: 'New question about one of your entries', body: 'Water temperature and level of the Aare in Bern: “Could you also publish the water quality?”', itemId: 'ds-aare-temperature', createdAt: '2026-10-02T14:45:00' },
  { id: 'N07', userId: 'U02', category: 'organisation', title: 'Harvesting finished', body: 'Canton of Bern data catalogue: 3 entries updated.', to: '/publish/entries', createdAt: '2026-11-17T03:12:00' },
  { id: 'N08', userId: 'U02', category: 'system', title: 'Planned maintenance on 25.11.2026', body: 'The search may be unavailable between 06:00 and 07:00.', createdAt: '2026-11-15T10:00:00' },
  { id: 'N09', userId: 'U03', category: 'system', title: 'Planned maintenance on 25.11.2026', body: 'The search may be unavailable between 06:00 and 07:00.', createdAt: '2026-11-15T10:00:00' },
  // Jim (platform administrator)
  { id: 'N10', userId: 'U01', category: 'organisation', title: 'Harvesting error', body: 'opentransportdata.swiss: the source did not respond (timeout).', to: '/publish/harvesting', createdAt: '2026-11-18T02:05:00' },
  { id: 'N11', userId: 'U01', category: 'feedback', title: 'New showcase submitted', body: 'A showcase is waiting for the editorial review.', to: '/quality/showcases', createdAt: '2026-11-16T13:40:00' }
]
