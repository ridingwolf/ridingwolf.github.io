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

   The script also checks that the PDF has readable text and the title font, see below. The last output line is the path of the PDF.
4. When the check fails, the PDF is written but not usable: report what is missing or unreadable and do not present the PDF as finished. Pass on warnings too.
5. Read the PDF and check every page before reporting: A4 pages, the stamp, all sections present, the skill matrix in columns with coloured underlines. Mention entries or matrix groups that are split across a page break; do not change the print styling unless asked.

## Script options

- Default output: `%USERPROFILE%\Downloads\CV_<Name>_<yyyyMMdd>.pdf`, where the name is `Personal summary` > `Name` from `Curriculum_vitae.json`.
- `-OutDir <folder>` and `-FileName <name.pdf>` change the destination.
- `-Force` overwrites an existing file. Without it the script stops when the file exists; ask before overwriting a file from an earlier day or session.
- `-Url <url>` prints another address, `-DebugPort <port>` changes the DevTools port (default 9333).

## Text and font check

Recruiters' systems read the text of the PDF, not the picture of it. `print-cv.ps1` therefore runs `test-pdf-text.ps1` on every PDF. It extracts the text with `pdftotext` (included in Git for Windows) and compares it with the resume data of the local site.

- **Fails** (exit code 1) when a page has no text, when there are unreadable characters, or when a section title or a value from the data is missing. Skills in `hiddenSkills` that are only a general skill are not expected.
- **Fails** when the title font `Portico-Stencil` is not embedded. The page loads it from `wolfcraft.io`; when that site is not reachable the titles silently get a default font. Check the connection and print again. When the site gets another title font (`style/fonts.css`), change the default of `-RequiredFonts` in the script.
- **Warns** when a value is only found with its words glued together.
- It does not check the reading order.

To check an existing PDF against the current data:

```powershell
pwsh -File .claude/skills/generate-pdf/test-pdf-text.ps1 -Path <file.pdf>
```

## Why a script

`msedge --headless --print-to-pdf` always produces US Letter pages. The script uses the DevTools protocol (`Page.printToPDF`) to get A4, and waits until the client-side rendering replaced the loading screen and the fonts are loaded.
