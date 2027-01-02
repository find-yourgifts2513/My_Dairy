// 2027 is NOT a leap year (2027 % 4 !== 0)
const JOURNAL_YEAR = 2027;

const MONTH_DAYS_2027 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function isValid2027Date(month, day) {
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(m) || !Number.isInteger(d)) return false;
  if (m < 1 || m > 12) return false;
  if (d < 1 || d > MONTH_DAYS_2027[m - 1]) return false;
  return true;
}

function makeDateKey(year, month, day) {
  const mm = String(month).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function dayOfYear2027(month, day) {
  let total = 0;
  for (let i = 0; i < month - 1; i += 1) {
    total += MONTH_DAYS_2027[i];
  }
  return total + day;
}

function computeCycleStats(entries) {
  // Flow color IDs considered active period flow
  const flowIds = new Set(['heavy', 'medium', 'light']);
  const flowEntries = entries
    .filter((e) => flowIds.has(e.colorKeyId))
    .map((e) => ({
      ...e,
      doy: dayOfYear2027(e.month, e.day),
    }))
    .sort((a, b) => a.doy - b.doy);

  if (flowEntries.length === 0) {
    return {
      totalFlowDays: 0,
      cyclesDetected: 0,
      averageCycleLength: null,
      lastPeriodStartDate: null,
      estimatedNextStartDate: null,
      symptomCounts: computeSymptomCounts(entries),
    };
  }

  // Group consecutive flow days (gap <= 2 days) into distinct periods
  const periodStarts = [];
  let prevDoy = null;
  for (const item of flowEntries) {
    if (prevDoy === null || item.doy - prevDoy > 2) {
      periodStarts.push(item);
    }
    prevDoy = item.doy;
  }

  const lastStart = periodStarts[periodStarts.length - 1];
  let averageCycleLength = null;
  let estimatedNextStartDate = null;

  if (periodStarts.length >= 2) {
    const diffs = [];
    for (let i = 1; i < periodStarts.length; i += 1) {
      const diff = periodStarts[i].doy - periodStarts[i - 1].doy;
      if (diff >= 15 && diff <= 60) {
        diffs.push(diff);
      }
    }
    if (diffs.length > 0) {
      averageCycleLength = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
      const nextDate = new Date(Date.UTC(JOURNAL_YEAR, lastStart.month - 1, lastStart.day));
      nextDate.setUTCDate(nextDate.getUTCDate() + averageCycleLength);
      estimatedNextStartDate = nextDate.toISOString().slice(0, 10);
    }
  }

  return {
    totalFlowDays: flowEntries.length,
    cyclesDetected: periodStarts.length,
    averageCycleLength,
    lastPeriodStartDate: lastStart.dateKey,
    estimatedNextStartDate,
    symptomCounts: computeSymptomCounts(entries),
  };
}

function computeSymptomCounts(entries) {
  const counts = {};
  for (const entry of entries) {
    if (Array.isArray(entry.symptoms)) {
      for (const s of entry.symptoms) {
        counts[s] = (counts[s] || 0) + 1;
      }
    }
  }
  return counts;
}

function parse2027DateKey(dateStr) {
  if (typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year !== JOURNAL_YEAR || !isValid2027Date(month, day)) return null;
  return { year, month, day, dateKey: `${match[1]}-${match[2]}-${match[3]}` };
}

function isValid2027DateKey(dateStr) {
  return parse2027DateKey(dateStr) !== null;
}

function computeSleepDurationMinutes(bedtime, wakeTime) {
  const bMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(bedtime || '').trim());
  const wMatch = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(wakeTime || '').trim());
  if (!bMatch || !wMatch) return null;
  const bedMin = Number(bMatch[1]) * 60 + Number(bMatch[2]);
  const wakeMin = Number(wMatch[1]) * 60 + Number(wMatch[2]);
  let diff = wakeMin - bedMin;
  if (diff <= 0) {
    diff += 24 * 60;
  }
  return diff;
}

module.exports = {
  JOURNAL_YEAR,
  MONTH_DAYS_2027,
  MONTH_NAMES,
  isValid2027Date,
  makeDateKey,
  dayOfYear2027,
  computeCycleStats,
  parse2027DateKey,
  isValid2027DateKey,
  computeSleepDurationMinutes,
};
