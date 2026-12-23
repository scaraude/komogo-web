import type { EventPreview } from './event-preview'
import { formatEventDates } from './format'
import type { Locale } from './locale'
import { crewCount, type Messages } from './messages'

export const SHOWN_AVATARS = 4

export type Crew = { initials: string[]; rest: number }

export function crewOf(event: Pick<EventPreview, 'initials' | 'participant_count'>): Crew {
  const initials = event.initials.slice(0, SHOWN_AVATARS)
  return { initials, rest: Math.max(event.participant_count - initials.length, 0) }
}

export function eventDatesLabel(event: Pick<EventPreview, 'date_start' | 'date_end'>, messages: Messages, locale: Locale) {
  return formatEventDates(event.date_start, event.date_end, { fallback: messages.datesToBeSet, locale })
}

export function previewDescription(event: EventPreview, messages: Messages, locale: Locale): string {
  const parts = [eventDatesLabel(event, messages, locale), event.destination]
  if (event.participant_count > 0) parts.push(crewCount(messages, event.participant_count))
  return `${parts.filter(Boolean).join(' · ')}. ${messages.joinTheKomo}.`
}
