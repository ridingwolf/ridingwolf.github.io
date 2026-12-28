---
name: find-jobs
description: Search job boards for developer and tech lead vacancies (hybrid and on-site roles within 1 h 15 of home, and remote freelance roles in Europe) report a shortlist with a percentage match per job and links, and write the new vacancies as cards to the Job-search-2027 Trello board. Use whenever asked to find, search, look for or check jobs, vacancies, openings, freelance missions or remote opportunities, or "what's out there" for the CV owner, even when no specific site is named.
---

# Find jobs

Searches a fixed set of job sites for two profiles, developer and tech lead, returns a shortlist of vacancies with a percentage match for each, and adds the new ones as cards to the Job-search-2027 Trello board. Before it searches, it cleans up that board. The skill only reads listings. Apart from changing Trello cards (cleaning up the board through the `cleanup-board` skill, and creating cards through the `add-new-job-to-trello` skill), it changes nothing: it does not apply, create accounts or alerts, or contact anyone, and it never types a password: where a sign-in helps (LinkedIn), the user signs in themselves.

## First: clean up the board

Start every search by following the `cleanup-board` skill (`../cleanup-board/SKILL.md`): it archives the cards whose vacancy is no longer listed, removes dead links from the others, and puts the `New` and `prospecting` lists in order. The search then checks for duplicates against a board that only holds open vacancies, and a vacancy that was taken down and posted again is recognised as a repost instead of being added as a second card.

- Do the LinkedIn sign-in check of step 2 before the clean-up, because the clean-up reads LinkedIn listings too. When the user is not signed in, ask, and check the links of the other sites while waiting. When the sign-in does not come, the LinkedIn links stay unchecked, as `archive-no-longer-listed` describes; do not hold up the search for them.
- A clean-up that could not be finished does not stop the search. Say in the report which part was not done.
- Put the clean-up report at the top of the search report of step 4, under its own heading, and keep it short: the cards archived, the cards kept because of a repost, the dead links removed, what could not be checked, and the lists that were ordered.
- Skip the clean-up only when the user says so for this search, or in the extended run of step 6, which follows a run that already did it.

## 1. Set up the search

### Profiles to search for

Search for these two profiles. They are fixed here on purpose: the search is driven by the kind of role wanted, not by keywords pulled from the CV.

| Profile | What the role is | Search terms |
|---|---|---|
| **Developer** | Hands-on software development by an experienced developer: designs and builds features independently, owns technical quality, mentors less experienced colleagues | `developer`, `software engineer`, `software developer`, `full stack developer`, `ontwikkelaar`, `développeur` |
| **Tech lead** | Technical leadership of a development team: sets the technical direction and architecture, guards code quality, coaches the team, and usually still writes code | `tech lead`, `technical lead`, `lead developer`, `lead software engineer`, `technisch lead`, `lead développeur` |

The developer profile is searched without the word "senior" on purpose: many listings for experienced developers do not put a level in the title, and searching on "senior" misses them. Instead, the level is filtered on the title afterwards: discard a result when its **title** says junior or medior (also `jr`, `mid-level`, `intermediate`, `graduate`, `starter`, `trainee`, `stagiair`, `intern`, `débutant`). A title that names both, such as "Medior/Senior Developer", stays. Look at the title only: the description may mention junior or medior freely, for example "coaching junior developers", which is a sign of a senior role and not a reason to drop it. A listing whose title has no level but whose description clearly asks for a beginner (for example "0 to 2 years of experience") is kept and scores low on role fit.

Use the search terms as the keywords on each site. The Dutch and French terms matter on the Belgian boards, where many listings are not in English. Do not add technologies from the CV to the search terms; the percentage match in step 3 is what separates a good fit from a poor one. Pure people-management roles (engineering manager) and pure architect roles are neighbours of the tech lead profile, not the profile itself: keep them only when the listing describes technical leadership of a team, and let the score reflect the difference.

