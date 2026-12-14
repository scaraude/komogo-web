import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import type { ReactNode } from 'react'
import { getItemPreview } from '@/lib/item-preview'
import { isItemModule, type ItemModule } from '@/lib/item-types'
import { posterOf, titleFontSize, type Poster, type Segment, type Tone } from '@/lib/item-poster'
import { loadPhoto } from '@/lib/remote-photo'

const WIDTH = 1200
const HEIGHT = 630
const LEFT_WIDTH = 470

const INK = '#2B1B16'
const INK_MID = '#5C4A42'
const INK_SOFT = '#8A6A5E'
const PAPER = '#FFFDF7'
const LODGING_SHADE = 'rgba(30,58,36,0.55)'

const SECTION_COLORS: Record<ItemModule, string> = {
  transport: '#38657A',
  activity: '#6C4E92',
  meal: '#B0841F',
  lodging: '#3E7247',
}

const ICON_PATHS: Record<ItemModule, string[]> = {
  transport: [
    'M5 17h-1a2 2 0 0 1-2-2v-3l2-5a2 2 0 0 1 2-1h12a2 2 0 0 1 2 1l2 5v3a2 2 0 0 1-2 2h-1',
    'M5.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M14.5 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    'M9.5 17h5',
  ],
  activity: ['M3 20 10 6l4 7 2-3 5 10z'],
  meal: ['M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10'],
  lodging: ['M3 11 12 4l9 7v9H3z', 'M10 20v-6h4v6'],
}

const LOGO_WIDTH = 150
const LOGO_HEIGHT = 106

const fontFile = (name: string) => readFile(join(process.cwd(), 'assets/fonts', name))

const logoDataUrl = () =>
  readFile(join(process.cwd(), 'assets/brand', 'komogo-logo.png')).then(
    (data) => `data:image/png;base64,${data.toString('base64')}`,
  )

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string; module: string; item: string }> },
) {
  const { slug, module, item } = await params
  if (!isItemModule(module)) return new Response(null, { status: 404 })

  const preview = await getItemPreview(slug, module, item)
  if (!preview) return new Response(null, { status: 404 })

  const poster = posterOf(preview)
  const [baloo, nunitoBold, nunitoExtraBold, logo, photo] = await Promise.all([
    fontFile('Baloo2_800ExtraBold.ttf'),
    fontFile('Nunito_700Bold.ttf'),
    fontFile('Nunito_800ExtraBold.ttf'),
    logoDataUrl(),
    poster.photoUrl ? loadPhoto(poster.photoUrl) : Promise.resolve(null),
  ])

  return new ImageResponse(<PosterImage poster={poster} photo={photo} logo={logo} />, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Baloo', data: baloo, weight: 800, style: 'normal' },
      { name: 'Nunito', data: nunitoBold, weight: 700, style: 'normal' },
      { name: 'Nunito', data: nunitoExtraBold, weight: 800, style: 'normal' },
    ],
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}

function PosterImage({ poster, photo, logo }: { poster: Poster; photo: string | null; logo: string }) {
  const color = SECTION_COLORS[poster.module]
  const roomy = poster.quote == null
  return (
    <div
      style={{
        width: WIDTH,
        height: HEIGHT,
        display: 'flex',
        background: PAPER,
        color: INK,
        fontFamily: 'Nunito',
        position: 'relative',
      }}
    >
      {photo ? <PhotoSide photo={photo} /> : <ColorSide poster={poster} color={color} />}
      <InfoSide poster={poster} color={color} roomy={roomy} />
      <img
        src={logo}
        alt=""
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        style={{ position: 'absolute', right: 34, bottom: 26 }}
      />
    </div>
  )
}

function PhotoSide({ photo }: { photo: string }) {
  return (
    <div style={{ width: LEFT_WIDTH, height: HEIGHT, display: 'flex', position: 'relative', flexShrink: 0 }}>
      <img src={photo} alt="" width={LEFT_WIDTH} height={HEIGHT} style={{ objectFit: 'cover' }} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: LEFT_WIDTH,
          height: 160,
          backgroundImage: `linear-gradient(180deg, ${LODGING_SHADE}, rgba(30,58,36,0))`,
        }}
      />
    </div>
  )
}

function SectionIcon({ module, size, color, opacity = 1 }: { module: ItemModule; size: number; color: string; opacity?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ opacity }}
    >
      {ICON_PATHS[module].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  )
}

function ColorSide({ poster, color }: { poster: Poster; color: string }) {
  const showsTitle = poster.module !== 'lodging'
  return (
    <div
      style={{
        width: LEFT_WIDTH,
        height: HEIGHT,
        flexShrink: 0,
        background: color,
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        padding: '50px 46px 46px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ position: 'absolute', right: -60, bottom: -70, display: 'flex' }}>
        <SectionIcon module={poster.module} size={showsTitle ? 360 : 440} color="#fff" opacity={0.14} />
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 16,
          fontWeight: 800,
          fontSize: 38,
          letterSpacing: 4,
          textTransform: 'uppercase',
        }}
      >
        <SectionIcon module={poster.module} size={46} color="#fff" />
        {poster.kindLabel}
      </div>
      {showsTitle ? (
        <div
          style={{
            fontFamily: 'Baloo',
            fontSize: titleFontSize(poster.title),
            lineHeight: 1,
            marginTop: 22,
            display: 'block',
            lineClamp: 3,
          }}
        >
          {poster.title}
        </div>
      ) : null}
      {showsTitle ? <DateBlock poster={poster} color={color} /> : null}
    </div>
  )
}

