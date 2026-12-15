---
name: validate-pdf
description: Check that an existing CV / resume PDF has readable, extractable text, contains everything from the resume data, and has its title font embedded. Use when asked to validate, check or verify a CV PDF that was already generated, or whether a CV PDF is readable for recruiters' systems (ATS), up to date or complete. The generate-pdf skill runs the same check on every new PDF.
---

# Validate a CV PDF

Recruiters' systems read the text of the PDF, not the picture of it. This check extracts that text and compares it with the resume data. It only reads the PDF; the local site does not have to run.

## Steps

1. Find the PDF. When the user names none, take the newest `CV_*.pdf` in the Downloads folder and say which one it is.
2. Decide which resume data it belongs to:
   - the checked-out branch, with uncommitted changes: the default;
   - another branch, such as a tailored CV (`tailored-cv/...`), or an older commit: pass `-Ref`. The commit a PDF was printed from is at best a guess from its date (`git log --before=<date> -1 --format=%h`); say so.
3. Run the script with PowerShell 7:

   ```powershell
   pwsh -File .claude/skills/validate-pdf/validate-cv-pdf.ps1 -Path <file.pdf>
   ```

4. Report the result: passed, or every `PROBLEM` and `WARNING` line. Tell the two kinds of failure apart:
   - **Not readable:** pages without text, unreadable characters, a font that is not embedded, or nearly all values missing. The PDF should not be sent.
   - **Different data:** the text is readable, but a few values are missing. The PDF was probably printed from another version of the resume. Say which values, and offer to check against another branch or to print a new one with the `generate-pdf` skill.

Do not change, replace or delete the PDF.

## What is checked

- **Fails** (exit code 1) when a page has no text, when there are unreadable characters, or when a section title or a value from the data is missing. Skills in `hiddenSkills` that are only a general skill are not expected.
- **Fails** when the title font `Portico-Stencil` is not embedded. The page loads it from `wolfcraft.io`; when that site is not reachable while printing, the titles silently get a default font. When the site gets another title font (`style/fonts.css`), change the default of `-RequiredFonts` in the script.
- **Warns** when a value is only found with its words glued together.
- **Not checked:** the reading order, the layout, and text in the PDF that is no longer in the data.

## Script options

- `-Path <file.pdf>`: the PDF to check, required.
- `-Ref <branch or commit>`: compare with the resume data of that branch or commit.
- `-Url <url>`: compare with the resume data of a served site. `generate-pdf` uses this, so the PDF is compared with the page it was printed from.
- `-RequiredFonts <names>`: the fonts that have to be embedded.

The text is extracted with `pdftotext`, which is included in Git for Windows.
