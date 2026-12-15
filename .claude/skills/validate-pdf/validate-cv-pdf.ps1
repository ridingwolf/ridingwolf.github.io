<#
.SYNOPSIS
Checks that a resume PDF has readable text: real, extractable text instead of images, outlines or garbled characters.

.DESCRIPTION
Extracts the text with pdftotext (included in Git for Windows) and compares it with the resume data.
Fails when a page has no text, when there are unreadable characters, or when a value from the data is missing.
Also fails when the title font is not embedded: it is loaded from wolfcraft.io, and when that fails the titles
are printed in a default font without any error.
Warns when a value is only found with its words glued together.
The resume data comes from the files in this repository, from a branch or commit (-Ref) or from a served site (-Url).
#>
param(
	[Parameter(Mandatory)] [string] $Path,
	[string] $Ref,
	[string] $Url,
	[string[]] $RequiredFonts = @('Portico-Stencil')
)

$ErrorActionPreference = 'Stop'
if ($Ref -and $Url) { throw 'Pass -Ref or -Url, not both.' }
$repository = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')

function Find-PdfToText {
	$command = Get-Command pdftotext -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
	if ($command) { return $command.Source }

	# Git for Windows ships it, but only has it on the path inside Git Bash
	$git = Get-Command git -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
	$folder = if ($git) { Split-Path $git.Source }
	while ($folder) {
		$candidate = Join-Path $folder 'mingw64\bin\pdftotext.exe'
		if (Test-Path $candidate) { return $candidate }
		$folder = Split-Path $folder
	}
	throw 'The text of the PDF is not checked: pdftotext was not found. It is included in Git for Windows and in Poppler.'
}

function Get-PdfText([string] $pdfToText, [string] $pdf, [string[]] $options) {
	$textFile = [IO.Path]::GetTempFileName()
	try {
		& $pdfToText @options -enc UTF-8 $pdf $textFile
		if ($LASTEXITCODE -ne 0) { throw "pdftotext could not read $pdf (exit code $LASTEXITCODE)." }
		# compatibility normalization turns ligatures into separate letters
		return [IO.File]::ReadAllText($textFile).Normalize([Text.NormalizationForm]::FormKC)
	}
	finally { Remove-Item $textFile -ErrorAction SilentlyContinue }
}

# a font is embedded when its descriptor refers to a font file, the name can have a subset prefix like 'DAAAAA+'
function Test-FontEmbedded([string] $pdfSource, [string] $fontName) {
	$namePattern = '/FontName\s*/(?:[A-Z]{6}\+)?' + [regex]::Escape($fontName) + '(?![\w-])'
	$descriptors = $pdfSource -split '\bendobj\b' | Where-Object { $_ -cmatch $namePattern -and $_ -cmatch '/FontFile[23]?\b' }
	return @($descriptors).Count -gt 0
}

function Get-ResumeFile([string] $name) {
	if ($Url) { return Invoke-RestMethod "$($Url.TrimEnd('/'))/$name" }
	if (-not $Ref) { return Get-Content (Join-Path $repository $name) -Raw -Encoding utf8 | ConvertFrom-Json }

	$consoleEncoding = [Console]::OutputEncoding
	try {
		[Console]::OutputEncoding = [Text.Encoding]::UTF8
		$json = git -C $repository show "${Ref}:$name"
		if ($LASTEXITCODE -ne 0) { throw "Could not read $name from '$Ref'." }
		return $json -join "`n" | ConvertFrom-Json
	}
	finally { [Console]::OutputEncoding = $consoleEncoding }
}

# all the values in the data, without the property names
function Get-Values($data) {
	if ($null -eq $data) { return }
	if ($data -is [string]) { return $data }
	# dates are shown as day, month and year
	if ($data -is [datetime]) { return $data.ToLocalTime().ToString('d MMMM yyyy', [Globalization.CultureInfo]::InvariantCulture) }
	if ($data -is [array]) { foreach ($item in $data) { Get-Values $item }; return }
	if ($data -is [pscustomobject]) { foreach ($property in $data.PSObject.Properties) { Get-Values $property.Value } }
}

