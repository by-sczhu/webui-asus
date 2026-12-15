$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
  $env:TX_STAGE = Join-Path $env:TEMP ("tx-accept-"+[guid]::NewGuid())
  New-Item -ItemType Directory $env:TX_STAGE | Out-Null
  New-Item -ItemType File "$env:TX_STAGE/.tx-acceptance" | Out-Null
  foreach ($line in Get-Content dist/SHA256SUMS) {
    $expected,$name = $line -split '\s+'
    if ((Get-FileHash "dist/$name").Hash -ne $expected) {throw "Hash mismatch $name"}
    Write-Output "PASS SHA256 $name"
  }
  Expand-Archive dist/tx-rog-theme-extension.zip "$env:TX_STAGE/extension"
  Copy-Item dist/txtheme-mtk.tar.gz,tests/acceptance-lifecycle.sh $env:TX_STAGE
  Push-Location $env:TX_STAGE
  try {
    tar -xzf txtheme-mtk.tar.gz
    if ($LASTEXITCODE) {throw 'tar failed'}
    bash acceptance-lifecycle.sh
    $shellResult=$LASTEXITCODE
  } finally {Pop-Location}
  node tests/acceptance.mjs
  if ($LASTEXITCODE -or $shellResult) {exit 1}
} finally {Pop-Location}
