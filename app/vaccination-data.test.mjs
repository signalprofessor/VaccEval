import assert from 'node:assert/strict';
import { vaccinationAt } from './vaccination-data.ts';

const snapshots = ['2026-12-03', '2026-02-05', '2026-11-26'].map((snapshotDate) => ({ snapshotDate, sourceUpdatedAt: snapshotDate, records: [] }));
const data = { meta: { generatedAt: '', scope: '' }, snapshots };
assert.equal(vaccinationAt(data, '2026-02-04'), null);
assert.equal(vaccinationAt(data, '2026-02-05').snapshotDate, '2026-02-05');
assert.equal(vaccinationAt(data, '2026-10-27').snapshotDate, '2026-02-05');
assert.equal(vaccinationAt(data, '2026-12-01').snapshotDate, '2026-11-26');
assert.equal(vaccinationAt(data, '2026-12-03').snapshotDate, '2026-12-03');
assert.equal(vaccinationAt(data, '2026-12-09').snapshotDate, '2026-12-03');
assert.equal(snapshots[0].snapshotDate, '2026-12-03');
console.log('Vaccination historical cutoffs, exact snapshot dates and unsorted inputs verified.');
