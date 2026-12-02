// Account of the signed-in user (/account): profile settings, subscription settings and notifications.
// Reference: context/sources/Layouts/my-ogd-datauser.html and my-mds.html.
//
// Settings are kept in the browser (md- prefix, cleared by "Reset demo data"). Notifications combine the
// demo notifications of the account (app/data/account.ts) with the live notifications that the database
// creates during a test session (/api/feedback/notifications).
import type { NotificationCategory } from '~/data/account'
import { demoNotifications } from '~/data/account'
import { STORAGE_PREFIX } from '~/composables/usePrototype'

export type DigestFrequency = 'immediately' | 'daily' | 'weekly' | 'off'

export interface AccountSettings {
  /** Name shown with questions and comments; empty = first name of the account */
  displayName: string
  language: 'en' | 'de' | 'fr' | 'it'
  resultsPerPage: number
  digest: DigestFrequency
  /** E-mail notifications per event type */
  email: Record<NotificationCategory, boolean>
  /** Subscription keys (item:<id>, theme:<id>) that are paused but kept */
  paused: string[]
}

export interface AccountNotification {
  id: string
  category: NotificationCategory
  title: string
  body?: string
  itemId?: string
  to?: string
  createdAt: string
  read: boolean
  /** Live notification from the database (as opposed to the demo content of the account) */
  live: boolean
}

interface LiveNotification {
  id: number
  type: string
  itemId: string | null
  title: string
  body: string | null
  read: number
  createdAt: string
}

export const digestOptions: { value: DigestFrequency, label: string }[] = [
  { value: 'immediately', label: 'Immediately' },
  { value: 'daily', label: 'Daily digest' },
  { value: 'weekly', label: 'Weekly digest' },
  { value: 'off', label: 'No e-mails' }
]

const defaultSettings = (): AccountSettings => ({
  displayName: '',
  language: 'en',
  resultsPerPage: 20,
  digest: 'weekly',
  email: { subscription: true, feedback: true, organisation: true, system: false },
  paused: []
})

export function useAccount() {
  const { user } = usePrototype()
  const { session } = useTestSession()

  const settings = useLocalStorage<AccountSettings>(`${STORAGE_PREFIX}account-settings`, defaultSettings(), { mergeDefaults: true, initOnMounted: true })
  const readDemo = useLocalStorage<string[]>(`${STORAGE_PREFIX}notifications-read`, [], { initOnMounted: true })

  /** Name used for questions and comments */
  const displayName = computed(() => settings.value.displayName.trim() || user.value?.firstName || 'Anonymous')

  const isPaused = (key: string) => settings.value.paused.includes(key)
  function setPaused(key: string, paused: boolean) {
    settings.value.paused = paused
      ? [...new Set([...settings.value.paused, key])]
      : settings.value.paused.filter(entry => entry !== key)
  }

  // --- notifications ------------------------------------------------------------------------------
  const live = useState<LiveNotification[]>('md-live-notifications', () => [])

  async function loadNotifications() {
    try {
      const result = await $fetch<{ notifications: LiveNotification[] }>('/api/feedback/notifications', {
        query: session.value ? { session: session.value } : undefined
      })
      live.value = result.notifications
    } catch {
      live.value = []
    }
  }

  const notifications = computed<AccountNotification[]>(() => {
    const demo = demoNotifications
      .filter(entry => entry.userId === user.value?.id)
      .map(entry => ({ ...entry, read: readDemo.value.includes(entry.id), live: false }))
    const fromDatabase = live.value.map(entry => ({
      id: `live-${entry.id}`,
      category: 'subscription' as const,
      title: entry.title,
      body: entry.body ?? undefined,
      itemId: entry.itemId ?? undefined,
      createdAt: entry.createdAt,
      read: Boolean(entry.read),
      live: true
    }))
    return [...fromDatabase, ...demo].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })

  const unreadCount = computed(() => notifications.value.filter(entry => !entry.read).length)

  async function markRead(ids: string[]) {
    const demoIds = ids.filter(id => !id.startsWith('live-'))
    readDemo.value = [...new Set([...readDemo.value, ...demoIds])]
    // Live notifications are marked one by one, so that "mark as read" on one entry does not mark all of them
    const liveIds = ids.filter(id => id.startsWith('live-')).map(id => Number(id.slice(5)))
    if (liveIds.length) {
      await Promise.all(liveIds.map(id => $fetch('/api/feedback/notifications', {
        method: 'POST',
        body: { id },
        query: session.value ? { session: session.value } : undefined
      }).catch(() => undefined)))
      await loadNotifications()
    }
  }

  return {
    settings,
    displayName,
    isPaused,
    setPaused,
    notifications,
    unreadCount,
    loadNotifications,
    markRead
  }
}
