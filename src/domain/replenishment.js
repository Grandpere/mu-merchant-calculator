// The game displays whole days, so recharge dates are estimates at calendar-day precision.
const DAY = 86400000;

export function localDate(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const time = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? value : null;
}

export function dateFromDays(days, today = localDate()) {
  if (days === '' || !Number.isInteger(Number(days)) || Number(days) < 0 || Number(days) > 3650 || !validDate(today)) return null;
  return new Date(Date.parse(today + 'T00:00:00Z') + Number(days) * DAY).toISOString().slice(0, 10);
}

export function daysUntil(date, today = localDate()) {
  if (!validDate(date) || !validDate(today)) return null;
  return Math.round((Date.parse(date + 'T00:00:00Z') - Date.parse(today + 'T00:00:00Z')) / DAY);
}
