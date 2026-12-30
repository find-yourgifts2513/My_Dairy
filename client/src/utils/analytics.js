import { MONTHS_2027 } from '../constants/calendar2027';

export function dayOfYear2027(month, day) {
  let total = 0;
  for (let i = 0; i < month - 1; i += 1) {
    total += MONTHS_2027[i].days;
  }
  return total + day;
}

export function computeClientCycleSummary(entries = []) {
  const flowIds = new Set(['heavy', 'medium', 'light']);
  const flowEntries = entries
    .filter((e) => flowIds.has(e.colorKeyId))
    .map((e) => ({ ...e, doy: dayOfYear2027(e.month, e.day) }))
    .sort((a, b) => a.doy - b.doy);

  const symptomCounts = {};
  for (const e of entries) {
    if (Array.isArray(e.symptoms)) {
      for (const s of e.symptoms) {
        symptomCounts[s] = (symptomCounts[s] || 0) + 1;
      }
    }
  }

  if (flowEntries.length === 0) {
    return {
      totalFlowDays: 0,
      cyclesDetected: 0,
      averageCycleLength: null,
      lastPeriodStartDate: null,
      estimatedNextStartDate: null,
      symptomCounts,
    };
  }

  const starts = [];
  let prev = null;
  for (const item of flowEntries) {
    if (prev === null || item.doy - prev > 2) {
      starts.push(item);
    }
    prev = item.doy;
  }

  const lastStart = starts[starts.length - 1];
  let averageCycleLength = null;
  let estimatedNextStartDate = null;

  if (starts.length >= 2) {
    const diffs = [];
    for (let i = 1; i < starts.length; i += 1) {
      const diff = starts[i].doy - starts[i - 1].doy;
      if (diff >= 15 && diff <= 60) diffs.push(diff);
    }
    if (diffs.length > 0) {
      averageCycleLength = Math.round(diffs.reduce((a, b) => a + b, 0) / diffs.length);
      const nextDate = new Date(Date.UTC(2027, lastStart.month - 1, lastStart.day));
      nextDate.setUTCDate(nextDate.getUTCDate() + averageCycleLength);
      estimatedNextStartDate = nextDate.toISOString().slice(0, 10);
    }
  }

  return {
    totalFlowDays: flowEntries.length,
    cyclesDetected: starts.length,
    averageCycleLength,
    lastPeriodStartDate: lastStart.dateKey,
    estimatedNextStartDate,
    symptomCounts,
  };
}
