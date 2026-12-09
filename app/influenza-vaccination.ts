import type { InfluenzaCoverageSnapshot } from './vaccination-data';

// Verified published regional aggregates, Table 2. A historical archive, not
// a weekly feed. FHM does not specify a separate measurement cutoff here.
// Keep the published age band (65+); never copy it to 65–74 or 75+.
export const influenzaCoverage: InfluenzaCoverageSnapshot[] = [{
  season: '2025–2026',
  publishedAt: '2026-05-22',
  sourceUrl: 'https://www.folkhalsomyndigheten.se/statistik-och-data/lagesrapporter/luftvagsvirus-lagesrapporter/arkiv-for-lagesrapporter-och-specialavsnitt-om-luftvagsvirus/sasong-2025-2026/specialavsnitt-vecka-20-2026-vaccinationstackning-mot-influensa/',
  records: [
    { region: 'Östergötland', ageGroup: '65+', percent: 68 },
    { region: 'Jönköping', ageGroup: '65+', percent: 74 },
    { region: 'Kalmar', ageGroup: '65+', percent: 64 },
  ],
}];
