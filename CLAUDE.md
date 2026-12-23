# AGENTS.md

Guidance for AI coding agents working in this repository.

## What this is

A "living resumé": one JSON data file rendered to a web page by plain JavaScript in the browser. It is published with GitHub Pages at https://cv.wolfcraft.io/ (see `CNAME`). The repository is public, and so is everything committed to it.

There is no build step, no package manager and no framework. Keep it that way unless asked otherwise: no npm dependencies, no bundler, no TypeScript.

## Layout

| Path | What it holds |
|---|---|
| `Curriculum_vitae.json` | The resumé data. The core of the project; most changes are edits to this file. |
| `Curriculum_vitae.MetaData.json` | How the data is presented: section names, combined properties, skill matrix settings and duration corrections. |
| `index.html` | The page shell. It loads `scripts/render_data.js` as an ES module. |
| `scripts/` | Rendering code as ES modules: `render_data.js` (entry point), `formatters.js`, `customFormatters.js`, `htmlRendering.js`, `skillMatrix.js`, `svgAssets.js`, `behaviour.js`. |
| `style/` | CSS. `main.css` imports the rest; `sections/` has one file per resumé section; `print.css` is the print and PDF layout. |
| `assets/`, `avatars/` | Images and icons. |
| `.claude/skills/` | Agent skills, see below. |

## Editing the resumé data

- The top-level keys of `Curriculum_vitae.json` are the section titles shown on the page, in that order. Renaming a key renames a section.
- An `Experience` entry has `Company`, `Period`, `Function`, `Description headline`, `Description`, `Technologies` and `Methodologies`. Follow the shape of the existing entries.
- The skill matrix is calculated from `Technologies` and `Methodologies` across the `Experience` entries. Spell a skill exactly as it is spelled elsewhere, or it becomes a second row in the matrix.
- Corrections to the calculated durations live in `durationCorrectionsInMonths` in the metadata file, not in the data file.
- The data file describes a real person. Do not invent, embellish or reword experience; change facts only when asked to.

## Code style

- Indent with tabs in JSON, HTML, CSS and JavaScript, as nearly all existing files do. When a file uses spaces, follow that file.
- Plain browser JavaScript with ES module `import` / `export`. No Node-only APIs in `scripts/`.
- Paths in `index.html` are root-relative (`/scripts/...`, `/style/...`), so the page must be served from the repository root.

## Running and checking

- Serve locally with Jekyll on port 4000: the `jekyll` configuration in `.claude/launch.json`, or `bundle exec jekyll serve --port 4000`. The first build takes 10 to 15 seconds.
- `Gemfile` and `Gemfile.lock` are for local use only and are ignored by git on purpose (see `.gitignore`). Do not commit them.
- There are no automated tests. Check a change by loading the page: look for console errors, check the section you changed, and check the print layout when you touched layout or `style/print.css`.
- `_site/` is build output and is ignored.

## Skills

| Skill | Use |
|---|---|
| `generate-pdf` | Print the locally served page to an A4 PDF in the Downloads folder, and validate it. |
| `validate-pdf` | Check the text, completeness and title font of a CV PDF that already exists. |
| `find-jobs` | Search job sites for vacancies that match the resumé and report a shortlist. |
| `add-new-job-to-trello` | Add vacancies as cards to the job-search Trello board, without duplicates. |
| `add-job-from-email-to-trello` | Add a vacancy that arrived by email to that board. |
| `order-trello-cards` | Put the cards in the New and prospecting lists of that board in order: by match percentage, then freelance first. |
| `archive-no-longer-listed` | Check the vacancy links on that board, archive the cards whose vacancy is gone, and remove dead links from the others. |
| `cleanup-board` | Run `archive-no-longer-listed` and then `order-trello-cards` on that board. |

Each skill's `SKILL.md` holds its own rules. Read it before doing that kind of task.

## Privacy

- Job-search material is private: search results, recruiter emails, rates, application status. Never write it into this repository. Keep working files outside the repository.
- Do not put the name, email address, birth date or address from the resumé into search boxes, URLs or requests to other services.
- The job-search skills only read listings and write Trello cards. They do not apply, reply to recruiters, create accounts or alerts, or enter passwords.

## Git

- Commit and push only when asked.
- Commit directly to `main`; only make a branch for making a client tailored cv.
- `main` is what GitHub Pages publishes, so a merge to `main` goes live.
