import { describe, expect, it } from 'vitest'
import { eventWebAppLink } from './store'

describe('eventWebAppLink', () => {
  it('opens the Komo in the web app', () => {
    expect(eventWebAppLink('week-end')).toBe('https://app.komogo.fr/e/week-end')
  })

  it('keeps the shared item', () => {
    expect(eventWebAppLink('week-end', '?item=meal:42')).toBe('https://app.komogo.fr/e/week-end?item=meal:42')
  })
})
