export const ITEM_MODULES = ['transport', 'activity', 'meal', 'lodging'] as const

export type ItemModule = (typeof ITEM_MODULES)[number]

type PreviewBase = {
  komo_title: string
  title: string
  comment: string | null
}

export type TransportPreview = PreviewBase & {
  module: 'transport'
  mode: string
  direction: string
  departure_city: string | null
  departure_time: string | null
  arrival_city: string | null
  arrival_time: string | null
  total_seats: number | null
  occupant_count: number
}

export type ActivityPreview = PreviewBase & {
  module: 'activity'
  date: string | null
  start_time: string | null
  address: string | null
  price: number | null
  price_type: string | null
  max_participants: number | null
  signup_count: number
}

export type MealPreview = PreviewBase & {
  module: 'meal'
  date: string | null
  slot: string | null
  is_restaurant: boolean
  place_name: string | null
  owner_count: number
  member_count: number
}

export type LodgingPreview = PreviewBase & {
  module: 'lodging'
  date: string | null
  end_date: string | null
  location: string | null
  photo_url: string | null
  price_type: string | null
  price_amount: number | null
  capacity: number | null
  rating_value: number | null
  rating_count: number | null
  vote_count: number
  option_count: number
  member_count: number
  validated: boolean
  booked: boolean
}

export type ItemPreview = TransportPreview | ActivityPreview | MealPreview | LodgingPreview

export function isItemModule(value: unknown): value is ItemModule {
  return ITEM_MODULES.includes(value as ItemModule)
}
