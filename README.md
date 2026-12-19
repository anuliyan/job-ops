# Job Ops

A personal AI job-search agent, inspired by [career-ops](https://github.com/career-ops-hq/career-ops). It finds fresh IT postings, scores each one 1–5 against my resume before I spend time applying, tracks every application, and drafts a tailored resume and cover letter. Nothing is submitted automatically: I review everything and click Submit myself.

## What's here

| Path | What it is |
|---|---|
| `app/index.html` | The Job Ops dashboard: paste-a-job scoring, tailoring, and the application tracker (status, notes, filters, pages, pipeline counts). |
| `skill/SKILL.md` | The Claude skill that runs the workflow: scan → score → track → tailor. |
| `scripts/linkedin-harvest.js` | Browser script that collects jobs from a signed-in LinkedIn search (last 24 hours, remote or hybrid). |
| `scripts/indeed-fetch.js` | Browser script that collects Indeed job cards for the same roles. |

## How it works

1. **Scan.** LinkedIn (main source) and Indeed, last 24 hours: remote roles across the US, plus hybrid roles in New Jersey. Postings from job aggregators and staffing agencies are skipped so only direct employers remain.
2. **Score 1–5** against the resume:
   - **5**: meets every must-have; level, pay and location fit
   - **4**: one small gap the resume can bridge
   - **3**: real stretch
   - **2**: major gaps
   - **1**: dealbreaker (clearance, on-site outside NJ, pay under range, part-time, wrong field)
3. **Track.** Every 3+ job lands in the dashboard with why it fits, what's missing, pay and a status: New → To apply → Applied → Interview → Offer.
4. **Tailor.** For a chosen job, Claude rewords and reorders only real resume content (never invented) into a tailored summary, bullets and a cover letter, with a list of gaps to address.

## Running the dashboard

`app/index.html` is built for Claude's artifact runtime: it stores jobs with the `db` capability and calls Claude through the `sample` capability (`claude.use("db")`, `claude.use("sample")`). Opened as a plain file, the page loads but shows "Sign in to claude.ai to load your tracker"; storage and scoring need the Claude runtime, or a swap to your own backend (e.g. localStorage or Supabase for jobs, the Anthropic API for scoring).

## Stack

HTML/CSS/vanilla JS · Claude (scoring, tailoring, browser automation) · LinkedIn and Indeed as sources.
