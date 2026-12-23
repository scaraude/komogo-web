import { describe, it, expect } from 'vitest'
import { crewCount, messagesFor } from './messages'

describe('messagesFor', () => {
  it('ne contient que des chaînes, transmissibles aux Client Components', () => {
    for (const locale of ['fr', 'en'] as const) {
      for (const value of Object.values(messagesFor(locale))) {
        expect(typeof value).toBe('string')
      }
    }
  })
})

describe('crewCount', () => {
  it('accorde selon le nombre de partants', () => {
    expect(crewCount(messagesFor('fr'), 1)).toBe('1 partant·e')
    expect(crewCount(messagesFor('fr'), 4)).toBe('4 partant·es')
    expect(crewCount(messagesFor('en'), 1)).toBe('1 going')
    expect(crewCount(messagesFor('en'), 4)).toBe('4 going')
  })
})