function Get-ExpectedTexts($data, $metaData) {
	$generalSkillsSection = $metaData.generalSkills.sectionName
	$metaData.skillMatrix.sectionName

	foreach ($section in $data.PSObject.Properties) {
		if ($section.Name -eq $generalSkillsSection) {
			# only the names are shown, as part of the skill matrix
			$section.Value.PSObject.Properties.Name | Where-Object { $_ -notin $metaData.skillMatrix.hiddenSkills }
			continue
		}
		# the title of the personal summary is not shown
		if ($section.Name -ne 'Personal summary') { $section.Name }
		Get-Values $section.Value
	}
}

$pdf = (Resolve-Path -LiteralPath $Path).ProviderPath
$pdfToText = Find-PdfToText

$source = if ($Url) { $Url } elseif ($Ref) { $Ref } else { 'the checked-out files' }
$data = Get-ResumeFile 'Curriculum_vitae.json'
# versions from before December 2026 have no metadata file
$hasMetaData = -not $Ref -or (git -C $repository ls-tree --name-only $Ref -- 'Curriculum_vitae.MetaData.json')
$metaData = if ($hasMetaData) { Get-ResumeFile 'Curriculum_vitae.MetaData.json' }
$expected = Get-ExpectedTexts $data $metaData | Where-Object { $_ } | Select-Object -Unique
if (-not $expected) { throw "No resume data found in $source to compare the PDF with." }

# in the order of the file and in the order of the layout: a value that wraps can be broken up in one of them
$texts = @((Get-PdfText $pdfToText $pdf @('-raw')), (Get-PdfText $pdfToText $pdf @()))
$problems = [Collections.Generic.List[string]]::new()

# pdftotext ends every page with a form feed
$pages = @($texts[0] -split "`f" | Select-Object -SkipLast 1)
if ($pages.Count -eq 0) { $problems.Add('the PDF has no pages with text') }
for ($index = 0; $index -lt $pages.Count; $index++) {
	if ($pages[$index] -notmatch '\w') { $problems.Add("page $($index + 1) has no readable text") }
}

# replacement characters, private use characters and control characters mean that a font has no usable character mapping
$unreadable = [regex]::Matches($texts[0], '[\uFFFD\p{Co}\p{Cn}]|[\p{Cc}-[\r\n\t\f]]').Count
if ($unreadable -gt 0) { $problems.Add("$unreadable unreadable characters") }

$pdfSource = [Text.Encoding]::Latin1.GetString([IO.File]::ReadAllBytes($pdf))
foreach ($font in $RequiredFonts) {
	if (-not (Test-FontEmbedded $pdfSource $font)) { $problems.Add("font is not embedded: $font") }
}

$squashedTexts = $texts | ForEach-Object { $_ -replace '\s' }
$glued = [Collections.Generic.List[string]]::new()
foreach ($value in $expected) {
	$normalized = $value.Normalize([Text.NormalizationForm]::FormKC).Trim()
	$words = $normalized -split '\s+' | ForEach-Object { [regex]::Escape($_) }
	$pattern = '(?<!\w)' + ($words -join '\s+') + '(?!\w)'
	if ($texts | Where-Object { $_ -cmatch $pattern }) { continue }

	$squashed = $normalized -replace '\s'
	if ($squashedTexts | Where-Object { $_.Contains($squashed) }) { $glued.Add($value) }
	else { $problems.Add("missing text: $value") }
}

foreach ($value in $glued) { "WARNING: words are glued together in the text of the PDF: $value" }
if ($problems.Count -gt 0) {
	# one line each, the error message itself is wrapped
	foreach ($problem in $problems) { "PROBLEM: $problem" }
	throw "$pdf did not pass the check against $($source): $($problems.Count) problem(s)."
}
"Readable text: $($pages.Count) pages, all $(@($expected).Count) values from the resume data ($source) found, embedded font: $($RequiredFonts -join ', ')."