function DateBlock({ poster, color }: { poster: Poster; color: string }) {
  return (
    <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      {poster.dateChip ? (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            background: '#fff',
            color,
            borderRadius: 22,
            padding: '12px 22px 8px',
            fontFamily: 'Baloo',
            fontSize: 50,
            lineHeight: 1,
            boxShadow: '0 6px 18px rgba(0,0,0,0.15)',
          }}
        >
          <span>{poster.dateChip.day}</span>
          {poster.dateChip.hour ? <span style={{ fontSize: 44, marginTop: 2 }}>{poster.dateChip.hour}</span> : null}
        </div>
      ) : null}
      <div style={{ marginTop: 16, fontSize: 24, fontWeight: 800, opacity: 0.85, display: 'block', lineClamp: 1 }}>
        {poster.komoTitle}
      </div>
    </div>
  )
}

function InfoSide({ poster, color, roomy }: { poster: Poster; color: string; roomy: boolean }) {
  const lineSize = roomy ? 62 : 50
  return (
    <div
      style={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: roomy ? 'center' : 'flex-start',
        padding: roomy ? '44px 52px 110px' : '44px 52px 70px',
      }}
    >
      {poster.headline ? (
        <div
          style={{
            fontFamily: 'Baloo',
            fontSize: roomy ? 88 : 72,
            lineHeight: 1,
            display: 'block',
            lineClamp: 2,
          }}
        >
          {poster.headline}
        </div>
      ) : null}
      {poster.stops.map((stop, index) => (
        <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 26, marginTop: index === 0 ? 0 : 6 }}>
          {poster.stops.some((other) => other.time) ? (
            <span style={{ fontFamily: 'Baloo', fontSize: roomy ? 104 : 80, lineHeight: 1, width: roomy ? 270 : 212, flexShrink: 0 }}>
              {stop.time ?? ''}
            </span>
          ) : null}
          <span
            style={{
              fontSize: roomy ? 62 : 50,
              fontWeight: 800,
              color: INK_MID,
              display: 'block',
              lineClamp: 1,
            }}
          >
            {index > 0 && !poster.stops.some((other) => other.time) ? `→ ${stop.place}` : stop.place}
          </span>
        </div>
      ))}
      {poster.lines.map((line, index) => (
        <Line
          key={index}
          segments={line}
          color={color}
          size={lineSize}
          marginTop={index === 0 && (poster.headline || poster.stops.length > 0) ? (roomy ? 26 : 20) : 6}
        />
      ))}
      {poster.quote ? <div style={{ flexGrow: 1, minHeight: 24 }} /> : null}
      {poster.quote ? (
        <div
          style={{
            fontSize: 42,
            fontWeight: 700,
            lineHeight: 1.22,
            color: INK_MID,
            paddingLeft: 26,
            marginRight: LOGO_WIDTH + 10,
            borderLeft: `8px solid ${color}`,
            display: 'block',
            lineClamp: 3,
          }}
        >
          {poster.quote}
        </div>
      ) : null}
    </div>
  )
}

function toneColor(tone: Tone, color: string): string {
  if (tone === 'accent') return color
  if (tone === 'soft') return INK_SOFT
  return INK
}

function SegmentIcon({ icon, size, color }: { icon: NonNullable<Segment['icon']>; size: number; color: string }): ReactNode {
  if (icon === 'check') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 12.5 9.5 18 20 6" />
      </svg>
    )
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
    </svg>
  )
}

function Line({ segments, color, size, marginTop }: { segments: Segment[]; color: string; size: number; marginTop: number }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.12,
        marginTop,
      }}
    >
      {groupsOf(segments).map((group, groupIndex) => (
        <div key={groupIndex} style={{ display: 'flex', alignItems: 'center' }}>
          {group.map((segment, index) => (
            <SegmentText key={index} segment={segment} color={color} size={size} />
          ))}
        </div>
      ))}
    </div>
  )
}

function groupsOf(segments: Segment[]): Segment[][] {
  return segments.reduce<Segment[][]>((groups, segment, index) => {
    const previous = segments[index - 1]
    const last = groups.at(-1)
    if (last && previous?.text === ' · ') last.push(segment)
    else groups.push([segment])
    return groups
  }, [])
}

function SegmentText({ segment, color, size }: { segment: Segment; color: string; size: number }) {
  return (
    <span
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        color: toneColor(segment.tone, color),
        fontWeight: segment.tone === 'soft' ? 700 : 800,
        whiteSpace: 'pre',
      }}
    >
      {segment.icon ? <SegmentIcon icon={segment.icon} size={Math.round(size * 0.8)} color={toneColor(segment.tone, color)} /> : null}
      {segment.text}
    </span>
  )
}
