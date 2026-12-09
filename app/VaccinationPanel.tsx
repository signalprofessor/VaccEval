import { Syringe } from 'lucide-react';
import { covidCoverageAt, influenzaCoverageAt, vaccinationSeason, type VaccinationData } from './vaccination-data';
import { influenzaCoverage } from './influenza-vaccination';

const label = (date: string) => new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
const percentage = (value: number | undefined) => value === undefined ? '—' : `${value.toFixed(1)}%`;

export default function VaccinationPanel({ data, date, regions }: { data: VaccinationData; date: string; regions: string[] }) {
  const covid = covidCoverageAt(data, date);
  const flu = influenzaCoverageAt(influenzaCoverage, date);
  const season = vaccinationSeason(date);
  const ageGroups = [...new Set([
    ...(covid?.records ?? data.snapshots.at(-1)?.records ?? []).map((record) => record.ageGroup),
    ...(flu?.records ?? []).filter((record) => regions.includes(record.region)).map((record) => record.ageGroup),
  ])].sort((a, b) => parseInt(a) - parseInt(b) || (a.endsWith('+') ? 1 : -1));

  return <section className="vaccination-panel fhm-vaccination-panel" aria-label="COVID-19 / Influenza vaccination coverage">
    <div className="panel-title"><div><Syringe size={18} /><span><strong>Vaccination coverage</strong><small>COVID-19 / Influenza · FoHM</small></span></div><span className="panel-date">Season {season}</span></div>
    <div className="coverage-dates">
      <span>COVID-19: {covid ? `published ${label(covid.snapshotDate)}` : '—'}</span>
      <span>Influenza: {flu ? `${flu.measurementDate ? 'through' : 'published'} ${label(flu.measurementDate ?? flu.publishedAt)}` : '—'}</span>
    </div>
    <div className="regional-table-scroll"><table className="coverage-matrix">
      <caption className="sr-only">COVID-19 / Influenza seasonal vaccination coverage, percent, {season}</caption>
      <thead><tr><th>Age</th>{regions.map((region) => <th key={region}>{region}</th>)}</tr></thead>
      <tbody>{ageGroups.map((age) => <tr key={age}><th>{age}</th>{regions.map((region) => {
        const covidRecord = covid?.records.find((row) => row.region === region && row.ageGroup === age);
        const fluRecord = flu?.records.find((row) => row.region === region && row.ageGroup === age);
        return <td key={region} aria-label={`${region}, age ${age}: COVID-19 ${percentage(covidRecord?.percent)}; Influenza ${percentage(fluRecord?.percent)}`} title={`COVID-19: ${covidRecord ? `${covidRecord.count.toLocaleString('en-GB')} vaccinated` : 'No matching seasonal age-group data'}. Influenza: ${fluRecord ? `${fluRecord.percent}%` : 'No matching seasonal age-group data'}.`}>
          {percentage(covidRecord?.percent)} <span className="coverage-slash">/</span> {percentage(fluRecord?.percent)}
        </td>;
      })}</tr>)}</tbody>
    </table></div>
    <p className="qualification">COVID-19 / Influenza · — no data for this season or age group.</p>
    <details className="coverage-details"><summary>Dates & sources</summary><p>Latest report available on or before the monitor date, within the selected September–August season. Publication dates are shown when a separate measurement date is unavailable. Coverage is paired only for identical age groups; 65+ is not interchangeable with 65–74 or 75+.</p><p>COVID-19: FoHM / National Vaccination Register. Influenza: {flu ? <a href={flu.sourceUrl} target="_blank" rel="noreferrer">FoHM regional compilation</a> : 'No stored report for the selected season and date.'} Regional registration methods and completeness can differ.</p></details>
  </section>;
}
