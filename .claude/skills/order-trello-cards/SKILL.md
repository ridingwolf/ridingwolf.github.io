---
name: order-trello-cards
description: Put the cards in the New and prospecting lists of the Job-search-2027 Trello board in order, by match percentage and then freelance first. Use whenever the user asks to order, reorder, sort, re-sort or rank the cards or vacancies on Trello or "the board", or says the board or a list is out of order.
---

# Order Trello cards

Sorts the cards of the Trello board **Job-search-2027** (`https://trello.com/b/d5G4xJqX/job-search-2027`), so the user reads the best matches first. The skill only moves cards inside their own list. It does not change a title, description or label, and it never moves a card to another list or archives one.

## 1. The order

A list is sorted on two things, in this order:

1. **Match percentage**, highest first. It is the number at the start of the card title (`85% · Senior ...`).
2. **Freelance first.** Within the same percentage, cards with the `Freelance` label come before cards without it. A card that has both `Freelance` and `Payroll` counts as freelance.

Cards that are equal on both keep the order they had relative to each other. Do not use the "last activity" date as a third key: Trello counts every move as activity, so after one reorder that date is the same for the whole list and says nothing about when a card's content changed.

The percentage is not weighted: a 90% payroll card stands above an 85% freelance card.

A card whose title does not start with a percentage goes to the bottom of its list, in the order it had. Name it in the report.

## 2. Which lists

By default the lists `New` and `prospecting`. The other lists (`in progress`, `waiting for response`, `rejected`, `no response`, `discarded by me`) are in the order the user works in and are left alone, unless the user names them or asks for the whole board.

Find the board and the lists by name, as `add-new-job-to-trello` does.

## 3. Read the board and work out the moves

Read the open cards of the board with their position (`list_by_board`). The result is large: parse it with a script and keep it, like every working file, outside this repository, because the repository is public and the board is private.

Per list, sort the cards by their current position, then sort them by the two keys of step 1 with a stable sort. When the result is the same order as the current one, the list needs no moves; say so and do not touch it.

## 4. Move the cards

Move every card of a list that is out of order, not only the ones that are in the wrong place. Dropping single cards between two others gives positions that lie very close together, and Trello then renumbers the list by itself.

- Take a base above the highest position in that list, rounded up to a round number.
- Give the first card of the target order the base plus 16384, the second the base plus 2 × 16384, and so on.
- Move each card with the list's own id as the destination and that position. It is one call per card; send them in batches.

While the moves run, the list is out of order: the cards that still have their old position stand above the ones that were moved. So finish a list once it is started, and when the run is interrupted, say which list is half done.

## 5. Check

Read the board again and check per list that every card stands at or above the next one on the two keys, and that the number of cards is the same as before. Fix what is off before reporting.

## 6. Report

- Per list: how many cards were ordered, or that it was already in order or empty.
- The number of cards per match percentage, split in freelance and other, for the lists that were ordered.
- Cards without a percentage in the title.
- The lists that were not touched, and the board link.

When the Trello connector is not available in the session, say that nothing was changed; do not fall back to another tool.
