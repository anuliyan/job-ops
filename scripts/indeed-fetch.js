// Job Ops: Indeed fetcher.
// Run in the DevTools console of any https://www.indeed.com tab.
// Fetches search results for each role (last 24 hours, newest first), parses the
// job cards Indeed embeds in the page, and saves them to localStorage "__indeed".

const ROLES = ['help desk', 'service desk', 'IT support', 'desktop support', 'systems administrator',
  'network administrator', 'cloud support', 'desktop engineer', 'application support engineer',
  'endpoint engineer', 'M365 administrator'];
const LOCATIONS = ['Remote', 'New Jersey'];

function extractCards(html) {
  const key = 'window.mosaic.providerData["mosaic-provider-jobcards"]';
  const at = html.indexOf(key);
  if (at < 0) return [];
  const start = html.indexOf('{', at);
  let depth = 0, end = start, inStr = false, esc = false;
  for (; end < html.length; end++) {
    const ch = html[end];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') inStr = true;
    else if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (!depth) break; }
  }
  try { return JSON.parse(html.slice(start, end + 1)).metaData.mosaicProviderJobCardsModel.results; }
  catch { return []; }
}

async function scanIndeed() {
  const out = JSON.parse(localStorage.getItem('__indeed') || '{}');
  for (const q of ROLES) for (const l of LOCATIONS) {
    const url = `/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(l)}&fromage=1&sort=date`;
    const html = await (await fetch(url)).text();
    for (const j of extractCards(html)) {
      if (out[j.jobkey]) continue;
      out[j.jobkey] = {
        title: j.displayTitle, company: j.company,
        loc: j.formattedLocation + (j.remoteLocation ? ' [remote]' : ''),
        salary: (j.salarySnippet && j.salarySnippet.text) || '',
        url: `https://www.indeed.com/viewjob?jk=${j.jobkey}`, q, l,
      };
    }
    await new Promise(r => setTimeout(r, 1200)); // be gentle
  }
  localStorage.setItem('__indeed', JSON.stringify(out));
  return Object.keys(out).length;
}

// Results are noisy: keep IT titles only, then open /viewjob?jk=<key> for descriptions.
// scanIndeed().then(n => console.log(n, 'jobs'));
