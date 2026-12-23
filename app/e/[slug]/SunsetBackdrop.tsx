export function SunsetBackdrop({ waveFill = 'var(--color-paper)' }: { waveFill?: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -right-8 top-10 aspect-square w-[48%] max-w-[420px] rounded-full bg-terracotta opacity-85" />
      <svg className="absolute -bottom-px left-0 h-[70px] w-full lg:h-[200px]" viewBox="0 0 390 70" preserveAspectRatio="none">
        <path d="M0 30 C 70 5 130 50 200 30 S 330 8 400 26 L400 70 L0 70 Z" fill="var(--color-lavender)" />
        <path d="M0 50 C 90 30 160 66 240 48 S 360 34 400 46 L400 70 L0 70 Z" fill={waveFill} />
      </svg>
    </div>
  )
}
