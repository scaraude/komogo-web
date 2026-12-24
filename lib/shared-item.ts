import { isItemModule, type ItemModule } from './item-types'

export type SharedItem = { module: ItemModule; item: string; version: string | null }

type SearchValue = string | string[] | undefined

const ITEM_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const VERSION_PATTERN = /^[0-9a-z]{1,16}$/

function single(value: SearchValue): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

export function sharedItemOf(searchParams: Record<string, SearchValue>): SharedItem | null {
  const sheet = single(searchParams.sheet)
  const item = single(searchParams.item)
  if (!isItemModule(sheet) || !item || !ITEM_ID_PATTERN.test(item)) return null
  const version = single(searchParams.v)
  return { module: sheet, item, version: version && VERSION_PATTERN.test(version) ? version : null }
}

export function sharedItemQuery(shared: SharedItem | null): string {
  if (!shared) return ''
  return `?${new URLSearchParams({ sheet: shared.module, item: shared.item }).toString()}`
}

const ASKED_SHEETS = ['presence', 'dates', 'accommodation'] as const

export function linkQuery(searchParams: Record<string, SearchValue>): string {
  const shared = sharedItemOf(searchParams)
  if (shared) return sharedItemQuery(shared)
  const asked = ASKED_SHEETS.find((sheet) => sheet === single(searchParams.sheet))
  return asked ? `?sheet=${asked}` : ''
}

export function itemImagePath(slug: string, shared: SharedItem): string {
  const path = `/api/og/${encodeURIComponent(slug)}/${shared.module}/${shared.item}`
  return shared.version ? `${path}?v=${shared.version}` : path
}
