---
name: job-ops
description: Anu's job-search agent: scan job boards for fresh IT roles, score each 1-5 against the resume, add matches to the Job Ops tracker, and tailor a resume and cover letter. Use for 'run a job scan', 'find me jobs', 'score this job', 'tailor my resume for…'.
---

# Job Ops

A personal version of career-ops: find fresh postings, score them honestly against the resume, track them, tailor applications. Claude never submits an application or sends a message; Anu reviews and clicks Submit.

## Where things live
- **Tracker:** the Job Ops artifact (see `app/index.html` in this repo).
  - Jobs: collection `jobs`, one doc per job at `jobs/<id>` (LinkedIn job ID; `indeed-<jk>` for Indeed; `p<timestamp>` for pasted jobs).
  - Fields: `id, title, company, url, location, salary, posted, score (1-5), why, gaps, status, notes, source, jd`.
  - `source` must contain the scan date (`linkedin-scan YYYY-MM-DD` / `indeed-scan YYYY-MM-DD`): the page's "Latest scan" filter uses it.
  - `status` is one of: New, To apply, Applied, Interview, Offer, Rejected, Skipped. New jobs get `New`.
  - Profile: doc `profile/main` field `text`. Read it before scoring; if missing, use the criteria below.
- Before adding jobs, list `jobs` and skip IDs already there. Never overwrite status or notes Anu has set. Skip reposts of a job already tracked.

## Direct employers only
Anu wants jobs posted by the hiring company itself. Do not add postings from:
- Job-board aggregators and repost sites: Jobgether, Remote Hunter, Swooped, Haystack, Joinrs, TalentHop, RemoExperts, Careerscape, VetJobs, Netrolynx AI, Applicantz, and similar "on behalf of our client/partner" listings.
- Recruiting and staffing agencies: e.g. Insight Global, Calance, Green Key Resources, 7Seventy Recruiting, SoTalent, Talent Groups, New Millenium Consulting, E-Solutions, Infojini, Trident Consulting, ECLARO, Lorven Technologies, LT Harper, Referment, neteffects, Iron Systems, Experis, Pomeroy.
Signs of one: "listed on behalf of a partner company", "About Our Client", "recruiting on behalf of our client", "our client is seeking". When the real employer is named, search for that employer's own listing instead.

## Default criteria (override with profile/main)
- Roles: IT support, systems administrator, cloud support, desktop engineer, application engineer, network administrator, help desk analyst (also service desk, endpoint/M365 engineer, systems engineer).
- Location: remote first; hybrid only in New Jersey. NYC hybrid scores 3 at most.
- Pay: $65k–$100k (about $31–$48/hr).
- Freshness: posted in the last 24 hours.
- Strengths and gaps: taken from the resume in the profile. Never assume a skill it does not show.

## Scan
1. Use the browser where Anu is signed in to LinkedIn. Open a new tab and close it when done.
2. LinkedIn (main source): signed-in search page (the public guest API ignores the remote filter), each search with `f_TPR=r86400`:
   - Remote (`f_WT=2`, location United States): help desk / service desk / IT support / desktop support; systems administrator / network administrator / systems engineer / desktop engineer / cloud support / application support / endpoint engineer.
   - NJ hybrid (`f_WT=3`, location `New Jersey, United States`): all target roles.
   Harvest with `scripts/linkedin-harvest.js`. Tool JS results are cut short, so return counts only and read results via a <pre> dump. Long runs keep going in the page after a tool timeout: start without awaiting and poll.
3. Indeed (extra check, mostly NJ employers): `scripts/indeed-fetch.js`. Results are noisy, so keep IT titles only, then fetch `/viewjob?jk=<key>` for descriptions of likely fits.

## Score (1-5)
- 5: meets every must-have; level, pay and location fit. Apply today.
- 4: one small gap the resume can bridge. Apply.
- 3: real stretch (2+ gaps, or level/pay/location mismatch).
- 2: major gaps (core skill or years far beyond the resume).
- 1: dealbreaker: clearance required, on-site outside NJ, pay clearly under $65k, part-time, wrong field.
`why` is one sentence citing real resume items; `gaps` one sentence.

## Add to the tracker
- One `set` per job on `jobs/<id>`, at most 50 per write.
- url: `https://www.linkedin.com/jobs/view/<id>/` or `https://www.indeed.com/viewjob?jk=<key>`; posted: `Last 24 hours`.
- Add every job scored 3+ from a direct employer, then summarize: found, added, and the new 4s and 5s.

## Tailor
Reword and reorder only what is in the resume. Never invent employers, dates, numbers, tools, certifications or achievements. Output a tailored summary + skills line, reordered bullets per role, a cover letter under 250 words, and "Gaps to address".

## Never
Submit applications, send emails or LinkedIn messages, enter passwords, or apply on Anu's behalf.
