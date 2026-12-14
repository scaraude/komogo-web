import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { getEventPreview } from '@/lib/event-preview'
import { getItemPreview } from '@/lib/item-preview'
import { itemDescription, itemTitle } from '@/lib/item-poster'
import { itemImagePath, sharedItemOf, sharedItemQuery } from '@/lib/shared-item'
import { formatEventDates } from '@/lib/format'
import { clientEnv } from '@/lib/env/client'
import { alreadyIn, messagesFor } from '@/lib/messages'
import { requestLocale } from '@/lib/request-locale'
import { OpenInApp } from './OpenInApp'

type PageProps = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

function previewMetadata(title: string, description: string, image: string): Metadata {
  return {
    title,
    description,
    openGraph: { title, description, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const shared = sharedItemOf(await searchParams)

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
      )
    }
  }

  const event = await getEventPreview(slug)
  if (!event) return {}

  return previewMetadata(
    `${event.title} · Komogo`,
    event.destination ? `Rejoins l'event à ${event.destination} !` : `Rejoins l'event sur Komogo !`,
    `${clientEnv.siteUrl}/api/og/${slug}`,
  )
}

export default async function EventInterstitialPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const itemQuery = sharedItemQuery(sharedItemOf(await searchParams))
  const event = await getEventPreview(slug)
  if (!event) notFound()

  const locale = await requestLocale()
  const messages = messagesFor(locale)
  const dateLabel = formatEventDates(event.date_start, event.date_end, {
    fallback: messages.datesToBeSet,
    locale,
  })
  const inviteUrl = `${clientEnv.siteUrl}/e/${slug}`

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[440px] flex-col px-6 pb-10 pt-8">
      <header className="flex items-center justify-center gap-2">
        <Image src="/komo-mark.png" alt="" width={1280} height={486} className="h-auto w-[40px]" />
        <span className="text-[18px] font-bold tracking-[0.5px] text-ink" style={{ fontFamily: 'var(--font-fredoka)' }}>
          Komogo
        </span>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center py-8 text-center">
        <p className="text-[14px] font-bold uppercase tracking-[2px] text-terracotta">
          {messages.crewInvitesYou}
        </p>

        <h1 className="mt-3 text-[32px] font-bold leading-[1.15] text-ink" style={{ fontFamily: 'var(--font-fredoka)' }}>
          {event.title}
        </h1>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <span className="rounded-full border-[1.5px] border-line bg-card px-4 py-2 text-[14px] text-ink">
            📅 {dateLabel}
          </span>
          {event.destination && (
            <span className="rounded-full border-[1.5px] border-line bg-card px-4 py-2 text-[14px] text-ink">
              📍 {event.destination}
            </span>
          )}
        </div>

        {event.participant_count > 0 && (
          <div className="mt-5 flex items-center justify-center gap-2">
            <span className="flex -space-x-2">
              {event.initials.map((initial, index) => (
                <span
                  key={index}
                  className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-paper bg-terracotta-soft text-[13px] font-bold text-terracotta"
                >
                  {initial}
                </span>
              ))}
            </span>
            <span className="text-[14px] text-muted">
              {alreadyIn(messages, event.participant_count)}
            </span>
          </div>
        )}

        <OpenInApp slug={slug} itemQuery={itemQuery} inviteUrl={inviteUrl} messages={messages} />
      </section>
    </main>
  )
}
