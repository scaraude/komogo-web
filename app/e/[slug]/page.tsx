import type { Metadata } from 'next'
import Image from 'next/image'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'
import QRCode from 'qrcode'
import { getEventPreview } from '@/lib/event-preview'
import { getItemPreview } from '@/lib/item-preview'
import { itemDescription, itemTitle } from '@/lib/item-poster'
import { itemImagePath, sharedItemOf, sharedItemQuery } from '@/lib/shared-item'
import { crewOf, eventDatesLabel, previewDescription } from '@/lib/invitation'
import { clientEnv } from '@/lib/env/client'
import { crewCount, messagesFor } from '@/lib/messages'
import { requestLocale } from '@/lib/request-locale'
import { APP_STORE_ID, detectPlatform, eventShareLink, INSTALL_PARAM, storeUrlFor } from '@/lib/store'
import { CrewAvatars } from './CrewAvatars'
import { InviteActions } from './InviteActions'
import { SunsetBackdrop } from './SunsetBackdrop'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function previewMetadata(title: string, description: string, image: string, appArgument: string): Metadata {
  return {
    title,
    description,
    openGraph: { title, description, siteName: 'Komogo', type: 'website', images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
    itunes: { appId: APP_STORE_ID, appArgument },
  }
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const shared = sharedItemOf(await searchParams)
  const appArgument = eventShareLink(slug, sharedItemQuery(shared))

  if (shared) {
    const item = await getItemPreview(slug, shared.module, shared.item).catch((error: unknown) => {
      console.error(error)
      return null
    })
    if (item) {
      return previewMetadata(
        `${itemTitle(item)} · ${item.komo_title}`,
        itemDescription(item),
        `${clientEnv.siteUrl}${itemImagePath(slug, shared)}`,
        appArgument,
      )
    }
  }

  const event = await getEventPreview(slug)
  if (!event) return {}

  const locale = await requestLocale()
  return previewMetadata(
    event.title,
    previewDescription(event, messagesFor(locale), locale),
    `${clientEnv.siteUrl}/api/og/${slug}`,
    appArgument,
  )
}

async function redirectToStoreWhenAsked(search: Record<string, string | string[] | undefined>) {
  if (search[INSTALL_PARAM] === undefined) return
  const store = storeUrlFor(detectPlatform((await headers()).get('user-agent') ?? ''))
  if (store) redirect(store)
}

export default async function EventInvitationPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const search = await searchParams
  await redirectToStoreWhenAsked(search)

  const itemQuery = sharedItemQuery(sharedItemOf(search))
  const event = await getEventPreview(slug)
  if (!event) notFound()

  const locale = await requestLocale()
  const messages = messagesFor(locale)
  const crew = crewOf(event)
  const shareUrl = `${clientEnv.siteUrl}/e/${slug}`
  const qrSvg = await QRCode.toString(eventShareLink(slug, itemQuery), {
    type: 'svg',
    margin: 0,
    color: { dark: '#2B1B16', light: '#00000000' },
  })

  return (
    <main className="min-h-dvh w-full bg-paper lg:grid lg:grid-cols-[1fr_460px]">
      <section className="relative overflow-hidden bg-linear-to-b from-sunset-soft via-sunset via-62% to-terracotta px-[22px] pb-[64px] pt-4 lg:flex lg:min-h-dvh lg:flex-col lg:px-14 lg:pb-[220px] lg:pt-11">
        <SunsetBackdrop />
        <div className="relative flex items-center justify-between">
          <Image src="/komogo-logo.png" alt="Komogo" width={640} height={453} priority className="h-auto w-[74px] lg:w-[108px]" />
        </div>

        <div className="relative mt-6 lg:mt-auto">
          <p className="text-[12px] font-extrabold uppercase tracking-[1.8px] text-ink/70 lg:text-[14px]">
            {messages.waitingForYou}
          </p>
          <h1
            className="mt-1.5 text-[34px] font-bold leading-[1.08] text-ink [overflow-wrap:anywhere] lg:max-w-[640px] lg:text-[64px] lg:leading-[1.02]"
            style={{ fontFamily: 'var(--font-fredoka)' }}
          >
            {event.title}
          </h1>
          <div className="mt-3.5 flex flex-wrap gap-2">
            <span className="rounded-full bg-paper/90 px-[13px] py-[7px] text-[13px] font-extrabold text-ink lg:px-[18px] lg:py-2.5 lg:text-[16px]">
              {eventDatesLabel(event, messages, locale)}
            </span>
            {event.destination && (
              <span className="rounded-full bg-paper/90 px-[13px] py-[7px] text-[13px] font-extrabold text-ink [overflow-wrap:anywhere] lg:px-[18px] lg:py-2.5 lg:text-[16px]">
                {event.destination}
              </span>
            )}
          </div>
          {event.participant_count > 0 && (
            <div className="mt-6 hidden items-center gap-3.5 font-extrabold text-on-dark lg:flex">
              <CrewAvatars crew={crew} size="lg" />
              {crewCount(messages, event.participant_count)}
            </div>
          )}
        </div>
      </section>

      <section className="relative mx-auto -mt-[26px] flex w-full max-w-[440px] flex-col px-[18px] pb-8 lg:mt-0 lg:max-w-none lg:justify-center lg:px-11 lg:py-14">
        {event.participant_count > 0 && (
          <div className="mb-5 flex items-center gap-3 rounded-[22px] bg-card p-4 shadow-[0_6px_18px_rgba(43,27,22,0.08)] lg:hidden">
            <CrewAvatars crew={crew} />
            <span>
              <b className="block text-[15px] text-ink">{crewCount(messages, event.participant_count)}</b>
              <span className="text-[13px] font-semibold text-muted">{messages.andYou}</span>
            </span>
          </div>
        )}
        <InviteActions slug={slug} itemQuery={itemQuery} shareUrl={shareUrl} qrSvg={qrSvg} messages={messages} />
      </section>
    </main>
  )
}
