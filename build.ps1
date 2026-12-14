$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$source = Join-Path $root "txtheme"
$dist = Join-Path $root "dist"
$staging = Join-Path $root ".build-tmp"
$package = Join-Path $dist "txtheme-mtk.tar.gz"

if (-not (Test-Path $source)) {
    throw "Missing txtheme source directory"
}

New-Item -ItemType Directory -Force $dist | Out-Null
if (Test-Path $staging) { Remove-Item -LiteralPath $staging -Recurse -Force }
New-Item -ItemType Directory -Force $staging | Out-Null
Copy-Item -LiteralPath $source -Destination (Join-Path $staging "txtheme") -Recurse

Push-Location $root
try {
    if (Test-Path $package) { Remove-Item -LiteralPath $package -Force }
    tar -czf "dist/txtheme-mtk.tar.gz" "-C" ".build-tmp" "txtheme"
} finally {
    Pop-Location
}

Remove-Item -LiteralPath $staging -Recurse -Force
Write-Output $package
