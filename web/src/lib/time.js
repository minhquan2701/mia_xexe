const ZONE = 'Australia/Melbourne'

// "Today" as a plain YYYY-MM-DD calendar date in Melbourne time, independent
// of whatever timezone the browser is in.
export function todayInMelbourne(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now)
  const get = (type) => parts.find((p) => p.type === type).value
  return `${get('year')}-${get('month')}-${get('day')}`
}

function parseDateKey(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

export function daysTogether(startDateKey, now = new Date()) {
  const start = parseDateKey(startDateKey)
  const today = parseDateKey(todayInMelbourne(now))
  const diffDays = Math.round((today - start) / 86400000)
  return diffDays + 1 // start date counts as day 1
}

// Milestones: 1, 2, 3, 6, 12 months after the start date, then every year on
// the anniversary date.
function addMonths(dateKey, months) {
  const d = parseDateKey(dateKey)
  const result = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()))
  return result
}

function toKey(date) {
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`
}

export function nextMilestone(startDateKey, now = new Date()) {
  const todayKey = todayInMelbourne(now)
  const today = parseDateKey(todayKey)

  const monthOffsets = [1, 2, 3, 6, 12]
  const milestones = monthOffsets.map((months, i) => ({
    label: months < 12 ? `${months} month${months > 1 ? 's' : ''}` : '1 year',
    date: addMonths(startDateKey, months),
  }))

  // Keep adding yearly anniversaries until we have one in the future.
  let years = 2
  let last = milestones[milestones.length - 1].date
  while (last <= today) {
    last = addMonths(startDateKey, 12 * years)
    milestones.push({ label: `${years} years`, date: last })
    years += 1
  }

  const upcoming = milestones.find((m) => m.date >= today)
  const daysUntil = Math.round((upcoming.date - today) / 86400000)
  return {
    label: upcoming.label,
    dateKey: toKey(upcoming.date),
    daysUntil,
    isToday: daysUntil === 0,
  }
}
