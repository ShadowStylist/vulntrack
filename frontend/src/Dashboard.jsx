import { useCallback, useEffect, useState } from 'react'
import { api, jsonBody } from './api.js'
import Overview from './Overview.jsx'
import { Backdrop, FIELD, Logo, PRIMARY, SECONDARY, SEVERITIES, STATUSES, Severity } from './ui.jsx'

const REFRESH_MS = 5000 // how often to fetch changes made by other people

// The added time makes the browser read the date in local time, not UTC.
const formatDate = (day) => new Date(day + 'T00:00').toLocaleDateString(undefined, { dateStyle: 'medium' })

function Select({ label, value, options, onChange }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={FIELD}>
      <option value="">{label}: all</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  )
}

export default function Dashboard({ user, onLogout }) {
  const [rows, setRows] = useState([])
  const [filters, setFilters] = useState({ severity: '', status: '', host: '', overdue: false })
  const [message, setMessage] = useState('')
  const [version, setVersion] = useState(0)
  const [live, setLive] = useState(true)

  const fail = useCallback((err) => {
    if (err.status === 401) onLogout()
    else setMessage(err.message)
  }, [onLogout])

  useEffect(() => {
    let current = true // ignore a slow reply to an older request
    let timer
    async function load() {
      if (!document.hidden) { // a hidden tab stays quiet so the database can sleep
        try {
          const data = await api('/vulnerabilities', user.token)
          if (!current) return
          setRows(data)
          setLive(true)
        } catch (err) {
          if (!current) return
          if (err.status === 401) return onLogout()
          setLive(false)
        }
      }
      timer = setTimeout(load, REFRESH_MS)
    }
    load()
    return () => { current = false; clearTimeout(timer) }
  }, [version, user.token, onLogout])

  async function upload(e) {
    const input = e.target
    if (!input.files[0]) return
    const body = new FormData()
    body.append('file', input.files[0])
    try {
      const { rows: count } = await api('/import', user.token, { method: 'POST', body })
      setMessage(`Imported ${count} findings`)
      setVersion((v) => v + 1)
    } catch (err) {
      fail(err)
    }
    input.value = ''
  }

  async function setStatus(id, status) {
    try {
      await api(`/vulnerabilities/${id}`, user.token, jsonBody('PATCH', { status }))
      setVersion((v) => v + 1)
    } catch (err) {
      fail(err)
    }
  }

  const change = (key) => (value) => setFilters((f) => ({ ...f, [key]: value }))

  const shown = rows.filter((r) =>
    (!filters.severity || r.severity === filters.severity) &&
    (!filters.status || r.status === filters.status) &&
    (!filters.overdue || r.overdue) &&
    r.host.toLowerCase().includes(filters.host.trim().toLowerCase()))

  return (
    <Backdrop>
      <header className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 p-4 sm:px-8">
        <h1 className="mr-auto"><Logo /></h1>
        <span role="status" className={`text-sm ${live ? 'text-accent' : 'text-red-300'}`}>
          ● {live ? 'Live' : 'Reconnecting…'}
        </span>
        <span className="text-sm text-slate-300">{user.username} ({user.role})</span>
        {user.role === 'admin' && (
          <label className={PRIMARY}>Import CSV
            <input type="file" accept=".csv" onChange={upload} className="sr-only" />
          </label>
        )}
        <button onClick={onLogout} className={SECONDARY}>Sign out</button>
      </header>

      <main className="mx-auto max-w-7xl p-4 sm:px-8">
        {message && <p role="status" data-testid="message" className="panel mb-4 px-4 py-3 text-sm">{message}</p>}
        <Overview rows={rows} />

        <h2 className="mt-10 mb-3 text-xl font-medium text-white">Findings</h2>
        <div className="mb-4 flex flex-wrap gap-3">
          <Select label="Severity" value={filters.severity} options={SEVERITIES} onChange={change('severity')} />
          <Select label="Status" value={filters.status} options={STATUSES} onChange={change('status')} />
          <input aria-label="Host" placeholder="Search host" value={filters.host}
            onChange={(e) => change('host')(e.target.value)} className={FIELD} />
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="checkbox" checked={filters.overdue} className="accent-accent"
              onChange={(e) => change('overdue')(e.target.checked)} />
            Overdue only
          </label>
        </div>

        <div className="panel overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-slate-300">
              <tr>{['Severity', 'Vulnerability', 'Host', 'Port', 'Due', 'Status'].map((h) => <th key={h} className="p-4 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-t border-white/8 hover:bg-white/5">
                  <td className="p-4"><Severity level={r.severity} /></td>
                  <td className="p-4"><p className="font-medium text-white">{r.name}</p><p className="text-slate-400">{r.solution}</p></td>
                  <td className="p-4">{r.host}</td>
                  <td className="p-4">{r.port}/{r.protocol}</td>
                  <td className="p-4 whitespace-nowrap">
                    {r.status === 'Fixed' ? '–' : formatDate(r.due_date)}
                    {r.overdue && <span className="ml-2 rounded border border-red-400/50 bg-red-500/15 px-2 py-1 text-xs font-medium text-red-200">Overdue</span>}
                  </td>
                  <td className="p-4">
                    <select aria-label={`Status of ${r.name} on ${r.host}`} value={r.status}
                      onChange={(e) => setStatus(r.id, e.target.value)} className={FIELD}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <p className="p-8 text-center text-slate-300">
              {rows.length ? 'No findings match these filters.'
                : user.role === 'admin' ? 'No findings yet. Click Import CSV to add a Nessus scan.'
                  : 'No findings yet. An admin needs to import a scan first.'}
            </p>
          )}
        </div>
      </main>
    </Backdrop>
  )
}
