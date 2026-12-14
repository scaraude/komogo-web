import { describe, expect, it } from 'vitest'
import type { ActivityPreview, LodgingPreview, MealPreview, TransportPreview } from './item-types'
import { hourLabel, itemDescription, itemTitle, lodgingStay, posterOf, titleFontSize, truncate } from './item-poster'

const transport: TransportPreview = {
  module: 'transport',
  komo_title: 'Week-end à Chamonix',
  title: "Voiture d'Alice",
  comment: null,
  mode: 'car',
  direction: 'aller',
  departure_city: 'Lyon',
  departure_time: '2027-01-29T15:30:00+00:00',
  arrival_city: 'Chamonix',
  arrival_time: '2027-01-29T18:15:00+00:00',
  total_seats: 4,
  occupant_count: 3,
}

const activity: ActivityPreview = {
  module: 'activity',
  komo_title: 'Week-end à Chamonix',
  title: 'Rando au lac Blanc',
  comment: 'Cinq heures aller-retour',
  date: '2027-01-30',
  start_time: '09:00:00',
  address: null,
  price: 0,
  price_type: null,
  max_participants: null,
  signup_count: 3,
}

const meal: MealPreview = {
  module: 'meal',
  komo_title: 'Week-end à Chamonix',
  title: 'Raclette',
  comment: null,
  date: '2027-01-30',
  slot: 'evening',
  is_restaurant: false,
  place_name: null,
  owner_count: 2,
  member_count: 7,
}

const lodging: LodgingPreview = {
  module: 'lodging',
  komo_title: 'Week-end à Chamonix',
  title: 'Chalet des Praz',
  comment: null,
  date: '2027-01-29',
  end_date: '2027-01-31',
  location: 'Les Praz',
  photo_url: null,
  price_type: 'total',
  price_amount: 960,
  capacity: 8,
  rating_value: 4.88,
  rating_count: 120,
  vote_count: 0,
  option_count: 2,
  member_count: 7,
  validated: false,
  booked: false,
}

const lineTexts = (lines: { text: string }[][]) => lines.map((line) => line.map((segment) => segment.text).join(''))

describe('posterOf', () => {
  it("donne l'heure saisie et les places libres du trajet", () => {
    const poster = posterOf(transport)
    expect(poster.kindLabel).toBe('Trajet')
    expect(poster.dateChip).toEqual({ day: 'ven. 29 janv.', hour: null })
    expect(poster.stops).toEqual([
      { time: '15h30', place: 'Lyon' },
      { time: '18h15', place: 'Chamonix' },
    ])
    expect(lineTexts(poster.lines)).toEqual(['3 à bord', '1 place libre'])
  })

  it('dit complet quand il ne reste aucune place', () => {
    expect(lineTexts(posterOf({ ...transport, occupant_count: 4 }).lines)).toEqual(['4 à bord', 'Complet'])
  })

  it("n'affiche pas d'heure pour un trajet à caler", () => {
    const poster = posterOf({
      ...transport,
      departure_time: '2026-12-30T00:00:00+00:00',
      arrival_time: null,
    })
    expect(poster.dateChip).toEqual({ day: 'mer. 30 déc.', hour: null })
    expect(poster.stops).toEqual([
      { time: null, place: 'Lyon' },
      { time: null, place: 'Chamonix' },
    ])
  })

  it('nomme un trajet sans nom par son mode et ses villes', () => {
    const unnamed = { ...transport, title: '' }
    expect(posterOf(unnamed).title).toBe('Voiture')
    expect(itemTitle(unnamed)).toBe('Voiture Lyon → Chamonix')
    expect(itemTitle({ ...unnamed, mode: 'other', arrival_city: null })).toBe('Trajet de Lyon')
  })

  it("affiche l'heure de l'activité dans l'étiquette et le prix gratuit", () => {
    const poster = posterOf(activity)
    expect(poster.dateChip).toEqual({ day: 'sam. 30 janv.', hour: '9h' })
    expect(lineTexts(poster.lines)).toEqual(['Gratuit', '3 y vont'])
    expect(poster.quote).toBe('« Cinq heures aller-retour »')
  })

  it("n'affiche pas d'étiquette sans date", () => {
    expect(posterOf({ ...activity, date: null }).dateChip).toBeNull()
  })

  it('donne le créneau du repas et des nombres, sans prénom', () => {
    const poster = posterOf(meal)
    expect(poster.dateChip).toEqual({ day: 'sam. 30 janv.', hour: 'soir' })
    expect(lineTexts(poster.lines)).toEqual(['2 aux fourneaux', '7 à table'])
  })

  it('compte les votes du logement en vote', () => {
    const poster = posterOf({ ...lodging, vote_count: 3 })
    expect(poster.headline).toBe('Chalet des Praz')
    expect(lineTexts(poster.lines)).toEqual(['960 € au total', '8 pers. · 4,9', '3 votes sur 7 · 2 options'])
  })

  it('montre le séjour du logement choisi', () => {
    const poster = posterOf({ ...lodging, validated: true, booked: true })
    expect(lineTexts(poster.lines).at(-1)).toBe('Réservé · 29 → 31 janv.')
  })

  it('coupe un commentaire trop long', () => {
    const poster = posterOf({ ...activity, comment: 'a'.repeat(300) })
    expect(poster.quote?.endsWith('… »')).toBe(true)
    expect(poster.quote!.length).toBeLessThan(150)
  })
})

describe('helpers', () => {
  it('écrit les heures à la française', () => {
    expect(hourLabel(9, 0)).toBe('9h')
    expect(hourLabel(18, 5)).toBe('18h05')
  })

  it('coupe avec des points de suspension', () => {
    expect(truncate('Chamonix-Mont-Blanc', 10)).toBe('Chamonix…')
    expect(truncate('  Lyon  ', 10)).toBe('Lyon')
  })

  it('réduit le titre quand il est long', () => {
    expect(titleFontSize('Raclette')).toBeGreaterThan(titleFontSize('Une très longue randonnée jusqu’au refuge du Goûter'))
  })

  it('résume un séjour sur deux mois', () => {
    expect(lodgingStay('2027-01-30', '2027-02-02')).toBe('30 janv. → 2 févr.')
  })

  it("décrit l'élément pour l'aperçu texte", () => {
    expect(itemDescription(transport)).toBe('ven. 29 janv. · 3 à bord · 1 place libre')
  })
})
