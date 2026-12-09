export type CareSetting = 'outpatient' | 'inpatient' | 'total';
export type RegionalHealth = { state: 'available' | 'unavailable'; checkedAt: string; lastSuccessfulCheck?: string; lastImportedAt?: string };
export type Diagnosis = { date: string; region: string; outpatient: number; inpatient: number; total: number };
export type RegionalCovid = {
  meta: { importedAt: string; dateRange: string[]; reportingCompleteness: 'unknown' };
  regions: string[];
  diagnoses: Diagnosis[];
  encounters: { date: string; region: string; count: number }[];
  vaccinations: { date: string; region: string; count: number }[];
};

export function addDays(date: string, days: number) {
  const value = new Date(`${date}T12:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

export function summarizeRegion(data: RegionalCovid, region: string, cutoff: string) {
  const rows = data.diagnoses.filter((row) => row.region === region && row.date <= cutoff);
  const end = rows.map((row) => row.date).sort().at(-1) ?? null;
  const week = end ? rows.filter((row) => row.date >= addDays(end, -6)) : [];
  const count = (setting: CareSetting) => week.length ? week.reduce((sum, row) => sum + row[setting], 0) : null;
  return { end, observedDays: new Set(week.map((row) => row.date)).size, outpatient: count('outpatient'), inpatient: count('inpatient'), total: count('total') };
}

export function dailySeries(data: RegionalCovid, region: string, setting: CareSetting, start: string, end: string, assumeZeros = false) {
  const regions = region === 'All regions' ? data.regions.filter((name) => name !== 'All regions') : [region];
  const sources = regions.map((name) => {
    const rows = new Map(data.diagnoses.filter((row) => row.region === name && row.date <= end).map((row) => [row.date, row]));
    const dates = [...rows.keys()].sort();
    return { rows, first: dates[0], last: dates.at(-1) };
  });
  const points: { date: string; count: number | null; assumedZero: boolean }[] = [];
  for (let date = start; date <= end; date = addDays(date, 1)) {
    const values = sources.map(({ rows, first, last }) => {
      const row = rows.get(date);
      const assumedZero = !row && assumeZeros && !!first && !!last && date >= first && date <= last;
      return { count: row ? row[setting] : assumedZero ? 0 : null, assumedZero };
    });
    const available = values.length > 0 && values.every((value) => value.count !== null);
    points.push({ date, count: available ? values.reduce((sum, value) => sum + value.count!, 0) : null, assumedZero: available && values.some((value) => value.assumedZero) });
  }
  return points;
}
