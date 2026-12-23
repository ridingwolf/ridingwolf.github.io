---
name: cleanup-board
description: Clean up the Job-search-2027 Trello board in one run - archive the cards whose vacancy is no longer listed, remove dead links from the others, and then put the New and prospecting lists in order. Use whenever the user asks to clean up, tidy or maintain the board or Trello, or asks for both the archiving of dead vacancies and the ordering of the cards.
---

# Clean up the board

Runs the two maintenance skills of the Trello board **Job-search-2027** (`https://trello.com/b/d5G4xJqX/job-search-2027`) one after the other, so the board only holds vacancies the user can still act on, with the best matches at the top.

This skill adds no rules of its own. Each step is done by reading the other skill's `SKILL.md` and following it in full, with all its limits: only listings are read and only Trello cards are changed, nobody is contacted, no password is typed, no bot check is bypassed, nothing is deleted, and working files stay outside this repository.

## 1. Archive what is no longer listed

Follow `../archive-no-longer-listed/SKILL.md`: check the vacancy links on the open cards of all lists, archive the cards whose vacancy is gone with the `no-longer-listed` label, and remove the dead links from the cards that stay.

## 2. Order the cards

Follow `../order-trello-cards/SKILL.md` for the lists `New` and `prospecting`.

This step comes second on purpose: archiving takes cards out of the lists, and ordering afterwards saves moving cards that are about to go. Read the board again for this step instead of using what step 1 read, because cards were archived and descriptions changed in between. The ordering only looks at the title and the labels, so it does not depend on the outcome of the link check: order the lists also when links could not be checked.

## 3. Report

Give one report with the two parts under each other: first the report of `archive-no-longer-listed` (archived, kept because reposted, dead links removed, could not be checked), then the report of `order-trello-cards` (per list what was ordered). End with the board link.

When step 1 could not be finished (for example the browser pane or a sign-in was missing), still do step 2 and say clearly which part of step 1 was not done. When the Trello connector is not available in the session, say that nothing was changed; do not fall back to another tool.
