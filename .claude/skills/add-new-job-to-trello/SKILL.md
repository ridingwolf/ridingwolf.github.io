---
name: add-new-job-to-trello
description: Add job vacancies as cards to the Job-search-2027 Trello board, without creating duplicates, with labels for arrangement and contract type and links to related cards. Use at the end of a find-jobs search, and whenever the user asks to add, put, save or track a job, vacancy, listing or mission on Trello or "the board", also when they only paste a listing link and say "add this one".
---

# Add new job to Trello

Writes job vacancies as cards to the Trello board **Job-search-2027** (`https://trello.com/b/d5G4xJqX/job-search-2027`), using the Trello connector. The board is where the user tracks applications, so a card is the lasting record of a vacancy.

The skill creates cards in the `New` list and, in one narrow case, adds a link to an existing card. It keeps each list it touches in match order (step 5). It does not move cards to another list, archive or delete them, and it does not apply or contact anyone.

## 1. What is needed for each vacancy

A card needs these facts, taken from the listing page itself:

- role title, company (and agency, when the listing comes through one), place
- the website of the company or end client, when it is known (see "Company site" in step 4)
- arrangement: hybrid, on-site or remote, with office days when stated
- travel time and mode for hybrid and on-site roles
- contract type, and salary or rate when stated
- date posted and the listing link
- stack, a one or two sentence role summary
- percentage match, the profile it was scored against, and the main gap
- an application deadline, when the listing states one

**Called from `find-jobs`:** the shortlist already has all of this. Use it as it is.

**Called on its own** (the user gives a link or describes a job): open the listing and read it. Then score it and estimate the travel time with the rules in `../find-jobs/SKILL.md`: the profiles in step 1, "Which jobs qualify" and "Percentage match". Those rules live there so that cards added by hand and cards from a search can be compared. When the job does not meet the qualifying rules (for example too far, or remote on payroll), add it anyway, because the user asked for it, and say in the Main gap line which rule it misses. When a fact is not in the listing, write "Not stated" instead of guessing.

## 2. Find the board and read what is on it

The board has these lists, which are the user's workflow: `New`, `prospecting`, `in progress`, `waiting for response`, `rejected`, `discarded by me`. New cards go into `New` only. Find the board and its lists by name at the start instead of relying on stored ids, and if the board or the `New` list is missing, say so and stop instead of creating a board or list.

Read the cards on all lists of the board, archived ones included, and the board's labels, before creating anything. Keep the order in which each list returns its open cards: that is the order on the board, and step 5 needs it.

## 3. Never create a card for a vacancy that is already on a card

One vacancy, one card: a second card splits the user's notes and status over two places. Check every vacancy against the cards that were read.

A vacancy already has a card when a card description contains the same listing link, the card title has the same company and role, or the card describes the same mission through another agency. Skip those, wherever the card sits: a card in `rejected` or `discarded by me` is a decision the user already made, and creating it again in `New` would undo that.

When it is unclear whether a listing is the same vacancy as an existing card (same company and place with a similar role, or a repost under a slightly different title), do not create a card; name it in the reply as a possible duplicate, with the card it resembles, so the user can decide.

Do not move existing cards to another list, and do not rename, edit, relabel, comment on or archive them; the user does that. The one exception: when a new listing is the same mission as an existing card but through another agency, add that agency's link to the card's **Also listed through** lines (and the Freelance or Payroll label when that agency offers a contract type the card does not have yet), change nothing else on the card, and leave it in the list it is in. Its place within that list follows step 5.

**Mark updates on cards the user already picked up.** When a card that gets such an update is no longer in the `New` list, the user has already read it and will not notice a silent change. So on those cards also attach the orange `Updated` label, and add a line `**Updated:** <date>: <what was added>` at the end of the description (for example `**Updated:** 20 Dec 2026: added the Satellit listing for the same mission`). Keep earlier Updated lines and add the new one below them. Cards still in `New` get the update without the label or the line, because the user has not gone through them yet. Never remove the `Updated` label; the user takes it off when they have seen the change.

## 4. Create the cards

One card per new vacancy, in the `New` list. Where each card ends up in the list is decided in step 5, so the position at creation does not matter.

- **Title:** `<match>% · <role> · <company> (<place>)`, for example `85% · Senior Full Stack Developer .NET / Angular · Scrada (Oosterzele)`. For remote roles put the arrangement instead of a place, for example `60% · Full-Stack Engineer, remote contract · Stradem`.
- **Description:**

  ```markdown
  **Match:** <percentage> (<profile> profile)
  **Arrangement:** <Hybrid / On-site / Remote, with office days when stated>
  **Office:** <place, travel time and mode; "whitelisted" or "borderline" where it applies>
  **Contract:** <payroll / freelance, salary or rate when the listing states it>
  **Posted:** <date>
  **Link:** <listing URL>
  **Also listed through:** <one line per other agency: agency name, listing URL, and what differs there; leave this out when there is only one listing>
  **Company site:** <company or end client name>: <URL of its own website; leave this line out when the company is not known>

  **Stack in the listing:** <technologies>
  **Role:** <one or two sentences>
  **Main gap:** <gap>

  Found by job search of <date>. Travel time is an estimate.
  ```

  For remote roles, replace the Office line with `**Company country:** <country or "not stated">`. For a card added on its own, end with `Added on <date>.` instead of the "Found by job search" line.
