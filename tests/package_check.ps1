$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root "txtheme"

$required = @(
    ".valid",
    "version",
    "install.sh",
    "uninstall.sh",
    "res/txtheme.css",
    "scripts/txtheme_config.sh",
    "scripts/txtheme_status.sh",
    "webs/Module_txtheme.asp"
)

foreach ($relative in $required) {
    $path = Join-Path $source $relative
    if (-not (Test-Path -LiteralPath $path)) {
        throw "Missing required package file: $relative"
    }
}

$css = Get-Content -Raw (Join-Path $source "res/txtheme.css")
if ($css -notmatch '#tx-theme-panel\[data-theme="rog"\]') {
    throw "ROG plugin selector is missing"
}
if ($css -notmatch 'tx-theme-choice\.active') {
    throw "Active choice style is missing"
}

$asp = Get-Content -Raw (Join-Path $source "webs/Module_txtheme.asp")
foreach ($stockPath in @("/index_style.css", "/form_style.css", "/res/softcenter.css", "/res/txtheme.css")) {
    if ($asp -notlike "*$stockPath*") {
        throw "Missing expected page resource: $stockPath"
    }
}
if ($asp -match '/koolshare|/rom|/www/.*\.(asp|css)|sed\s+-i') {
    throw "Plugin page contains a stock-firmware rewrite"
}

$lifecycle = (Get-Content -Raw (Join-Path $source "install.sh")) +
             (Get-Content -Raw (Join-Path $source "uninstall.sh"))
foreach ($stockName in @("index.asp", "index_style.css", "form_style.css", "NM_style.css", "general.js", "state.js")) {
    if ($lifecycle -match [regex]::Escape($stockName)) {
        throw "Lifecycle script targets stock firmware name: $stockName"
    }
}

Write-Output "package_check: PASS"
