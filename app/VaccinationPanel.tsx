import { Syringe } from 'lucide-react';
import { vaccinationAt, type VaccinationData } from './vaccination-data';

const label = (date: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));

export default function VaccinationPanel({ data, date, regions }: { data: VaccinationData; date: string; regions: string[] }) {
  const snapshot = vaccinationAt(data, date);
  const ageGroups = [...new Set(snapshot?.records.map((record) => record.ageGroup) ?? [])];
  return <section className="vaccination-panel fhm-vaccination-panel" aria-label="COVID-19 vaccination coverage">
    <div className="panel-title"><div><Syringe size={18} /><span><strong>COVID-19 vaccination coverage</strong><small>FoHM · National Vaccination Register</small></span></div><span className="panel-date">{snapshot ? label(snapshot.snapshotDate) : 'No prior snapshot'}</span></div>
    {snapshot ? <>
      <div className="regional-table-scroll"><table className="coverage-matrix"><caption className="sr-only">COVID-19 seasonal vaccination coverage, percent, from {label(snapshot.snapshotDate)}</caption><thead><tr><th>Age</th>{regions.map((region) => <th key={region}>{region}</th>)}</tr></thead><tbody>
        {ageGroups.map((age) => <tr key={age}><th>{age}</th>{regions.map((region) => {
          const record = snapshot.records.find((row) => row.region === region && row.ageGroup === age);
          return <td key={region} title={record ? `${record.count.toLocaleString('en-GB')} vaccinated` : 'Not available'}>{record ? `${record.percent.toFixed(1)}%` : '—'}</td>;
        })}</tr>)}
      </tbody></table></div>
      <p className="qualification">Latest stored snapshot on or before the selected date. Hover a value for vaccinated counts.</p>
    </> : <div className="coverage-unavailable">No stored snapshot on or before {label(date)}. First available: {data.snapshots.length ? label([...data.snapshots].sort((a, b) => a.snapshotDate.localeCompare(b.snapshotDate))[0].snapshotDate) : 'none'}.</div>}
  </section>;
}
