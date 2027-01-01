import Globe from './Globe.jsx'
import { SEVERITIES, SEVERITY_COLORS, STATUSES } from './ui.jsx'

const TEAL = '#2bbfae'

export function Panel({ title, note, children, className = '' }) {
  return (
    <section className={`panel p-4 ${className}`}>
      <h3 className="font-medium text-white">{title}</h3>
      {note && <p className="text-xs text-slate-400">{note}</p>}
      <div className="mt-3">{children}</div>
    </section>
  )
}

function Tip({ children }) {
  return (
    <span role="tooltip" className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1 hidden w-max max-w-56 -translate-x-1/2 rounded-md border border-white/15 bg-black px-2 py-1 text-xs text-white group-hover:block group-focus:block">
      {children}
    </span>
  )
}

export function FixedGauge({ rows }) {
  const fixed = rows.filter((r) => r.status === 'Fixed').length
  const percent = rows.length ? Math.round((fixed / rows.length) * 100) : 0
  const arc = 'M 20 100 A 80 80 0 0 1 180 100'
  return (
    <div className="relative mx-auto max-w-56">
      <svg viewBox="0 0 200 108" role="img" aria-label={`${percent}% fixed: ${fixed} of ${rows.length} findings`}>
        <path d="M 6 100 A 94 94 0 0 1 194 100" fill="none" stroke="#3df0dc" strokeOpacity="0.35" strokeWidth="5" strokeDasharray="1 6" />
        <path d={arc} fill="none" stroke="#15332f" strokeWidth="14" />
        <path d={arc} fill="none" stroke="#3df0dc" strokeWidth="14" pathLength="100" strokeDasharray={`${percent} 200`} />
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 text-center">
        <p className="text-3xl font-medium text-white">{percent}%</p>
        <p className="text-xs text-slate-300">{fixed} of {rows.length} fixed</p>
      </div>
    </div>
  )
}

const WINDOWS = [['Overdue', -Infinity], ['0–7', 0], ['8–30', 8], ['31–90', 31], ['Later', 91]]

export function DueChart({ rows }) {
  const today = new Date().setHours(0, 0, 0, 0)
  const counts = WINDOWS.map(() => 0)
  for (const r of rows) {
    if (r.status === 'Fixed') continue
    const days = Math.round((new Date(r.due_date + 'T00:00') - today) / 86400000)
    counts[r.overdue ? 0 : WINDOWS.findLastIndex(([, from]) => Math.max(days, 0) >= from)]++
  }
  const most = Math.max(...counts, 1)
  return (
    <ul className="flex gap-1">
      {WINDOWS.map(([label], i) => (
        <li key={label} tabIndex={0} className="group relative flex-1 text-center text-xs">
          <Tip>{counts[i]} {i ? `due: ${label === 'Later' ? 'later' : label + ' days'}` : 'past the due date'}</Tip>
          <div className="flex h-28 flex-col items-center justify-end border-b border-white/20">
            <span className="mb-1 text-white">{counts[i]}</span>
            <div className="w-6 rounded-t group-hover:brightness-125"
              style={{ height: `${(counts[i] / most) * 75}%`, background: i ? TEAL : SEVERITY_COLORS.Critical }} />
          </div>
          <span className="mt-1 block text-slate-300">{label}</span>
        </li>
      ))}
    </ul>
  )
}

function Bars({ items }) {
  const most = Math.max(...items.map((item) => item.count), 1)
  return (
    <ul className="space-y-3 text-sm">
      {items.map(({ label, count, detail }) => (
        <li key={label} tabIndex={0} className="group relative">
          <Tip>{detail}</Tip>
          <div className="flex justify-between gap-2">
            <span className="truncate text-slate-300">{label}</span><span className="text-white">{count}</span>
          </div>
          <div className="mt-1 h-2 rounded-r bg-[#15332f]">
            <div className="h-full rounded-r group-hover:brightness-125" style={{ width: `${(count / most) * 100}%`, background: TEAL }} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function HostChart({ rows }) {
  const hosts = Map.groupBy(rows.filter((r) => r.status !== 'Fixed'), (r) => r.host)
  const items = [...hosts].map(([label, found]) => ({
    label,
    count: found.length,
    detail: SEVERITIES.map((s) => [found.filter((r) => r.severity === s).length, s])
      .filter(([n]) => n).map(([n, s]) => `${n} ${s}`).join(', '),
  })).sort((a, b) => b.count - a.count).slice(0, 4)
  return items.length ? <Bars items={items} /> : <p className="text-sm text-slate-400">Nothing left to fix.</p>
}

export function StatusChart({ rows }) {
  return <Bars items={STATUSES.map((label) => {
    const count = rows.filter((r) => r.status === label).length
    return { label, count, detail: `${count} of ${rows.length} findings` }
  })} />
}

/** The top of the dashboard. It always covers every finding, whatever the table filters say. */
export default function Overview({ rows }) {
  const unfixed = rows.filter((r) => r.status !== 'Fixed')
  const tiles = [
    ...SEVERITIES.map((s) => [s, SEVERITY_COLORS[s], unfixed.filter((r) => r.severity === s).length]),
    ['Overdue', '#ffffff', unfixed.filter((r) => r.overdue).length],
  ]
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-[250px_1fr_250px]">
      <div className="flex min-w-0 flex-col md:col-span-2 lg:order-2 lg:col-span-1">
        <h2 className="text-2xl font-medium text-white">Vulnerability Overview</h2>
        <p className="text-sm text-slate-300">Every finding from your imported scans</p>
        <div className="relative min-h-64 flex-1"><Globe className="absolute inset-0 size-full" /></div>
        <h3 className="mt-3 mb-2 text-sm text-slate-300">Still to fix</h3>
        <dl data-testid="tiles" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {tiles.map(([label, color, count]) => (
            <div key={label} className="panel p-3">
              <dt className="flex items-center gap-1.5 text-xs text-slate-300">
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: color }} />{label}
              </dt>
              <dd className="text-2xl font-medium text-white">{count}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:order-1">
        <Panel title="Fix Progress"><FixedGauge rows={rows} /></Panel>
        <Panel title="Due Dates" note="Unfixed findings by days left" className="flex-1"><DueChart rows={rows} /></Panel>
      </div>
      <div className="flex min-w-0 flex-col gap-4 lg:order-3">
        <Panel title="Most Affected Hosts" note="Unfixed findings per host" className="flex-1"><HostChart rows={rows} /></Panel>
        <Panel title="Status" note="All findings"><StatusChart rows={rows} /></Panel>
      </div>
    </div>
  )
}
