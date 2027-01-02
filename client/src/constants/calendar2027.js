export const JOURNAL_YEAR = 2027;

// 2027 is NOT a leap year — Feb has 28 days.
export const MONTHS_2027 = [
  { index: 1, short: 'Jan', full: 'January', days: 31 },
  { index: 2, short: 'Feb', full: 'February', days: 28 },
  { index: 3, short: 'Mar', full: 'March', days: 31 },
  { index: 4, short: 'Apr', full: 'April', days: 30 },
  { index: 5, short: 'May', full: 'May', days: 31 },
  { index: 6, short: 'Jun', full: 'June', days: 30 },
  { index: 7, short: 'Jul', full: 'July', days: 31 },
  { index: 8, short: 'Aug', full: 'August', days: 31 },
  { index: 9, short: 'Sep', full: 'September', days: 30 },
  { index: 10, short: 'Oct', full: 'October', days: 31 },
  { index: 11, short: 'Nov', full: 'November', days: 30 },
  { index: 12, short: 'Dec', full: 'December', days: 31 },
];

export const DAYS_LIST = Array.from({ length: 31 }, (_, i) => i + 1);

export function isValid2027Date(month, day) {
  const m = MONTHS_2027.find((x) => x.index === Number(month));
  if (!m) return false;
  return Number(day) >= 1 && Number(day) <= m.days;
}

export function makeDateKey2027(month, day) {
  return `2027-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function formatDate2027(month, day) {
  const m = MONTHS_2027.find((x) => x.index === Number(month));
  if (!m) return `2027-${month}-${day}`;
  const dateObj = new Date(Date.UTC(2027, month - 1, day));
  const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
  return `${weekday}, ${m.full} ${day}, 2027`;
}

export function formatShortDate(dateKey) {
  if (!dateKey) return '—';
  const [y, m, d] = dateKey.split('-').map(Number);
  const monthMeta = MONTHS_2027.find((x) => x.index === m);
  if (!monthMeta) return dateKey;
  return `${monthMeta.short} ${d}, ${y}`;
}

export function getToday2027LocalDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();
  if (y === 2027 && isValid2027Date(m, d)) {
    return makeDateKey2027(m, d);
  }
  return '2027-01-02';
}

export function parseDateKey2027(dateKey) {
  const parts = String(dateKey || '').split('-').map(Number);
  if (parts.length !== 3) return { month: 1, day: 1 };
  return { month: parts[1], day: parts[2] };
}

export function getRecent7Days2027(anchorDateKey) {
  const { month, day } = parseDateKey2027(anchorDateKey);
  const base = new Date(Date.UTC(2027, month - 1, day));
  const result = [];
  for (let i = 6; i >= 0; i -= 1) {
    const dt = new Date(base);
    dt.setUTCDate(base.getUTCDate() - i);
    if (dt.getUTCFullYear() === 2027) {
      result.push(makeDateKey2027(dt.getUTCMonth() + 1, dt.getUTCDate()));
    }
  }
  return result;
}
