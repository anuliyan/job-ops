// Job Ops: LinkedIn harvester.
// Paste into the DevTools console (or run via a browser-automation tool) on a
// signed-in LinkedIn job search results page, e.g.
//   https://www.linkedin.com/jobs/search/?keywords=%22help%20desk%22&location=United%20States&f_TPR=r86400&f_WT=2
// f_TPR=r86400 = last 24 hours, f_WT=2 = remote, f_WT=3 = hybrid.
//
// It clicks each result card, reads the job ID and the "About the job" text,
// and saves everything to localStorage under "__jobs2". IDs already stored
// under "__jobs" (earlier scans) are skipped. Call run(tag, pages).

const sleep = ms => new Promise(r => setTimeout(r, ms));
const FLAG_WORDS = ['clearance','secret','on-site','onsite','hybrid','part-time','MSP','Intune','Azure','AWS',
  'Active Directory','PowerShell','VMware','ServiceNow','CCNA','Linux','Jamf','Epic','night','weekend','on-call','contract'];

async function harvest(tag) {
  const old = JSON.parse(localStorage.getItem('__jobs') || '{}');
  const store = JSON.parse(localStorage.getItem('__jobs2') || '{}');
  const dismissButtons = [...document.querySelectorAll('button[aria-label^="Dismiss"]')]
    .filter(b => /job$/.test(b.getAttribute('aria-label')));
  let added = 0;
  for (const b of dismissButtons) {
    let card = b;
    for (let i = 0; i < 8 && card; i++) {
      card = card.parentElement;
      if (card && card.getAttribute('role') === 'button') break;
    }
    if (!card) continue;
    card.scrollIntoView({ block: 'center' });
    card.click();
    await sleep(1300); // the detail pane can lag; distrust a description naming another company
    const id = new URLSearchParams(location.search).get('currentJobId');
    if (!id || store[id] || old[id]) continue;
    const lines = card.innerText.split('\n').map(s => s.trim()).filter(Boolean);
    const h = [...document.querySelectorAll('h2,h3')].find(x => x.innerText.trim() === 'About the job');
    let desc = '';
    if (h) {
      let box = h.parentElement;
      for (let i = 0; i < 3 && box && box.innerText.length < 400; i++) box = box.parentElement;
      desc = box ? box.innerText : '';
    }
    const yrs = [...desc.matchAll(/(\d{1,2})\s*\+?\s*(?:-|to)?\s*\d{0,2}\s*\+?\s*years?/gi)]
      .map(m => m[0].replace(/\s+/g, '')).slice(0, 4).join(',');
    const pay = (desc.match(/\$\s?\d{2,3}[,.]?\d{0,3}\s*[kK]?\s*(?:-|–|to)\s*\$?\s?\d{2,3}[,.]?\d{0,3}\s*[kK]?(?:\s*(?:per|\/)\s*(?:hour|hr|year|yr))?/) || [''])[0];
    const flags = FLAG_WORDS.filter(k => new RegExp(k, 'i').test(desc));
    store[id] = {
      tag,
      title: lines[0],
      company: lines[2] || lines[1],
      loc: lines.find(l => /\(|Remote|Hybrid|NJ|, /.test(l)) || '',
      sal: lines.find(l => /\$/.test(l)) || '',
      pay, yrs, flags: flags.join(','),
      snip: desc.replace(/\s+/g, ' ').slice(0, 450),
    };
    added++;
    localStorage.setItem('__jobs2', JSON.stringify(store));
  }
  return added;
}

async function run(tag, pages = 2) {
  localStorage.setItem('__status', tag + ' running');
  for (let p = 1; p <= pages; p++) {
    await harvest(tag);
    if (p < pages) {
      const next = [...document.querySelectorAll('button')].find(b => b.innerText.trim() === 'Next');
      if (!next) break;
      next.click();
      await sleep(3500);
    }
  }
  localStorage.setItem('__status', tag + ' done');
}

// Example: run('remote-helpdesk', 2);