From `Curriculum_vitae.json`, read two things only:

- **Home location**: the town in `Personal summary` > `Address`, the starting point for the 1 h 15 travel rule on hybrid roles.
- **Skills and experience**: technologies, methodologies and functions across the `Experience` entries. These are not search terms; they are the reference for the technology part of the percentage match.

### Which jobs qualify

A job qualifies only when it fits one of these three work arrangements:

| Arrangement | Location | Contract |
|---|---|---|
| **Remote** (fully remote) | The employer or client is in Europe and accepts someone working from Belgium | Contract / freelance only |
| **Hybrid** | The office is reachable from the home location within 1 h 15, by train, car or motorbike, or it is in a whitelisted location | Contract / freelance or payroll |
| **On-site** (no home working) | Same rule as hybrid: within 1 h 15 or in a whitelisted location | Contract / freelance or payroll |

On-site roles are kept because a nearby employer can be worth it without home working, and because the on-site tag on a job site is often a default the employer never changed. They are reported and labelled separately, so they are easy to tell apart from the hybrid ones. Call a job on-site only when the listing or the site's workplace tag says so; when the listing says nothing about home working, treat it as hybrid and write "hybrid not stated".

What this leaves out: remote roles on payroll, remote roles for companies outside Europe, and hybrid or on-site roles further than 1 h 15 away that are not in a whitelisted location. Drop these, unless the request for this search says otherwise.

For the 1 h 15 rule, one of the three modes being within the limit is enough. The modes are measured differently:

- **Train**: count only the time on the train, from the station of the home location to the station nearest the office, including changes. Do not add the time to get to and from the stations.
- **Car and motorbike**: estimate the door-to-door time from the home location to the office address in the listing, with normal commuting traffic rather than an empty road.

**Whitelisted locations** always qualify for hybrid and on-site roles, whatever the travel time: Leuven. Still report the estimated travel time for these, and mark the job as "whitelisted" in the travel column so it is clear why it passed.

Give the travel time and the mode it is based on for every hybrid and on-site job, also the ones that were dropped for distance when the user asks about them. When the estimate is close to the limit, or the listing only names a region, keep the job and mark the travel time as borderline or unknown instead of dropping it.

Then apply anything the user said in the request (a region, a technology to move towards, a minimum rate, languages, a different arrangement). The request wins over these rules and over the CV where they differ. Do not stop to ask; state the rules and assumptions used in the report instead.

Search terms are the profile terms above and place names only. Never put the name, email address, birth date or street address from the CV into a search box, URL or query: they are not needed to find vacancies and they would leak to third parties.

## 2. Search the sites

Read `references/sites.md` for the site list, the search URL for each site, and how each one behaves. Three kinds of sources are in there:

- **JSON feeds** (remote boards, Hacker News): fetch and filter locally. Cheapest and most reliable, do these first.
- **Search pages**: open the search URL in the browser and read the result list as text. Run both profiles on every site, with two or three of the search terms per profile, because boards title the same job differently.
- **Blocked or sign-in sites**: use a web search restricted to that site (`site:example.com <keywords> <place>`) and treat the results as leads to verify.

Limit results to roughly the last 14 days unless the user asks otherwise; older listings are usually filled. Independent sites can be searched in parallel.

### LinkedIn: always ask for a sign-in first

Signed out, LinkedIn shows only a short, unfiltered slice of its results, and it is the largest source for Belgium. So at the start of every search, before doing anything else:

