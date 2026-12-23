import { describe, expect, it } from 'vitest'
import { eventInstallLink, eventWebAppLink, PLAY_STORE_URL, storeUrlFor } from './store'

describe('eventWebAppLink', () => {
  it('opens the Komo in the web app', () => {
    expect(eventWebAppLink('week-end')).toBe('https://app.komogo.fr/e/week-end')
  })

  it('keeps the shared item', () => {
    expect(eventWebAppLink('week-end', '?item=meal:42')).toBe('https://app.komogo.fr/e/week-end?item=meal:42')
  })
})

describe('eventInstallLink', () => {
  it('sends an iPhone through the other associated domain, so iOS opens the app when it is installed', () => {
    expect(eventInstallLink('week-end', 'ios')).toBe('https://komogo.fr/e/week-end?install=1')
  })

  it('keeps the shared item on iPhone', () => {
    expect(eventInstallLink('week-end', 'ios', '?item=meal:42')).toBe('https://komogo.fr/e/week-end?item=meal:42&install=1')
  })

  it('lets Android fall back to Google Play when the app is missing', () => {
    expect(eventInstallLink('week-end', 'android')).toContain(`S.browser_fallback_url=${encodeURIComponent(PLAY_STORE_URL)}`)
  })
})

describe('storeUrlFor', () => {
  it('has no store on a computer', () => {
    expect(storeUrlFor('desktop')).toBeNull()
  })
})
