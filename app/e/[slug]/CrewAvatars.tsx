import type { Crew } from '@/lib/invitation'

const AVATAR_TONES = ['bg-sunset-soft', 'bg-lavender', 'bg-olive-soft', 'bg-terracotta-soft']

export function CrewAvatars({ crew, size = 'md' }: { crew: Crew; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-[46px] w-[46px] text-[19px] -ml-3' : 'h-[38px] w-[38px] text-[15px] -ml-2.5'
  return (
    <span className="flex">
      {crew.initials.map((initial, index) => (
        <span
          key={index}
          className={`${box} ${AVATAR_TONES[index % AVATAR_TONES.length]} flex items-center justify-center rounded-full border-[3px] border-paper font-semibold text-ink first:ml-0`}
          style={{ fontFamily: 'var(--font-fredoka)' }}
        >
          {initial}
        </span>
      ))}
      {crew.rest > 0 && (
        <span
          className={`${box} flex items-center justify-center rounded-full border-[3px] border-paper bg-ink font-semibold text-on-dark`}
          style={{ fontFamily: 'var(--font-fredoka)' }}
        >
          +{crew.rest}
        </span>
      )}
    </span>
  )
}