1. Open `https://www.linkedin.com/jobs/` in the browser pane and check whether the page is already signed in (a signed-in page shows the user's own navigation instead of "Sign in" and "Join now").
2. If it is not, ask the user to sign in to linkedin.com in the browser pane and to say when they are done. Ask every time; do not skip the question because an earlier search went ahead signed out.
3. While waiting, search the other sites, so the question does not hold up the rest of the work. Search LinkedIn last.
4. When the user confirms, run the full search with the filters in `references/sites.md`. If the user declines or does not answer by the time the other sites are done, search LinkedIn signed out and say in Coverage that the LinkedIn results are the limited signed-out list.

The user types their own credentials and handles any verification code. Never enter a password or a code, also not when the user offers them in the conversation. Once signed in, only run job searches and open listings: do not touch the profile, messages, connections, settings, "Easy Apply" or the save and alert buttons, and do not sign out.

When any other site shows a CAPTCHA, a bot check or a sign-in wall, do not try to get past it. Note the site as "not searched" in the report with its search URL, so the user can open it themselves.

## 3. Filter, verify and rank

- **Deduplicate.** The same vacancy appears on several boards and through several recruiters. Merge on company + title, keep the most direct link (the employer's own page over an aggregator).
- **Merge the same mission offered by different agencies.** Consultancies and recruiters often advertise one client mission at the same time. Treat listings as one vacancy when the client description, location, stack and role match, even though the agency and the title differ. Report it once, under the listing with the most detail, and keep the link of every agency, each with the agency name and what differs there (contract type, rate, start date): the agency decides the contract and the margin, so the user wants to choose which one to contact. When it is likely but not certain that two listings are the same mission, still merge them and say "appears to be the same mission".
- **Apply the qualifying rules from step 1.** Sort each job into hybrid, on-site or remote and drop what fits none of them. A listing that says "remote" but asks for regular office days is hybrid, so it falls under the 1 h 15 rule.
- **Check eligibility for remote roles.** Many "remote" listings are US-only or limited to specific countries. Keep a role only when the company is in Europe and the listing allows Belgium, the EU, EMEA or Europe. When the listing does not say, keep it and mark eligibility as unclear.
- **Check the contract type.** Remote roles must be contract or freelance; when a remote listing does not state the contract type, keep it and mark it as unclear. Use the contract and freelance filters of the sites where they exist.
- **Open the listing page of each shortlisted job** before reporting it. Confirm it is still open, and take the facts from the page itself: stack, location and remote policy, contract type, language requirements, salary or day rate when given. Search result snippets are often outdated or truncated.
- **Score each job with a percentage match** (see below) and sort each table by it, highest first.

### Percentage match

Give every shortlisted job one percentage, scored against the profile it fits best, and name that profile. Location and contract type are not part of the score: they are pass or fail rules from step 1.

| Part | Weight | What earns the points |
|---|---|---|
| Role fit | 40 | How closely the title, seniority level and described responsibilities match the profile definition in step 1. A listing that only shares the title but describes a different job (for example a "lead" role that is pure people management) scores low here. |
| Technology | 40 | The share of the technologies the listing requires that appear in the CV. Required technologies count fully, "nice to have" ones count half. |
| Other requirements | 20 | Languages, methodologies, domain knowledge, certifications and years of experience asked for, compared with the CV. |

Add the three parts and round to the nearest 5%, because the inputs are estimates and a figure like 73% would suggest a precision that is not there. Next to the percentage, name the main gap in a few words (for example "Kubernetes required, not on the CV"), so the number can be checked against the listing. When a listing names no technologies at all, leave the technology part out and rescale the other two to 100%: role fit counts for two-thirds and other requirements for one-third. Mark that score with "stack not listed" in the Main gap column, because the percentage then only says how well the role fits on what is known, and the stack still has to be checked with the employer. A listing that names even one technology is scored the normal way. When a listing is too short to score role fit or other requirements, score that part at half and say the listing was thin. Use the same weights for every job in a report so the percentages can be compared with each other.

Report what the listing says. Do not estimate a salary that is not stated, and do not guess the employer behind an anonymous recruiter listing.

## 4. Report

Reply in the conversation with this structure. Aim for 10 to 15 jobs in total; fewer good matches beat a long list.

```markdown
## Job search <date>
Searched for: <profiles and search terms, home location, any user preferences>

### Hybrid (within 1 h 15 or whitelisted)
| Match | Profile | Role | Company | Office location | Travel time and mode | Contract | Main gap | Posted | Link |

<a job offered through several agencies is one row: name all agencies in the Company column and give one link per agency in the Link column>

### On-site (within 1 h 15 or whitelisted)
| Match | Profile | Role | Company | Office location | Travel time and mode | Contract | Main gap | Posted | Link |

### Remote (Europe, contract / freelance)
| Match | Profile | Role | Company | Company country / eligibility | Contract | Main gap | Posted | Link |

### Top picks
<3 to 5 jobs, one or two sentences each: the percentage, why it fits, what the gap is>

### Coverage
Searched: <sites>
Not searched: <site, reason, search URL>
Dropped for travel time: <place (estimated time and mode, number of listings dropped)>, ...
Seen but not opened: <role, company, place, link to the listing>, ...
```

Leave out a section that has no results and say so in Coverage.

Always fill in the "Dropped for travel time" line, in every report: list each place where one or more hybrid listings were dropped because it is more than 1 h 15 away, with the estimated travel time, the mode it is based on, and how many listings were dropped there, for example `Geel (about 1 h 30 by car, 1 listing), Hasselt (about 1 h 25 by train, 3 listings)`. The travel times are estimates, and this list is how the user checks them and spots a place that should have passed or should be whitelisted. Include places dropped straight from a result list without opening the listing. When nothing was dropped for travel time, write "none".

Open every listing that could qualify before reporting; "Seen but not opened" is only for the ones that could not be opened in this run (a rate limit, a bot check, a sign-in wall). Give each of them with a link to the listing itself, so the user can open it in one click, and say why it was not opened. When a site gives no link to a single listing, link the search that shows it. Leave the line out when there are none.

Do not save results inside this repository unless the user asks: it is published as a public website, and a job search is private. The Trello board in step 5 is where results are kept. When the user also wants a file, write it outside the repo or in a path covered by `.gitignore`.

## 5. Write the results to Trello

After the report, add the shortlisted vacancies to the Trello board **Job-search-2027** by following the `add-new-job-to-trello` skill (`../add-new-job-to-trello/SKILL.md`). Read that file and follow it for every shortlisted vacancy: it holds the duplicate check against the cards already on the board, the card layout, the labels, the links to related cards and how updates to existing cards are marked. The board is where the applications are tracked, so the cards are the lasting record of a search; the report in the conversation is the summary.

Pass on what the shortlist already holds for each vacancy (role, company, place, arrangement, travel time, contract, date, links of every agency, stack, role summary, match, profile and main gap), so the listings do not have to be opened again.

End the report with the Trello summary that skill asks for, and remember the number of newly created cards for step 6.

## 6. Offer an extended run when little was added

When the run created fewer than 3 new cards, end by asking the user whether to run again with an extended shortlist. A search that mostly finds what is already on the board is normal a few days after the last one, and the user decides whether widening is worth it, so ask and wait instead of widening unasked. Count only newly created cards: skipped vacancies and links added to existing cards do not count.

In the question, say how many cards were added and what the extended run would change, so the user knows what they are agreeing to:

- listings from the last 30 days instead of 14;
- the listings that were seen in the result lists but not opened in this run;
- more search terms per profile, and the second result page on the sites that have one;
- the consultancy career pages in `references/sites.md`;
- lower matches too, down to 50%.

The qualifying rules of step 1 (remote or hybrid, travel time, contract type) stay the same in an extended run, unless the user says otherwise; it widens how far the search looks, not which jobs are acceptable. When the user agrees, run the extended search, report only what is new compared with the first run, and write those cards the same way. Do not ask a second time after an extended run.

## After the report

Useful follow-ups to offer, not to do unprompted: a fresh CV PDF with the `generate-pdf` skill, a closer look at one company, or a narrower search. Applying, sending messages and creating job alerts need an account and are the user's to do.
