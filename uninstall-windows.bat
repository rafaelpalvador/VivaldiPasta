@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

echo ========================================================
echo   VivaldiPasta - Desinstalador para Windows
echo ========================================================
echo.

set "CUSTOM_PATH=%~1"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$customPath = '%CUSTOM_PATH%';" ^
  "$candidates = @();" ^
  "if ($customPath) { $candidates += $customPath }" ^
  "$candidates += @(" ^
  "  (Join-Path $env:LOCALAPPDATA 'Vivaldi\Application')," ^
  "  (Join-Path $env:ProgramFiles 'Vivaldi\Application')," ^
  "  (Join-Path ${env:ProgramFiles(x86)} 'Vivaldi\Application')," ^
  "  (Join-Path $env:LOCALAPPDATA 'Vivaldi Snapshot\Application')" ^
  ");" ^
  "$targets = @();" ^
  "foreach ($base in $candidates) {" ^
  "  if (-not $base -or -not (Test-Path $base)) { continue }" ^
  "  $direct = Join-Path $base 'window.html';" ^
  "  if (Test-Path $direct) { $targets += $base; continue }" ^
  "  $verDirs = Get-ChildItem -Path $base -Directory -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^\d+\.\d+' } | Sort-Object Name -Descending;" ^
  "  foreach ($vd in $verDirs) {" ^
  "    $resDir = Join-Path $vd.FullName 'resources\vivaldi';" ^
  "    if (Test-Path (Join-Path $resDir 'window.html')) { $targets += $resDir; break }" ^
  "  }" ^
  "}" ^
  "$targets = $targets | Select-Object -Unique;" ^
  "if ($targets.Count -eq 0) { Write-Host 'Instalacao do Vivaldi nao encontrada.' -ForegroundColor Red; exit 1 }" ^
  "foreach ($resDir in $targets) {" ^
  "  Write-Host ('Removendo de: ' + $resDir) -ForegroundColor Cyan;" ^
  "  $winHtml = Join-Path $resDir 'window.html';" ^
  "  $bakHtml = Join-Path $resDir 'window.html.bak';" ^
  "  if (Test-Path $bakHtml) {" ^
  "    Copy-Item -Path $bakHtml -Destination $winHtml -Force;" ^
  "    Remove-Item -Path $bakHtml -Force;" ^
  "    Write-Host '  window.html restaurado a partir do backup.' -ForegroundColor Green;" ^
  "  } else {" ^
  "    $html = Get-Content -Path $winHtml -Raw -Encoding UTF8;" ^
  "    $html = $html -replace '\s*<link[^>]*vivaldi-pasta\.css[^>]*>\r?\n?', \"`r`n\";" ^
  "    $html = $html -replace '\s*<script[^>]*vivaldi-pasta\.js[^>]*></script>\r?\n?', \"`r`n\";" ^
  "    [System.IO.File]::WriteAllText($winHtml, $html, (New-Object System.Text.UTF8Encoding($false)));" ^
  "    Write-Host '  Tags do VivaldiPasta removidas do window.html.' -ForegroundColor Green;" ^
  "  }" ^
  "  foreach ($f in @('vivaldi-pasta.js', 'vivaldi-pasta.css')) {" ^
  "    $p = Join-Path $resDir $f;" ^
  "    if (Test-Path $p) { Remove-Item -Path $p -Force }" ^
  "  }" ^
  "}" ^
  "Write-Host '';" ^
  "Write-Host 'Desinstalado com sucesso! Reinicie o Vivaldi.' -ForegroundColor Green;"

echo.
pause
