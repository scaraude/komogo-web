import type {
  ActivityPreview,
  ItemModule,
  ItemPreview,
  LodgingPreview,
  MealPreview,
  TransportPreview,
} from './item-types'

export type Tone = 'ink' | 'soft' | 'accent'

export type Segment = { text: string; tone: Tone; icon?: 'check' | 'star' }

export type Stop = { time: string | null; place: string }

export type DateChip = { day: string; hour: string | null }

export type Poster = {
  module: ItemModule
  kindLabel: string
  title: string
  komoTitle: string
  dateChip: DateChip | null
  photoUrl: string | null
  headline: string | null
  stops: Stop[]
  lines: Segment[][]
  quote: string | null
}

const KIND_LABELS: Record<ItemModule, string> = {
  transport: 'Trajet',
  activity: 'Activité',
  meal: 'Repas',
  lodging: 'Logement',
}

const SLOT_LABELS: Record<string, string> = {
  morning: 'matin',
  noon: 'midi',
  afternoon: 'après-midi',
  evening: 'soir',
}

const TITLE_MAX = 70
const HEADLINE_MAX = 60
const QUOTE_MAX = 140

export function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/[\s,;:.-]+$/, '')}…`
}

export function plural(count: number, one: string, many: string): string {
  return `${count} ${count > 1 ? many : one}`
}

function dayOfDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

const DATE_ONLY_CLOCK = '00:00'

export function hourLabel(hours: number, minutes: number): string {
  return minutes === 0 ? `${hours}h` : `${hours}h${String(minutes).padStart(2, '0')}`
}

function hourOfClock(clock: string): string {
  const [hours = 0, minutes = 0] = clock.split(':').map(Number)
  return hourLabel(hours, minutes)
}

export function legHour(timestamp: string | null): string | null {
  const clock = timestamp?.slice(11, 16)
  return !clock || clock === DATE_ONLY_CLOCK ? null : hourOfClock(clock)
}

function legDay(timestamp: string): string {
  return dayOfDate(timestamp.slice(0, 10))
}

const MODE_LABELS: Record<string, string> = {
  car: 'Voiture',
  train: 'Train',
  bus: 'Bus',
  plane: 'Avion',
  rental: 'Location',
}

function modeLabel(mode: string): string {
  return MODE_LABELS[mode] ?? 'Trajet'
}

export function transportTitle(preview: TransportPreview): string {
  const label = preview.title.trim()
  if (label) return label
  const mode = modeLabel(preview.mode)
  const from = preview.departure_city?.trim()
  const to = preview.arrival_city?.trim()
  if (from && to) return `${mode} ${from} → ${to}`
  if (from) return `${mode} de ${from}`
  if (to) return `${mode} à ${to}`
  return mode
}

export function itemTitle(preview: ItemPreview): string {
  return preview.module === 'transport' ? transportTitle(preview) : preview.title.trim()
}

export function priceLabel(amount: number): string {
  const rounded = Math.round(amount * 100) / 100
  return `${rounded.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €`
}

function quoteOf(comment: string | null): string | null {
  return comment ? `«\u00a0${truncate(comment, QUOTE_MAX)}\u00a0»` : null
}

function transportPoster(preview: TransportPreview): Partial<Poster> {
  const stops: Stop[] = []
  if (preview.departure_city) {
    stops.push({
      time: legHour(preview.departure_time),
      place: truncate(preview.departure_city, 28),
    })
  }
  if (preview.arrival_city) {
    stops.push({
      time: legHour(preview.arrival_time),
      place: truncate(preview.arrival_city, 28),
    })
  }
  const lines: Segment[][] = [[{ text: `${preview.occupant_count} à bord`, tone: 'ink' }]]
  if (preview.total_seats != null) {
    const free = Math.max(0, preview.total_seats - preview.occupant_count)
    lines.push([
      {
        text: free === 0 ? 'Complet' : plural(free, 'place libre', 'places libres'),
        tone: 'accent',
      },
    ])
  }
  const label = preview.title.trim()
  return {
    title: truncate(label || modeLabel(preview.mode), TITLE_MAX),
    dateChip: preview.departure_time ? { day: legDay(preview.departure_time), hour: null } : null,
    stops,
    lines,
  }
}

function activityPrice(preview: ActivityPreview): string | null {
  if (preview.price == null) return null
  if (preview.price === 0) return 'Gratuit'
  return preview.price_type === 'per_person'
    ? `${priceLabel(preview.price)} / pers.`
    : `${priceLabel(preview.price)} au total`
}

function signupLabel(count: number): string {
  if (count === 0) return 'Personne encore'
  return count === 1 ? '1 y va' : `${count} y vont`
}

function activityPoster(preview: ActivityPreview): Partial<Poster> {
  const lines: Segment[][] = []
  const price = activityPrice(preview)
  if (price) lines.push([{ text: price, tone: 'ink' }])
  const signups: Segment[] = [{ text: signupLabel(preview.signup_count), tone: 'ink' }]
  if (preview.max_participants != null) {
    signups.push({ text: ` · ${plural(preview.max_participants, 'place', 'places')}`, tone: 'soft' })
  }
  lines.push(signups)
  return {
    dateChip: preview.date
      ? { day: dayOfDate(preview.date), hour: preview.start_time ? hourOfClock(preview.start_time) : null }
      : null,
    headline: preview.address ? truncate(preview.address, HEADLINE_MAX) : null,
    lines,
  }
}

function mealPoster(preview: MealPreview): Partial<Poster> {
  const lines: Segment[][] = []
  if (!preview.is_restaurant && preview.owner_count > 0) {
    lines.push([{ text: `${preview.owner_count} aux fourneaux`, tone: 'ink' }])
  }
  lines.push([{ text: `${preview.member_count} à table`, tone: 'ink' }])
  const headline = preview.place_name ?? (preview.is_restaurant ? 'Au resto' : null)
  return {
    dateChip: preview.date
      ? { day: dayOfDate(preview.date), hour: preview.slot ? SLOT_LABELS[preview.slot] ?? null : null }
      : null,
    headline: headline ? truncate(headline, HEADLINE_MAX) : null,
    lines,
  }
}

function lodgingPrice(preview: LodgingPreview): string | null {
  if (preview.price_type === 'free') return 'Gratuit'
  if (preview.price_amount == null) return null
  return preview.price_type === 'per_night'
    ? `${priceLabel(preview.price_amount)} / nuit`
    : `${priceLabel(preview.price_amount)} au total`
}

function dayNumber(isoDate: string): string {
  return String(Number(isoDate.slice(8, 10)))
}

function dayMonthOfDate(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export function lodgingStay(start: string | null, end: string | null): string | null {
  if (!start) return null
  if (!end || end === start) return dayMonthOfDate(start)
  const endLabel = dayMonthOfDate(end)
  if (start.slice(0, 7) === end.slice(0, 7)) return `${dayNumber(start)} → ${endLabel}`
  return `${dayMonthOfDate(start)} → ${endLabel}`
}

function votesLabel(votes: number, members: number): string {
  if (votes === 0) return 'Pas encore de vote'
  return `${plural(votes, 'vote', 'votes')} sur ${members}`
}

function joined(segments: Segment[]): Segment[] {
  return segments.flatMap((segment, index) =>
    index === 0 ? [segment] : [{ text: ' · ', tone: 'soft' as const }, segment],
  )
}

function lodgingPoster(preview: LodgingPreview): Partial<Poster> {
  const lines: Segment[][] = []
  const price = lodgingPrice(preview)
  if (price) lines.push([{ text: price, tone: 'ink' }])

  const details: Segment[] = []
  if (preview.capacity != null) details.push({ text: `${preview.capacity} pers.`, tone: 'soft' })
  if (preview.rating_value != null) {
    details.push({
      text: preview.rating_value.toLocaleString('fr-FR', { maximumFractionDigits: 1 }),
      tone: 'soft',
      icon: 'star',
    })
  }
  if (details.length > 0) lines.push(joined(details))

  if (preview.validated) {
    const stay = lodgingStay(preview.date, preview.end_date)
    lines.push(
      joined([
        { text: preview.booked ? 'Réservé' : 'Choisi', tone: 'accent', icon: 'check' },
        ...(stay ? [{ text: stay, tone: 'soft' as const }] : []),
      ]),
    )
  } else {
    lines.push(
      joined([
        { text: votesLabel(preview.vote_count, preview.member_count), tone: 'accent' },
        { text: plural(preview.option_count, 'option', 'options'), tone: 'soft' },
      ]),
    )
  }

  return {
    headline: truncate(preview.title, HEADLINE_MAX),
    photoUrl: preview.photo_url,
    lines,
  }
}

function moduleParts(preview: ItemPreview): Partial<Poster> {
  switch (preview.module) {
    case 'transport':
      return transportPoster(preview)
    case 'activity':
      return activityPoster(preview)
    case 'meal':
      return mealPoster(preview)
    case 'lodging':
      return lodgingPoster(preview)
  }
}

export function posterOf(preview: ItemPreview): Poster {
  return {
    module: preview.module,
    kindLabel: KIND_LABELS[preview.module],
    title: truncate(itemTitle(preview), TITLE_MAX),
    komoTitle: truncate(preview.komo_title, 40),
    dateChip: null,
    photoUrl: null,
    headline: null,
    stops: [],
    lines: [],
    quote: quoteOf(preview.comment),
    ...moduleParts(preview),
  }
}

export function titleFontSize(title: string): number {
  if (title.length <= 16) return 78
  if (title.length <= 28) return 64
  if (title.length <= 44) return 54
  return 46
}

export function itemDescription(preview: ItemPreview): string {
  const poster = posterOf(preview)
  const parts = [
    poster.dateChip ? [poster.dateChip.day, poster.dateChip.hour].filter(Boolean).join(' ') : null,
    ...poster.lines.map((line) => line.map((segment) => segment.text).join('')),
  ].filter((part): part is string => Boolean(part))
  return parts.join(' · ')
}
