import { describe, expect, it } from 'vitest'
import type { EventPreview } from './event-preview'
import { crewOf, previewDescription } from './invitation'
import { messagesFor } from './messages'

const event: EventPreview = {
  title: 'Week-end à Chamonix',
  date_start: '2027-01-29',
  date_end: '2027-01-31',
  destination: 'Chamonix-Mont-Blanc',
  participant_count: 6,
  initials: ['A', 'B', 'E', 'C', 'D'],
}

describe('crewOf', () => {
  it('shows four initials and counts the rest', () => {
    expect(crewOf(event)).toEqual({ initials: ['A', 'B', 'E', 'C'], rest: 2 })
  })
})

describe('previewDescription', () => {
  it('sums up dates, place and crew', () => {
    expect(previewDescription(event, messagesFor('fr'), 'fr')).toBe(
      '29 → 31 janvier · Chamonix-Mont-Blanc · 6 partant·es. Rejoins le Komo.',
    )
  })

  it('asks for a vote when the dates are not set, and skips an empty crew', () => {
    const open = { ...event, date_start: null, date_end: null, destination: null, participant_count: 0, initials: [] }
    expect(previewDescription(open, messagesFor('fr'), 'fr')).toBe('Dates au vote. Rejoins le Komo.')
  })
})
