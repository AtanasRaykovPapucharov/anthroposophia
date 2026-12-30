import { defineBoot } from '#q-app'
import { createI18n } from 'vue-i18n'
import { LOADERS } from '@/i18n'

export const SUPPORTED_LOCALES = Object.keys(LOADERS)
export const DEFAULT_LOCALE = 'en-US'
const STORAGE_KEY = 'anthroposophia-locale'

// map a browser language tag (e.g. "de-AT", "ja-JP") to one of our locales
function matchLocale(tag = '') {
  const lower = tag.toLowerCase()
  if (lower.startsWith('bg')) return 'bg'
  if (lower.startsWith('ru')) return 'ru'
  if (lower.startsWith('de')) return 'de'
  if (lower.startsWith('ja')) return 'ja'
  if (lower.startsWith('en')) return 'en-US'
  return null
}

function getInitialLocale() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && SUPPORTED_LOCALES.includes(saved)) return saved
  } catch {
    // storage unavailable — fall through
  }
  if (typeof navigator !== 'undefined') {
    const candidates = navigator.languages?.length ? navigator.languages : [navigator.language]
    for (const tag of candidates) {
      const match = matchLocale(tag)
      if (match) return match
    }
  }
  return DEFAULT_LOCALE
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'en-US',
  // every language has all keys (checked by scripts/check-i18n.mjs), so the fallback
  // language is not downloaded up front
  fallbackWarn: false,
  missingWarn: import.meta.env.DEV,
  globalInjection: true,
  messages: {},
})

const loaded = new Set()

/** Downloads a language's messages once; resolves when they can be shown. */
export async function loadLocaleMessages(locale) {
  if (loaded.has(locale) || !LOADERS[locale]) return
  const mod = await LOADERS[locale]()
  i18n.global.setLocaleMessage(locale, mod.default)
  loaded.add(locale)
}

export function saveLocale(locale) {
  try {
    localStorage.setItem(STORAGE_KEY, locale)
  } catch {
    // ignore
  }
}

export default defineBoot(async ({ app }) => {
  await loadLocaleMessages(i18n.global.locale.value)
  app.use(i18n)
})