- **Company site:** add this line whenever the company the work is for is known: the employer of a direct listing, or the end client of a mission through an agency. It lets the user look up the company from the card. Link the company's own website, not the agency's and not a job board's company page. Take the address from the listing when it gives one; otherwise look it up, and check that the site belongs to this company (same name, sector and place) before adding it. Known means the listing or email names the company, or the user has said who it is. When an agency keeps its client anonymous, leave the line out and do not guess; when the client has only been worked out from clues, write `**Probable client:**` with the reason and the link instead, so a guess never reads as a fact.
- **Related cards:** when the vacancy is linked to a card that is already on the board, add a line `**Related cards:** <card title> (<list it is in>): <Trello card URL>` under the links, one line per card, with a few words on how they are linked. Linked means: the same employer or end client with a different role, the same agency with a different role at the same client, or a possible duplicate that got a card anyway because the user asked for it. This lets the user see from a new card that they already have a history with that company, for example a card in `rejected` or `waiting for response`. Use the card URLs from the board read in step 2; do not edit the older card to point back.
- **Due date:** only when the listing states an application deadline; set it to that date.
- **Labels:** attach them right after creating the card, so the board can be filtered on arrangement and contract type.

  | Label | Colour | Attach when |
  |---|---|---|
  | `Hybrid` | blue | The job is hybrid, or the listing does not say and it is not remote |
  | `On-site` | red | The listing or the site's workplace tag says on-site |
  | `Remote` | purple | The job is fully remote |
  | `Freelance` | green | The listing offers a contract or freelance arrangement |
  | `Payroll` | sky | The listing offers an employee contract |
  | `Updated` | orange | An existing card outside the `New` list was updated (see step 3); never on a new card |

  Every card gets exactly one arrangement label. For the contract type, attach both labels when the listing offers both ("payroll or freelance", "freelance possible"), and none when the listing does not state the contract type; say "Not stated" in the description instead of guessing from the kind of company. Use the board's existing labels by name. Create a label only when one of these six is missing, with the colour above, and leave the board's other labels alone.

The cards hold only what the listing says plus the match and travel estimate. Do not put anything from the CV on a card other than what the Main gap line needs, because the board is visible to everyone in its Trello workspace.

## 5. Put created and changed cards in order

Every list on the board is kept in one order, so the user reads the best matches first, with extra weight for freelance work. The order is decided by a **sort score**: the match percentage at the start of the card title, plus 5 points when the card has the `Freelance` label (also when it has `Payroll` as well). Highest sort score at the top; with the same sort score, cards with the `Freelance` label come first, and after that the most recently changed card. So an 85% freelance card (sort score 90) stands above a 90% card without the label, and below a 90% freelance card.

The sort score is only used for the order. Never write it on the card: the title and the Match line keep the real match percentage.

After creating and updating cards, place every card that was created or changed in this run:

- It goes at the top of its group in its list: the cards with the same sort score that also have, or also lack, the `Freelance` label. When the list has no such card, it goes directly above the first card that comes later in the order, or at the bottom when there is none.
- Several cards of this run in the same group go in the order hybrid, on-site, remote.
- Cards that were not created or changed keep their order relative to each other. Do not re-sort them: the user may have dragged a card on purpose, and Trello counts every move as a change, so its "last activity" date cannot be used to sort afterwards.

A changed card is one this run edited (a description line, a label), in whichever list it sits. Only its place inside that list changes; it never moves to another list.

The Trello connector does not return a card's position, so a card cannot be dropped between two others directly. Work from the order the list was read in:

1. Write down the target order of the whole list: the cards as read, with this run's cards inserted by the rule above.
2. When a card belongs at the very top or the very bottom, move it there with `pos: "top"` or `pos: "bottom"` and leave the rest alone.
3. Otherwise set the position of every card in that list, in target order, to its index times 1024 (first card 1024, second 2048, and so on). Moving within the same list needs the list's own id as the destination. This costs one call per card, so do it once per list at the end of the run, not once per card.

Say in the report which lists were re-ordered.

## 6. Report what was done

End with a short Trello summary:

- how many cards were created, each with a link to the card;
- which vacancies were skipped because a card already existed, each with the list that card is in and a link to it;
- possible duplicates that got no card, with the card they resemble;
- links added to existing cards, and which of those cards got the `Updated` label, with their list;
- the board link.

When this follows a `find-jobs` report, also give a vacancy that has or is linked to an existing card a link to that card next to the listing link in the report tables.

When the Trello connector is not available in the session, say that the cards were not written and that connecting Trello is needed; do not fall back to another tool or a file.
