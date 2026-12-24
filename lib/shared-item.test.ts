import { describe, expect, it } from 'vitest'
import { itemImagePath, linkQuery, sharedItemOf, sharedItemQuery } from './shared-item'

const ITEM = '60000000-0000-4000-8000-000000000001'

describe('sharedItemOf', () => {
  it('lit le module, l’élément et la version', () => {
    expect(sharedItemOf({ sheet: 'transport', item: ITEM, v: 'k3x9' })).toEqual({
      module: 'transport',
      item: ITEM,
      version: 'k3x9',
    })
  })

  it('ignore un module inconnu ou un identifiant invalide', () => {
    expect(sharedItemOf({ sheet: 'presence', item: ITEM })).toBeNull()
    expect(sharedItemOf({ sheet: 'meal', item: 'pas-un-uuid' })).toBeNull()
    expect(sharedItemOf({})).toBeNull()
  })

  it('écarte une version suspecte', () => {
    expect(sharedItemOf({ sheet: 'meal', item: ITEM, v: '../x' })?.version).toBeNull()
  })
})

describe('liens', () => {
  it('garde la feuille et l’élément pour l’app', () => {
    expect(sharedItemQuery({ module: 'lodging', item: ITEM, version: 'a' })).toBe(`?sheet=lodging&item=${ITEM}`)
    expect(sharedItemQuery(null)).toBe('')
  })

  it('garde la question posée par une relance', () => {
    for (const sheet of ['presence', 'dates', 'accommodation']) {
      expect(linkQuery({ sheet })).toBe(`?sheet=${sheet}`)
    }
    expect(linkQuery({ sheet: 'lodging', item: ITEM, v: 'a' })).toBe(`?sheet=lodging&item=${ITEM}`)
    expect(linkQuery({ sheet: 'meal' })).toBe('')
    expect(linkQuery({ sheet: '"><script>' })).toBe('')
    expect(linkQuery({})).toBe('')
  })

  it("recopie la version dans l'URL de l'image", () => {
    expect(itemImagePath('komo-de-demo', { module: 'meal', item: ITEM, version: 'a1' })).toBe(
      `/api/og/komo-de-demo/meal/${ITEM}?v=a1`,
    )
  })
})
