// Made-up findings for the previews on the landing page. 192.0.2.x is reserved for examples.
const day = (offset) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}
const make = (severity, host, status, dueIn) =>
  ({ severity, host: `192.0.2.${host}`, status, due_date: day(dueIn), overdue: status !== 'Fixed' && dueIn < 0 })

export const SAMPLE = [
  make('Critical', 10, 'In Progress', 2), make('Critical', 20, 'Open', -1), make('Critical', 10, 'Fixed', -4),
  make('High', 10, 'Open', 5), make('High', 10, 'In Progress', 12), make('High', 20, 'Open', 18),
  make('High', 31, 'Open', 24), make('High', 20, 'Fixed', 9), make('High', 31, 'Fixed', 9),
  make('Medium', 10, 'Open', 40), make('Medium', 10, 'Open', 62), make('Medium', 20, 'In Progress', 55),
  make('Medium', 45, 'Open', 80), make('Medium', 20, 'Fixed', 30), make('Medium', 31, 'Fixed', 30),
  make('Low', 45, 'Open', 120), make('Low', 20, 'Open', 150), make('Low', 45, 'Fixed', 90),
]
