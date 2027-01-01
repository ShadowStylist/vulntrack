import Overview, { DueChart, FixedGauge, HostChart, Panel, StatusChart } from './Overview.jsx'
import { SAMPLE } from './sample.js'
import { Backdrop, Logo, PRIMARY, SECONDARY } from './ui.jsx'

const FEATURES = [
  ['Fix Progress', 'See how much of the work is done, and how much is left.', FixedGauge, 'lg:col-span-2'],
  ['Due Dates', 'Each finding gets a deadline from its severity, so urgent problems come first. Shown by days left.', DueChart, 'lg:col-span-3'],
  ['Affected Hosts', 'Find the machines with the most unfixed problems.', HostChart, 'lg:col-span-3'],
  ['Team Status', 'Changes made by one person reach everyone within seconds.', StatusChart, 'lg:col-span-2'],
]
const STEPS = [
  ['Import', 'Export a scan from Nessus as CSV. An admin uploads it in one click.'],
  ['Prioritise', 'Filter by severity, status or host, and see what is overdue.'],
  ['Fix', 'Update each finding as you work. If a later scan still finds it, it reopens.'],
]

function Tag({ children }) {
  return <p className="mx-auto w-fit rounded-md border border-accent/25 bg-accent/10 px-3 py-1 text-xs text-accent">{children}</p>
}

function Heading({ tag, title, children }) {
  return (
    <div className="mb-10 text-center">
      <Tag>{tag}</Tag>
      <h2 className="mt-4 text-3xl font-medium text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-lg text-slate-300">{children}</p>
    </div>
  )
}

export default function Landing() {
  return (
    <Backdrop>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 p-4 sm:px-8">
        <Logo />
        <nav aria-label="Main" className="hidden gap-1 rounded-lg border border-white/10 bg-white/8 p-1 text-sm sm:flex">
          {[['Features', '#features'], ['How It Works', '#how'], ['Built With', '#stack']].map(([label, href]) => (
            <a key={href} href={href} className="rounded-md px-4 py-1.5 text-slate-200 hover:bg-accent/20 hover:text-white">{label}</a>
          ))}
        </nav>
        <a href="#signin" className={SECONDARY}>Sign In</a>
      </header>

      <main>
        <section className="px-4 pt-16 text-center sm:pt-20">
          <Tag>Vulnerability Management Dashboard</Tag>
          <h1 className="mt-5 text-4xl leading-tight font-medium text-white sm:text-6xl">
            <span className="bg-gradient-to-r from-slate-400 to-slate-200 bg-clip-text text-transparent">Find, Track and</span><br />
            Fix Vulnerabilities Fast
          </h1>
          <p className="mx-auto mt-5 max-w-lg text-lg text-slate-300">
            Turn Nessus scan results into a clear list of what to fix, how soon, and what is already done.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#signup" className={PRIMARY}>Start Tracking <span aria-hidden="true">↗</span></a>
            <a href="#how" className={SECONDARY}>See How It Works</a>
          </div>
        </section>

        <section aria-label="Dashboard preview" className="mx-auto mt-16 max-w-6xl px-4 sm:px-8">
          <div inert className="rounded-2xl border border-accent/25 bg-night/85 p-4 shadow-[0_0_90px_rgb(20_150_135/0.4)] sm:p-6">
            <Overview rows={SAMPLE} />
          </div>
          <p className="mt-3 text-center text-sm text-slate-400">Preview with sample data</p>
        </section>

        <section id="features" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-28 sm:px-8">
          <Heading tag="Features" title="Everything You Need to Close the Gaps">
            One place to see what was found, what is being fixed and what is running late.
          </Heading>
          <div className="grid gap-4 lg:grid-cols-5">
            {FEATURES.map(([title, text, Chart, span]) => (
              <Panel key={title} title={title} className={span}>
                <p className="mb-5 text-sm text-slate-300">{text}</p>
                <div className="rounded-xl border border-white/8 bg-black/35 p-5">
                  <Chart rows={SAMPLE} />
                </div>
              </Panel>
            ))}
          </div>
          <p className="mt-3 text-center text-sm text-slate-400">Charts show sample data</p>
        </section>

        <section id="how" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-28 sm:px-8">
          <Heading tag="How It Works" title="From Scan to Fixed in Three Steps">
            VulnTrack works with the results of scans you already run.
          </Heading>
          <ol className="grid gap-4 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="panel p-6">
                <span className="text-3xl text-accent">{i + 1}</span>
                <h3 className="mt-3 text-lg font-medium text-white">{title}</h3>
                <p className="mt-1 text-slate-300">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="stack" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-28 text-center sm:px-8">
          <h2 className="text-xl text-white">Built With</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {['React', 'Tailwind CSS', 'Flask', 'Neon Postgres'].map((name) => (
              <li key={name} className="panel py-5 text-lg text-slate-200">{name}</li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mx-auto mt-28 flex max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/10 p-4 py-8 sm:px-8">
        <Logo />
        <p className="text-sm text-slate-400">Only scan systems you own or have permission to test.</p>
      </footer>
    </Backdrop>
  )
}
