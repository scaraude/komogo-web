export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=fr.komogo.app'
export const APP_STORE_ID = '6801566470'
export const APP_STORE_URL = `https://apps.apple.com/fr/app/komogo/id${APP_STORE_ID}`

const APP_SCHEME = 'komogo'

export const WEB_APP_URL = 'https://app.komogo.fr'
export const SITE_URL = 'https://www.komogo.fr'
const UNIVERSAL_LINK_ORIGIN = 'https://komogo.fr'
export const INSTALL_PARAM = 'install'

export function eventDeepLink(slug: string, query = '') {
  return `${APP_SCHEME}://e/${slug}${query}`
}

export function eventAndroidIntentLink(slug: string, query = '') {
  return `intent://e/${slug}${query}#Intent;scheme=${APP_SCHEME};package=fr.komogo.app;S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)};end`
}

export function eventWebAppLink(slug: string, query = '') {
  return `${WEB_APP_URL}/e/${slug}${query}`
}

export function eventShareLink(slug: string, query = '') {
  return `${SITE_URL}/e/${slug}${query}`
}

function withInstallParam(query: string) {
  return query ? `${query}&${INSTALL_PARAM}=1` : `?${INSTALL_PARAM}=1`
}

export function eventInstallLink(slug: string, platform: Platform, query = '') {
  if (platform === 'android') return eventAndroidIntentLink(slug, query)
  return `${UNIVERSAL_LINK_ORIGIN}/e/${slug}${withInstallParam(query)}`
}

export function storeUrlFor(platform: Platform): string | null {
  if (platform === 'ios') return APP_STORE_URL
  if (platform === 'android') return PLAY_STORE_URL
  return null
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
