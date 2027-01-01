export const SEVERITIES = ['Critical', 'High', 'Medium', 'Low']
export const STATUSES = ['Open', 'In Progress', 'Fixed']
export const SEVERITY_COLORS = { Critical: '#dc3c3d', High: '#f18a59', Medium: '#fbb315', Low: '#6ea8fe' }

export const FIELD = 'rounded-lg border border-white/15 bg-[#0b1c1a] px-3 py-2 text-sm text-white placeholder:text-slate-400'
const BUTTON = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent'
export const PRIMARY = `${BUTTON} bg-accent text-black shadow-[0_0_24px_rgb(61_240_220/0.35)] hover:bg-[#8bf7ea]`
export const SECONDARY = `${BUTTON} border border-white/15 bg-white/8 text-white hover:bg-white/15`

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-lg font-medium text-white">
      <svg viewBox="0 0 24 24" className="size-6 text-accent" fill="none" stroke="currentColor" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 2.5 20 5.5v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6z" /><path d="m8.5 12 2.5 2.5 4.5-5" />
      </svg>
      VulnTrack
    </span>
  )
}

/** The dark page with light beams and dot patterns behind everything. */
export function Backdrop({ children }) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[900px]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_45%,rgb(13_110_100/0.45),transparent)]" />
        <div className="beam absolute -top-24 left-[2%] h-[520px] w-24 origin-top -rotate-[32deg]" />
        <div className="beam absolute -top-24 right-[2%] h-[520px] w-24 origin-top rotate-[32deg]" />
        <div className="dots absolute top-40 -left-24 size-96" />
        <div className="dots absolute top-40 -right-24 size-96" />
      </div>
      <div className="relative">{children}</div>
    </div>
  )
}

export function Severity({ level }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span aria-hidden="true" className="size-2.5 rounded-full" style={{ background: SEVERITY_COLORS[level] }} />
      {level}
    </span>
  )
}
