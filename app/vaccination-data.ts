export type VaccinationRecord = { region: string; ageGroup: string; count: number; percent: number };
export type VaccinationData = {
  meta: { generatedAt: string; scope: string };
  snapshots: { snapshotDate: string; sourceUpdatedAt: string; referenceYear?: string; records: VaccinationRecord[] }[];
};

export function vaccinationAt(data: VaccinationData, date: string) {
  return data.snapshots.filter((snapshot) => snapshot.snapshotDate <= date)
    .sort((a, b) => a.snapshotDate.localeCompare(b.snapshotDate)).at(-1) ?? null;
}
