import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getEventPreview, type EventPreview } from '@/lib/event-preview'
import { crewOf, eventDatesLabel, type Crew } from '@/lib/invitation'
import { messagesFor, type Messages } from '@/lib/messages'

const WIDTH = 1200
const HEIGHT = 630

const INK = '#2B1B16'
const PAPER = '#FFFDF7'
const CREAM = '#F7F1E2'
const BRAND = '#DF402A'
const SUNSET = '#FA8E6E'
const SUNSET_SOFT = '#FBD9A8'
const LAVENDER = '#D1B2E2'
const AVATAR_TONES = [SUNSET_SOFT, LAVENDER, '#C9DDB4', '#F6C1B5']

const LOGO_WIDTH = 170
const LOGO_HEIGHT = 120
const LONG_TITLE = 26

const fontFile = (name: string) => readFile(join(process.cwd(), 'assets/fonts', name))

const logoDataUrl = () =>
  readFile(join(process.cwd(), 'assets/brand', 'komogo-logo.png')).then(
    (data) => `data:image/png;base64,${data.toString('base64')}`,
  )

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEventPreview(slug)
  if (!event) return new Response(null, { status: 404 })

  const [baloo, nunitoExtraBold, logo] = await Promise.all([
    fontFile('Baloo2_800ExtraBold.ttf'),
    fontFile('Nunito_800ExtraBold.ttf'),
    logoDataUrl(),
  ])

  return new ImageResponse(<KomoImage event={event} logo={logo} messages={messagesFor('fr')} />, {
    width: WIDTH,
    height: HEIGHT,
    fonts: [
      { name: 'Baloo', data: baloo, weight: 800, style: 'normal' },
      { name: 'Nunito', data: nunitoExtraBold, weight: 800, style: 'normal' },
    ],
    headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' },
  })
}

function KomoImage({ event, logo, messages }: { event: EventPreview; logo: string; messages: Messages }) {
  const crew = crewOf(event)
  return (
    <div
      style={{
        width: WIDTH,
        height: HEIGHT,
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Nunito',
        color: INK,
        backgroundImage: `linear-gradient(180deg, ${SUNSET_SOFT} 0%, ${SUNSET} 62%, ${BRAND} 100%)`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          right: 90,
          top: 150,
          width: 420,
          height: 420,
          borderRadius: 210,
          background: BRAND,
          opacity: 0.9,
        }}
      />
      <svg
        width={WIDTH + 80}
        height={260}
        viewBox="0 0 1200 260"
        preserveAspectRatio="none"
        style={{ position: 'absolute', left: -40, bottom: -10 }}
      >
        <path d="M0 90 C 180 20 330 150 520 100 S 860 10 1020 80 S 1180 120 1240 60 L1240 260 L0 260 Z" fill={LAVENDER} />
        <path d="M0 160 C 220 110 380 210 600 160 S 960 100 1240 150 L1240 260 L0 260 Z" fill={CREAM} />
      </svg>

      <div style={{ position: 'absolute', left: 0, top: 0, width: WIDTH, height: HEIGHT, padding: '56px 72px 64px', display: 'flex', flexDirection: 'column' }}>
        <img src={logo} alt="" width={LOGO_WIDTH} height={LOGO_HEIGHT} />
        <div style={{ marginTop: 'auto', fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.72 }}>
          {messages.waitingForYou}
        </div>
        <div
          style={{
            fontFamily: 'Baloo',
            fontSize: event.title.length > LONG_TITLE ? 80 : 96,
            lineHeight: 1.02,
            marginTop: 8,
            marginBottom: 26,
            maxWidth: 1000,
            display: 'block',
            lineClamp: 2,
          }}
        >
          {event.title}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Chip text={eventDatesLabel(event, messages, 'fr')} />
          {event.destination ? <Chip text={event.destination} /> : null}
          <div style={{ flexGrow: 1 }} />
          {event.participant_count > 0 ? <Avatars crew={crew} /> : null}
        </div>
      </div>
    </div>
  )
}

function Chip({ text }: { text: string }) {
  return (
    <div
      style={{
        display: 'block',
        lineClamp: 1,
        maxWidth: 520,
        background: 'rgba(255,253,247,0.92)',
        borderRadius: 999,
        padding: '14px 26px',
        fontSize: 30,
      }}
    >
      {text}
    </div>
  )
}

function Avatars({ crew }: { crew: Crew }) {
  const bubble = {
    width: 66,
    height: 66,
    borderRadius: 33,
    border: `4px solid ${PAPER}`,
    marginLeft: -16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: 'Baloo',
    fontSize: 30,
  } as const
  return (
    <div style={{ display: 'flex', paddingLeft: 16 }}>
      {crew.initials.map((initial, index) => (
        <div key={index} style={{ ...bubble, background: AVATAR_TONES[index % AVATAR_TONES.length] }}>
          {initial}
        </div>
      ))}
      {crew.rest > 0 ? <div style={{ ...bubble, background: INK, color: PAPER }}>{`+${crew.rest}`}</div> : null}
    </div>
  )
}
