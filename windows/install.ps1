# Installs one of Artfred's Windows apps, the same file as the Download button on its page.
#
# Paste this into Command Prompt or PowerShell (or Win+R) and press Enter:
#
#   powershell -c "& ([scriptblock]::Create((irm https://artfred16.github.io/releases/windows/install.ps1))) pawnorama"
#
# Apps: pawnorama, satchel, chatabby.
#
# Why it exists: the installers aren't signed, so one downloaded in a web browser makes Windows
# say "Windows protected your PC" (SmartScreen). Files that PowerShell downloads aren't marked as
# coming from the internet, so the installer starts without that warning.
#
# What it does: reads the Windows download link from the app's page, downloads that installer
# to a temporary folder, checks it against the SHA-256 that GitHub records for the file, runs it
# and waits for it to finish, then deletes the download. The installer itself is the same one
# the page offers, with its usual screens.
#
# For testing: set NO_RUN=1 to stop before running the installer.
param([string]$App = '')

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # the progress bar makes downloads very slow in Windows PowerShell 5.1
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

$site = 'https://artfred16.github.io/releases'
$names = @{ pawnorama = 'Pawnorama'; satchel = 'Satchel'; chatabby = 'Chatabby' }
function Say([string]$text) { Write-Host $text -ForegroundColor Cyan }

$dir = $null
try {
  $App = $App.Trim().ToLower()
  if (-not $names.ContainsKey($App)) {
    throw "Which app? Run: powershell -c `"& ([scriptblock]::Create((irm $site/windows/install.ps1))) pawnorama`"   (or satchel, or chatabby)"
  }
  $name = $names[$App]
  if ($env:OS -ne 'Windows_NT') { throw "This installs the Windows version. For other devices see $site/$App/" }
  if (-not [Environment]::Is64BitOperatingSystem) { throw "$name needs 64-bit Windows." }

  Say "Finding the latest $name for Windows..."
  $page = (Invoke-WebRequest -UseBasicParsing -Uri "$site/$App/").Content
  $match = [regex]::Match($page, 'https://github\.com/artfred16/releases/releases/download/[^"''\s<>]+\.exe')
  if (-not $match.Success) { throw "Couldn't find the Windows download on $site/$App/" }
  $url = $match.Value
  $parts = $url.Split('/')
  $tag = $parts[7]
  $file = $parts[8]

  $dir = Join-Path $env:TEMP ('artfred-install-' + [guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Path $dir | Out-Null
  $out = Join-Path $dir $file
  Say "Downloading $file..."
  Invoke-WebRequest -UseBasicParsing -Uri $url -OutFile $out

  # GitHub's API lists each file's SHA-256. If it can't be reached (it allows 60 requests an hour
  # from one address), the download is still from GitHub over HTTPS, so go on and say so.
  $got = (Get-FileHash -Algorithm SHA256 -Path $out).Hash.ToLower()
  $want = $null
  try {
    $release = Invoke-RestMethod -UseBasicParsing -Uri "https://api.github.com/repos/artfred16/releases/releases/tags/$tag" -Headers @{ 'User-Agent' = 'artfred-install' }
    $asset = $release.assets | Where-Object { $_.name -eq $file } | Select-Object -First 1
    if ($asset -and $asset.digest) { $want = ($asset.digest -replace '^sha256:', '').ToLower() }
  } catch { }
  if ($want) {
    if ($want -ne $got) { throw "The download doesn't match GitHub's checksum for $file. Nothing was installed. Try again later." }
    Write-Host "Checksum matches GitHub's: $got"
  } else {
    Write-Host "Couldn't get GitHub's checksum just now, so it wasn't compared. SHA-256: $got"
  }

  if ($env:NO_RUN) { Say "NO_RUN is set, so the installer wasn't started: $out"; return }
  Say "Starting the $name installer. Follow its steps; this window waits until it's done."
  # WaitForExit waits for the installer only. Start-Process -Wait would also wait for the app
  # that some installers open at the end.
  $process = Start-Process -FilePath $out -PassThru
  $process.WaitForExit()
  if ($process.ExitCode -ne 0) { throw "The installer stopped before finishing (code $($process.ExitCode)). Nothing else was changed." }
  Say "Done: $name is installed. Find it in the Start menu."
} catch {
  Write-Host $_.Exception.Message -ForegroundColor Red
} finally {
  if ($dir -and -not $env:NO_RUN -and (Test-Path $dir)) { Remove-Item -Recurse -Force -Path $dir -ErrorAction SilentlyContinue }
}
