import { cache } from 'react'
import { createAnonClient } from './supabase/anon'
import type { ItemModule, ItemPreview } from './item-types'

export const getItemPreview = cache(
  async (slug: string, module: ItemModule, item: string): Promise<ItemPreview | null> => {
    const supabase = createAnonClient()
    const { data, error } = await supabase.rpc('get_item_preview', {
      p_slug: slug,
      p_module: module,
      p_item: item,
    })
    if (error) {
      throw new Error(`get_item_preview a échoué pour « ${slug} / ${module} / ${item} » : ${error.message}`)
    }
    return (data as ItemPreview | null) ?? null
  },
)
