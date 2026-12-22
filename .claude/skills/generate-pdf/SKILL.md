---
name: generate-pdf
description: Generate an A4 PDF of the resume page from the checked-out branch and store it in the Downloads folder. Use when asked to create, generate, export or print a PDF version of the CV / resume page.
---

# CV to PDF

Prints the locally served page to an A4 PDF with the page's own print styling (`style/print.css`).

## Steps

1. Report the branch and whether the working tree is clean (`git branch --show-current`, `git status --short`), so it is clear what the PDF was built from. Uncommitted changes are included in the PDF; say so when there are any.
2. Make sure the local site is running on port 4000: start the `jekyll` configuration from `.claude/launch.json` (or `bundle exec jekyll serve --port 4000`). The first build takes 10 to 15 seconds.
3. Run the script with PowerShell 7:

   ```powershell
   pwsh -File .claude/skills/generate-pdf/print-cv.ps1
   ```

   The script also checks that the PDF has readable text and the title font, with the `validate-pdf` skill. The last output line is the path of the PDF.
4. When the check fails, the PDF is written but not usable: report what is missing or unreadable and do not present the PDF as finished. Pass on warnings too. When only the title font is missing, check the connection to `wolfcraft.io` and print again.
5. Read the PDF and check every page before reporting: A4 pages, the stamp, all sections present, the skill matrix in columns with dots between each skill and its duration. Mention entries or matrix groups that are split across a page break; do not change the print styling unless asked.

## Script options

- Default output: `%USERPROFILE%\Downloads\CV_<Name>_<yyyyMMdd>.pdf`, where the name is `Personal summary` > `Name` from `Curriculum_vitae.json`.
- `-OutDir <folder>` and `-FileName <name.pdf>` change the destination.
- `-Force` overwrites an existing file. Without it the script stops when the file exists; ask before overwriting a file from an earlier day or session.
- `-Url <url>` prints another address, `-DebugPort <port>` changes the DevTools port (default 9333).

## Why a script

`msedge --headless --print-to-pdf` always produces US Letter pages. The script uses the DevTools protocol (`Page.printToPDF`) to get A4, and waits until the client-side rendering replaced the loading screen and the fonts are loaded.
