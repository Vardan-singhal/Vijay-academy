$ErrorActionPreference = 'Stop'

# Run manually from PowerShell. The automation environment blocked removal of
# the original project, so this script makes the exact remaining work reviewable.
$nextRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..')).TrimEnd('\')
$workspaceRoot = [System.IO.Path]::GetFullPath((Join-Path $nextRoot '..')).TrimEnd('\')
if ((Split-Path $nextRoot -Leaf) -ne 'vijay-academy-nextjs') {
  throw 'Run this script from the nested vijay-academy-nextjs project before cleanup.'
}
if ($nextRoot -ne (Join-Path $workspaceRoot 'vijay-academy-nextjs')) {
  throw 'Unexpected project paths.'
}
$oldManifest = Get-Content -LiteralPath (Join-Path $workspaceRoot 'package.json') -Raw | ConvertFrom-Json
$nextManifest = Get-Content -LiteralPath (Join-Path $nextRoot 'package.json') -Raw | ConvertFrom-Json
if ($oldManifest.name -ne 'react-vite-tailwind' -or $nextManifest.name -ne 'vijay-academy-nextjs') {
  throw 'Project identities do not match the original Vite and migrated Next.js applications.'
}
$baseline = Get-Content -LiteralPath (Join-Path $nextRoot 'tests\fixtures\original-markup.json') -Raw | ConvertFrom-Json
if (@($baseline.PSObject.Properties).Count -ne 10) { throw 'Regression baseline is incomplete.' }

$targets = @('src', 'node_modules', 'index.html', 'vite.config.ts', 'tsconfig.json', 'package.json', 'package-lock.json') |
  ForEach-Object { Join-Path $workspaceRoot $_ }
$targets += Join-Path $nextRoot '.next'
foreach ($target in $targets) {
  $absolute = [System.IO.Path]::GetFullPath($target)
  if (-not $absolute.StartsWith($workspaceRoot + '\') -or $absolute -eq $nextRoot) {
    throw "Unsafe removal target: $absolute"
  }
}
Write-Host 'Removing the original Vite source, dependencies and configuration; keeping the Next.js application.'
foreach ($target in $targets) {
  if (Test-Path -LiteralPath $target) { Remove-Item -LiteralPath $target -Recurse -Force }
}
foreach ($entry in Get-ChildItem -LiteralPath $nextRoot -Force) {
  $destination = Join-Path $workspaceRoot $entry.Name
  if (-not $entry.FullName.StartsWith($nextRoot + '\') -or -not $destination.StartsWith($workspaceRoot + '\')) {
    throw 'Unexpected move path.'
  }
  if (Test-Path -LiteralPath $destination) { throw "Destination already exists: $destination" }
  Move-Item -LiteralPath $entry.FullName -Destination $destination
}
if (@(Get-ChildItem -LiteralPath $nextRoot -Force).Count -ne 0) { throw 'Old migration directory is not empty.' }
Remove-Item -LiteralPath $nextRoot
Set-Location -LiteralPath $workspaceRoot
Write-Host 'Only the Next.js application remains in the workspace root.'
npm.cmd test
if ($LASTEXITCODE -ne 0) { throw 'Regression tests failed after cleanup.' }
npm.cmd run build
if ($LASTEXITCODE -ne 0) { throw 'Production build failed after cleanup.' }
