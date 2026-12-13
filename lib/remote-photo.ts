const PHOTO_TIMEOUT_MS = 4000
const PHOTO_MAX_BYTES = 4 * 1024 * 1024
const DRAWABLE_TYPES = ['image/jpeg', 'image/png']
const AIRBNB_IMAGE_HOST_SUFFIX = 'muscache.com'
const AIRBNB_IMAGE_WIDTH_PARAM = 'im_w'

export function photoSourceUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.protocol !== 'https:') return null
    if (parsed.hostname.endsWith(AIRBNB_IMAGE_HOST_SUFFIX)) {
      parsed.search = ''
      parsed.searchParams.set(AIRBNB_IMAGE_WIDTH_PARAM, '720')
    }
    return parsed.href
  } catch {
    return null
  }
}

export async function loadPhoto(url: string): Promise<string | null> {
  const source = photoSourceUrl(url)
  if (!source) return null
  try {
    const response = await fetch(source, {
      signal: AbortSignal.timeout(PHOTO_TIMEOUT_MS),
      headers: { Accept: DRAWABLE_TYPES.join(', ') },
    })
    if (!response.ok) return null
    const type = (response.headers.get('content-type') ?? '').split(';')[0]?.trim() ?? ''
    if (!DRAWABLE_TYPES.includes(type)) return null
    const bytes = await response.arrayBuffer()
    if (bytes.byteLength === 0 || bytes.byteLength > PHOTO_MAX_BYTES) return null
    return `data:${type};base64,${Buffer.from(bytes).toString('base64')}`
  } catch {
    return null
  }
}
