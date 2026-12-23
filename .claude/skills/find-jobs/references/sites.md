# Job sites

Replace `<kw>` with a URL-encoded keyword (for example `.net%20developer`) and `<place>` with a town or region. "Checked" means the URL returned results on 2026-12-13; sites change, so when a URL stops working, fall back to the site's own search box or a `site:` web search, and update this file.

## JSON feeds (fetch and filter locally)

| Site | URL | Notes |
|---|---|---|
| Remotive | `https://remotive.com/api/remote-jobs?search=<kw>` | Checked. Each job has `candidate_required_location`; keep Europe, EU, EMEA, Worldwide or Belgium. Link back to the `url` field. |
| Remote OK | `https://remoteok.com/api` | Checked. Returns the latest jobs, first element is a legal notice. Filter on `tags`, `position` and `location` locally; the `?tag=` parameter returned nothing for `dotnet`. Their terms ask for a link back to Remote OK as the source. |
| Working Nomads | `https://www.workingnomads.com/api/exposed_jobs/` | Checked. Full list, filter on `title`, `tags` and `location` locally. |
| Hacker News "Who is hiring?" | `https://hn.algolia.com/api/v1/search_by_date?tags=story,author_whoishiring&hitsPerPage=3` | Checked. Take the newest story titled "Ask HN: Who is hiring?", then search its comments: `https://hn.algolia.com/api/v1/search?tags=comment,story_<id>&query=<kw>`. Keep comments that mention REMOTE with EU, Europe, EMEA or worldwide. Link: `https://news.ycombinator.com/item?id=<comment id>`. |

## Search pages (open in the browser, read as text)

| Site | URL | Notes |
|---|---|---|
| ICTJob.be | `https://www.ictjob.be/en/search-it-jobs?keywords=<kw>` | Checked. Belgian IT only, payroll and freelance. Filters for contract type and work arrangement are on the page. |
| VDAB | `https://www.vdab.be/vindeenjob/vacatures?trefwoord=<kw>&locatie=<place>&afstand=60` | Checked. Flanders. `afstand` is the radius in km. Use 60 km around the home location: a smaller radius misses places that are within the 1 h 15 limit (Brussels, Antwerp, Brugge) and the whitelisted Leuven. The radius is wider than the 1 h 15 rule on purpose, so check the travel time of every result and drop what is too far. Page is in Dutch. Checked on 2026-12-17: add `&sinds=1` for listings from today and yesterday, and `&sort=datum` for newest first; use `sinds=1` only when the last search was today or yesterday, because it hides everything older. A page shows 15 results. |
| Stepstone | `https://www.stepstone.be/jobs/<kw-with-dashes>/in-<place>` | Checked, for example `/jobs/net-developer/in-gent`. Leave out `/in-<place>` for all of Belgium. |
| LinkedIn Jobs | Signed in: `https://www.linkedin.com/jobs/search/?keywords=<kw>&geoId=100565514&f_TPR=r604800`<br>Signed out: the same with `location=Belgium` instead of `geoId` | Always ask the user to sign in first (see SKILL.md); signed out, the list is limited. Checked signed in on 2026-12-17: set the place with `geoId`, because it is kept after the redirect while `location` is not: `100565514` is Belgium, `91000000` is the European Union. `f_TPR` (`r86400` is the last day, `r604800` 7 days, `r1209600` 14), `sortBy=DD` (newest first) and `start=25` (second page) are kept too. Result cards that were opened before say "Viewed", so start with the ones that do not. Add `&f_WT=2` for remote, `&f_WT=3` for hybrid, `&f_JT=C` for contract; signed in these are dropped, so a Europe-wide search also returns jobs that are not remote: check the label on each card. The filter parameters are from memory, apart from `f_TPR`; confirm them against the filter buttons on the page. Observed on 2026-12-13: signed out, LinkedIn answers with HTTP 429 after roughly ten pages, so keep signed-out use to a few searches. Signed in, the URL redirects to `/jobs/search-results/`, searches around the profile's own location when there is no `geoId`, and drops the `location`, `f_WT` and `f_JT` parameters, so the contract filter has to be set with the filter buttons. Each result card shows an On-site, Hybrid or Remote label: use it for the qualifying rules. Clicking a card puts its id in `currentJobId`; the listing link is `https://www.linkedin.com/jobs/view/<id>`. A listing can show "Applied": mention that in the report. |
| Indeed | `https://be.indeed.com/jobs?q=<kw>&l=<place>&fromage=14` | Checked: results loaded in the browser on a second try, after a Cloudflare bot check (403) on the first. `fromage` is the age in days. When the bot check appears, do not try to pass it: retry once later in the search, and if it is still there, ask the user to complete the check in the browser pane or list the site as not searched with this URL. Decline the cookie banner ("Reject All"). |
| We Work Remotely | `https://weworkremotely.com/remote-jobs/search?term=<kw>` | Checked. Each job lists the allowed countries; check that Belgium or a Europe-wide region is included. |
| Landing.jobs | `https://landing.jobs/jobs?q=<kw>` | Checked, redirects to a keyword page. European tech jobs, many in Portugal; check the remote policy. |
| JustRemote | `https://justremote.co/remote-developer-jobs` | Checked. No keyword in the URL; read the developer list and filter. Many listings are US-only. |
| Freelance Network | `https://www.freelancenetwork.be` | Checked (home page only). Freelance missions in Belgium, page in Dutch. Use the "Opdrachten" section. |
| Malt | `https://www.malt.be` | Not checked. Freelance marketplace: clients find freelancers through profiles, so there are few public listings to search. |
| Pro Unity | `https://www.pro-unity.com` | Not checked. Freelance missions, most are visible only after signing in. |

## Blocked or sign-in sites (use a `site:` web search)

| Site | URL | Notes |
|---|---|---|

## Consultancies and recruiters

These place developers at clients, on payroll or freelance. Their vacancies also show up on ICTJob, VDAB and LinkedIn, so search the career pages directly only when the user asks for consultancy roles.

- Cronos Group: `https://www.cronos-groep.be`
- AE: `https://www.ae.be`
- Axxes: `https://www.axxes.com`
- Harvey Nash: `https://www.harveynash.be`
- Computer Futures: `https://www.computerfutures.com`
- Hays: `https://www.hays.be`
