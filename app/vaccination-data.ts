export type VaccinationRecord = { region: string; ageGroup: string; count: number; percent: number };
export type VaccinationData = {
  meta: { generatedAt: string; scope: string };
  snapshots: { snapshotDate: string; sourceUpdatedAt: string; referenceYear?: string; records: VaccinationRecord[] }[];
};

export function vaccinationAt(data: VaccinationData, date: string) {
  return data.snapshots.filter((snapshot) => snapshot.snapshotDate <= date)
    .sort((a, b) => a.snapshotDate.localeCompare(b.snapshotDate)).at(-1) ?? null;
}

export type InfluenzaCoverageSnapshot = {
  season: string;
  publishedAt: string;
  measurementDate?: string;
  sourceUrl: string;
  records: { region: string; ageGroup: string; percent: number }[];
};

// Autumn campaign seasons run September–August. COVID's referenceYear alone
// cannot distinguish February and November snapshots of the same year.
export function vaccinationSeason(date: string) {
  const year = Number(date.slice(0, 4));
  const start = Number(date.slice(5, 7)) >= 9 ? year : year - 1;
  return `${start}–${start + 1}`;
}

export function covidCoverageAt(data: VaccinationData, date: string) {
  const season = vaccinationSeason(date);
  return vaccinationAt({ ...data, snapshots: data.snapshots.filter((snapshot) => vaccinationSeason(snapshot.snapshotDate) === season) }, date);
}

export function influenzaCoverageAt(snapshots: InfluenzaCoverageSnapshot[], date: string) {
  return snapshots.filter((snapshot) => snapshot.season === vaccinationSeason(date) && snapshot.publishedAt <= date && (!snapshot.measurementDate || snapshot.measurementDate <= date))
    .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt)).at(-1) ?? null;
}
