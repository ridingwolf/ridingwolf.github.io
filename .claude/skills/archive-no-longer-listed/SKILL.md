---
name: archive-no-longer-listed
description: Check the vacancy links on the cards of the Job-search-2027 Trello board and archive the cards whose vacancy is no longer listed anywhere, with a black no-longer-listed label; a card that still has a working link only loses its dead links. Use whenever the user asks to archive or remove dead, expired, closed, filled or no-longer-listed vacancies, or to check which cards or links on the board are still open. For a general clean-up of the board, use cleanup-board.
---

# Archive no longer listed

Goes through the open cards of the Trello board **Job-search-2027** (`https://trello.com/b/d5G4xJqX/job-search-2027`), opens every vacancy link on them, and archives the cards whose vacancy is gone. The board stays a list of vacancies the user can still act on.

The skill only reads listings and changes Trello cards. It does not apply, contact anyone or create accounts, and it never types a password. Archiving in Trello can be undone by the user; the skill never deletes a card.

## 1. Read the board and collect the links

Find the board and its lists by name, as `add-new-job-to-trello` does. Read the open cards of all lists, not only `New`: a card in `waiting for response` or `discarded by me` can hold a dead link too.

From each card description, collect the **vacancy links**: the `**Link:**` line, the `**Also listed through:**` lines, and a posting on the employer's own site (for example on a `**Probable client:**` line). These are not vacancy links and are never checked or removed: the `**Company site:**` line and the Trello links under `**Related cards:**`.

A card without any vacancy link (for example one added from an email, with a `**Source:**` line) is left alone and named in the report.

Keep working files, such as the list of links and their status, outside this repository: the repository is public and the board is private.

## 2. Check every link

Each link ends up as **dead**, **live** or **unknown**. A 200 response proves nothing: most job sites answer 200 for a listing that is gone, and the word "offline" or "expired" appears somewhere in the scripts of every page. Use the test for the site, and test it first on one listing that is known to be open.

| Site | Dead when | How to check |
|---|---|---|
| VDAB | The page says "Deze vacature is niet meer gepubliceerd" | The page is built in the browser, so open it in the browser pane and read the text. The data address behind it refuses direct requests (403). |
| LinkedIn | The top of the page says "No longer accepting applications", or the page says the job id is not valid or the posting was removed | Needs the signed-in browser pane; follow the LinkedIn sign-in rules in `../find-jobs/SKILL.md`. Read only the part above "About the job". |
| ICTJob | The address redirects to `/job-offer-offline/<id>` | A plain request that follows redirects is enough; compare the final address. |
| Stepstone | The page data has no `"onlineStatus":"Online"` | A plain request is enough. A `validThrough` date in the past while the status is still online counts as live; mention it in the report. |
| Indeed | Cannot be checked | Indeed answers with a bot check. Do not try to get past it; the link is unknown. |
| Any other site | A 404 or 410, a dead address, or a page that says the vacancy is closed, filled or removed | Read the page text; when it still shows the vacancy and a way to apply, it is live. |

Many pages of the same site can be read in one go from a page of that site in the browser pane, by loading each listing in a hidden frame and reading its text. That is much faster than navigating to each one, and it is still only reading listings.

When a site shows a CAPTCHA, a bot check or a sign-in wall, stop for that site and mark its links unknown. When a page does not load or cannot be read, the link is unknown, not dead.

## 3. Decide per card

| The card's vacancy links | What happens |
|---|---|
| All dead | Check for a repost (below). No repost: label and archive (step 4). |
| Some dead, at least one live | The card stays. Remove the dead links (step 5). |
| Dead and unknown only, or unknown only | The card stays unchanged. Name it in the report, so the user can open the link. |
| All live | Nothing. |

**Check for a repost before archiving.** Agencies often take a listing down and post the same vacancy again under a new link, so a dead link does not always mean the vacancy is gone. For each card that would be archived, search the site the dead link was on for the same title and company. When a listing turns up with the same agency, role, place and stack, the vacancy is still listed: keep the card, replace the link with the new one, and add "posted again on <date>" to the `**Posted:**` line. When it is likely but not certain that it is the same vacancy, keep the card unchanged and name the listing in the report.

## 4. Label and archive

Use the board's `no-longer-listed` label; create it in black when the board does not have it yet. For each card to archive, attach the label first and then archive the card. The label is what lets the user find these cards among the archived ones later.

Change nothing else on an archived card: the description, the other labels and the list it is in stay as they were, so the card can be restored as it was.

## 5. Remove dead links from the cards that stay

A card with both dead and live links keeps only the live ones, so every link on the card works:

- A dead line under `**Also listed through:**` is removed. When no line is left, the heading goes too.
- When the `**Link:**` itself is dead, a live listing from the "Also listed through" lines takes its place, with the agency name in brackets after it.
- Leave the card title, the match, the labels and the rest of the description as they are, also when the title still names an agency whose listing is gone.
- Say on the card what was removed. On a card in `New`, add a sentence to the closing line, for example `The Talentus listing was removed on 23 Dec 2026 because it is no longer listed.` On a card in another list, attach the `Updated` label and add an `**Updated:** <date>: removed the <agency> listing, which is no longer listed` line instead, as `add-new-job-to-trello` describes for updates outside `New`.

Removing a link does not change a card's match or its `Freelance` label, so its place in the list stays the same. When a removed listing was the only one that offered freelance, leave the label and mention the card in the report; the user decides.

## 6. Report

End with a summary:

- **Archived:** each card with its match, title, a link to the card, and what its link showed (for example "LinkedIn: no longer accepting applications"), plus the list it was in.
- **Kept because it was reposted:** the cards that got a new link.
- **Dead links removed:** the cards that keep a live link, with the agencies whose listings were removed.
- **Could not be checked:** the cards with unknown links, per list, and why (for example the Indeed bot check).
- How many cards and links were checked, and the board link.

When the Trello connector is not available in the session, say that nothing was changed; do not fall back to another tool.
