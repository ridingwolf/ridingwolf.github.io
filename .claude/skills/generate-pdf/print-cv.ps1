<#
.SYNOPSIS
Prints the locally served resume page to an A4 PDF, using the page's own print styling.

.DESCRIPTION
Drives a headless Edge (or Chrome) through the DevTools protocol, because the plain
--print-to-pdf command line switch always produces US Letter pages.
The local site must already be running (bundle exec jekyll serve --port 4000).
Checks that the PDF has readable text and the title font (validate-pdf skill) and fails when it has not.
Prints the path of the written PDF as the last output line.
#>
param(
	[string] $Url = 'http://localhost:4000/',
	[string] $OutDir = (Join-Path $env:USERPROFILE 'Downloads'),
	[string] $FileName,
	[int] $DebugPort = 9333,
	[switch] $Force
)

$ErrorActionPreference = 'Stop'

$browser = @(
	"${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
	"$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
	"$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
	"${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1
if (-not $browser) { throw 'No Edge or Chrome installation found.' }

try { Invoke-WebRequest $Url -UseBasicParsing | Out-Null }
catch { throw "The page at $Url is not reachable. Start the local site first (bundle exec jekyll serve --port 4000)." }

if (-not $FileName) {
	$data = Invoke-RestMethod ($Url.TrimEnd('/') + '/Curriculum_vitae.json')
	$name = $data.'Personal summary'.Name
	if (-not $name) { throw "No 'Personal summary'.Name found in Curriculum_vitae.json; pass -FileName." }
	$FileName = "CV_${name}_$(Get-Date -Format 'yyyyMMdd').pdf"
}
$out = Join-Path $OutDir $FileName
if ((Test-Path $out) -and -not $Force) { throw "$out already exists. Pass -Force to overwrite it." }

$profileDir = Join-Path ([IO.Path]::GetTempPath()) "cv-pdf-profile-$PID"
Start-Process -FilePath $browser -ArgumentList @(
	'--headless=new', '--disable-gpu', '--no-first-run', "--remote-debugging-port=$DebugPort", '--remote-allow-origins=*',
	"--user-data-dir=`"$profileDir`"", 'about:blank'
)

try {
	$target = $null
	foreach ($attempt in 1..40) {
		Start-Sleep -Milliseconds 500
		# parentheses matter: Invoke-RestMethod emits the JSON array as one object
		try { $target = (Invoke-RestMethod "http://127.0.0.1:$DebugPort/json") | Where-Object { $_.type -eq 'page' -and $_.url -eq 'about:blank' } | Select-Object -First 1 } catch {}
		if ($target) { break }
	}
	if (-not $target) { throw 'The headless browser did not start.' }

	$socket = [System.Net.WebSockets.ClientWebSocket]::new()
	$socket.ConnectAsync([Uri] $target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
	$buffer = [byte[]]::new(1MB)
	$script:messageId = 0

	function Send-Cdp([string] $method, [hashtable] $params = @{}) {
		$script:messageId++
		$id = $script:messageId
		$json = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Depth 6 -Compress
		$bytes = [Text.Encoding]::UTF8.GetBytes($json)
		$socket.SendAsync([ArraySegment[byte]]::new($bytes), 'Text', $true, [Threading.CancellationToken]::None).Wait()
		while ($true) {
			$stream = [IO.MemoryStream]::new()
			do {
				$received = $socket.ReceiveAsync([ArraySegment[byte]]::new($buffer), [Threading.CancellationToken]::None).Result
				$stream.Write($buffer, 0, $received.Count)
			} until ($received.EndOfMessage)
			$message = [Text.Encoding]::UTF8.GetString($stream.ToArray()) | ConvertFrom-Json
			if ($message.id -eq $id) { return $message }
		}
	}

	Send-Cdp 'Page.navigate' @{ url = $Url } | Out-Null

	# the resume is rendered client side: wait until it replaced the loading screen and the fonts are in
	$rendered = $false
	foreach ($attempt in 1..60) {
		Start-Sleep -Milliseconds 500
		$check = Send-Cdp 'Runtime.evaluate' @{
			expression = "!!document.getElementById('resume') && document.fonts.status === 'loaded'"
			returnByValue = $true
		}
		if ($check.result.result.value) { $rendered = $true; break }
	}
	if (-not $rendered) { throw 'The resume did not finish rendering within 30 seconds.' }
	Start-Sleep -Milliseconds 1500

	$pdf = Send-Cdp 'Page.printToPDF' @{ paperWidth = 8.27; paperHeight = 11.69; printBackground = $true; displayHeaderFooter = $false }
	if (-not $pdf.result.data) { throw "Printing failed: $($pdf | ConvertTo-Json -Depth 5 -Compress)" }

	[IO.File]::WriteAllBytes($out, [Convert]::FromBase64String($pdf.result.data))
}
finally {
	# the started process relaunches itself, so find the browser processes by their profile folder
	$profileName = Split-Path $profileDir -Leaf
	Get-CimInstance Win32_Process |
		Where-Object { $_.CommandLine -like "*$profileName*" -and $_.ProcessId -ne $PID } |
		ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
	Start-Sleep -Milliseconds 1000
	Remove-Item $profileDir -Recurse -Force -ErrorAction SilentlyContinue
}

& (Join-Path $PSScriptRoot '..\validate-pdf\validate-cv-pdf.ps1') -Path $out -Url $Url
$out
