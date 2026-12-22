export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=fr.komogo.app'
export const APP_STORE_URL = 'https://apps.apple.com/fr/app/komogo/id6801566470'

const APP_SCHEME = 'komogo'

export const WEB_APP_URL = 'https://app.komogo.fr'

export function eventDeepLink(slug: string, query = '') {
  return `${APP_SCHEME}://e/${slug}${query}`
}

export function eventAndroidIntentLink(slug: string, query = '') {
  return `intent://e/${slug}${query}#Intent;scheme=${APP_SCHEME};package=fr.komogo.app;S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`
}

export function eventWebAppLink(slug: string, query = '') {
  return `${WEB_APP_URL}/e/${slug}${query}`
}

export function authConfirmDeepLink(search: string) {
  return `${APP_SCHEME}:///auth/confirm${search ? `?${search}` : ''}`
}

export type Platform = 'android' | 'ios' | 'desktop'

export function detectPlatform(userAgent: string): Platform {
  if (/android/i.test(userAgent)) return 'android'
  if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios'
  return 'desktop'
}
