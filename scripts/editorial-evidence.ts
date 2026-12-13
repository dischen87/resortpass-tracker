import { SITE_URL } from '../src/data/entity-graph';
import { trackerSample } from '../src/data/tracker-evidence';

/** Run on demand against only the tracker's own aggregated, public history. */
export async function verifyTrackerSample(request:typeof fetch=fetch) {
  for (const row of trackerSample.rows) {
    const endpoint = SITE_URL + '/api/history/' + row.pass;
    const response = await request(endpoint, {redirect:'error',signal:AbortSignal.timeout(10_000)});
    if (!response.ok) throw new Error('Cannot verify '+endpoint);
    const months = await response.json();
    if (!Array.isArray(months)) throw new Error('Invalid monthly series');
    const selected = months.filter(entry=>entry.year+'-'+entry.month===trackerSample.month);
    if (selected.length!==1 || selected[0].total_checks!==row.total_checks ||
        selected[0].available_checks!==row.available_checks) {
      throw new Error('Review '+row.label+' aggregate before publishing');
    }
  }
}
if (import.meta.main) {
  await verifyTrackerSample();
  console.log(trackerSample.month+' UTC',trackerSample.rows);
}
