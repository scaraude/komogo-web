'use client'

import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
import { usePlatform } from '@/app/usePlatform'
import type { Messages } from '@/lib/messages'
import { eventDeepLink, eventInstallLink, eventWebAppLink } from '@/lib/store'

const PRIMARY_CLASS =
  'flex min-h-[56px] w-full items-center justify-center rounded-[16px] bg-terracotta px-6 text-[16px] font-extrabold text-white shadow-[0_4px_0_var(--color-terracotta-dk)] transition-all active:translate-y-1 active:shadow-none'
const SECONDARY_CLASS =
  'flex min-h-[52px] w-full items-center justify-center rounded-[16px] border-2 border-ink px-6 text-[15px] font-extrabold text-ink transition-all active:translate-y-[2px]'

type InviteActionsProps = {
  slug: string
  itemQuery: string
  shareUrl: string
  qrSvg: string
  messages: Messages
}

export function InviteActions({ slug, itemQuery, shareUrl, qrSvg, messages }: InviteActionsProps) {
  const platform = usePlatform()
  const [copied, setCopied] = useState(false)
  const browserLink = eventWebAppLink(slug, itemQuery)

  useEffect(() => {
    if (platform === 'android') window.location.replace(eventDeepLink(slug, itemQuery))
  }, [platform, slug, itemQuery])

  async function copyShareUrl() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {}
  }

  if (platform === 'desktop') {
    return (
      <div className="flex w-full flex-col">
        <h2 className="text-[28px] font-semibold text-ink" style={{ fontFamily: 'var(--font-fredoka)' }}>
          {messages.joinTheKomo}
        </h2>
        <p className="mb-6 mt-2 leading-[1.5] text-body">{messages.joinInBrowserText}</p>
        <a
          href={browserLink}
          onClick={() => track('continue_in_browser_click', { platform })}
          className={PRIMARY_CLASS}
        >
          {messages.continueInBrowser}
        </a>
        <div className="mt-6 flex items-center gap-4 rounded-[20px] bg-card p-4 shadow-[0_6px_18px_rgba(43,27,22,0.08)]">
          <span
            role="img"
            aria-label={messages.komoQrAlt}
            className="block h-[112px] w-[112px] shrink-0 [&>svg]:h-full [&>svg]:w-full"
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <span>
            <b className="mb-1 block text-ink">{messages.ratherOnPhone}</b>
            <span className="text-[13.5px] leading-[1.45] text-body">{messages.scanToOpenKomo}</span>
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-2.5">
      <a
        href={eventInstallLink(slug, platform, itemQuery)}
        onClick={() => track('join_in_app_click', { platform })}
        className={PRIMARY_CLASS}
      >
        {messages.joinInApp}
      </a>
      <p className="text-center text-[12.5px] font-semibold leading-[1.45] text-muted">
        {platform === 'ios' ? messages.appStoreHint : messages.playStoreHint}
      </p>
      <div className="my-1 flex items-center gap-2.5 text-[12px] font-bold text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        {messages.or}
      </div>
      <a
        href={browserLink}
        onClick={() => track('continue_in_browser_click', { platform })}
        className={SECONDARY_CLASS}
      >
        {messages.continueInBrowser}
      </a>
      <p className="mt-4 text-center text-[13px] font-semibold leading-[1.5] text-body">
        {messages.reopenAfterInstall}{' '}
        <button type="button" onClick={copyShareUrl} className="font-bold text-terracotta-dk underline">
          {copied ? messages.copied : messages.copyLink}
        </button>
      </p>
    </div>
  )
}
