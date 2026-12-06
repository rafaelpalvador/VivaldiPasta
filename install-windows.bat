@echo off
chcp 65001 >nul
setlocal EnableDelayedExpansion

echo ========================================================
echo   VivaldiPasta - Instalador para Windows
echo ========================================================
echo.

set "SCRIPT_DIR=%~dp0"
set "CUSTOM_PATH=%~1"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$scriptDir = '%SCRIPT_DIR%'.TrimEnd('\');" ^
  "$customPath = '%CUSTOM_PATH%';" ^
  "$jsSrc = Join-Path $scriptDir 'vivaldi-pasta.js';" ^
  "$cssSrc = Join-Path $scriptDir 'vivaldi-pasta.css';" ^
  "if (-not (Test-Path $jsSrc) -or -not (Test-Path $cssSrc)) { Write-Error 'Arquivos vivaldi-pasta.js ou vivaldi-pasta.css nao encontrados na mesma pasta do instalador.'; exit 1 }" ^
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
  "if ($targets.Count -eq 0) {" ^
  "  Write-Host 'ERRO: Instalacao do Vivaldi nao encontrada automaticamente.' -ForegroundColor Red;" ^
  "  Write-Host 'Execute passando o caminho: install-windows.bat \"C:\Caminho\Vivaldi\Application\"' -ForegroundColor Yellow;" ^
  "  exit 1;" ^
  "}" ^
  "foreach ($resDir in $targets) {" ^
  "  Write-Host ('Instalando em: ' + $resDir) -ForegroundColor Cyan;" ^
  "  Copy-Item -Path $jsSrc -Destination (Join-Path $resDir 'vivaldi-pasta.js') -Force;" ^
  "  Copy-Item -Path $cssSrc -Destination (Join-Path $resDir 'vivaldi-pasta.css') -Force;" ^
  "  $winHtml = Join-Path $resDir 'window.html';" ^
  "  $bakHtml = Join-Path $resDir 'window.html.bak';" ^
  "  if (-not (Test-Path $bakHtml)) { Copy-Item -Path $winHtml -Destination $bakHtml -Force; Write-Host '  Backup criado: window.html.bak' -ForegroundColor DarkGray }" ^
  "  $html = Get-Content -Path $winHtml -Raw -Encoding UTF8;" ^
  "  $changed = $false;" ^
  "  if ($html -notmatch 'vivaldi-pasta\.css') {" ^
  "    $html = $html -replace '</head>', \"  <link rel=`\"stylesheet`\" href=`\"vivaldi-pasta.css`\" />`r`n  </head>\";" ^
  "    $changed = $true;" ^
  "  }" ^
  "  if ($html -notmatch 'vivaldi-pasta\.js') {" ^
  "    $html = $html -replace '</body>', \"  <script src=`\"vivaldi-pasta.js`\"></script>`r`n  </body>\";" ^
  "    $changed = $true;" ^
  "  }" ^
  "  if ($changed) {" ^
  "    [System.IO.File]::WriteAllText($winHtml, $html, (New-Object System.Text.UTF8Encoding($false)));" ^
  "    Write-Host '  window.html atualizado com sucesso!' -ForegroundColor Green;" ^
  "  } else {" ^
  "    Write-Host '  window.html ja continha o VivaldiPasta (arquivos atualizados).' -ForegroundColor Green;" ^
  "  }" ^
  "}" ^
  "Write-Host '';" ^
  "Write-Host 'Concluido! Feche totalmente o Vivaldi e abra novamente.' -ForegroundColor Green;" ^
  "Write-Host 'Lembre-se de ativar as abas laterais em: Configuracoes -> Abas -> Posicao da Barra de Abas -> Esquerda (ou Direita).' -ForegroundColor Yellow;"

echo.
pause
