#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JS_SRC="$SCRIPT_DIR/vivaldi-pasta.js"
CSS_SRC="$SCRIPT_DIR/vivaldi-pasta.css"

if [[ ! -f "$JS_SRC" || ! -f "$CSS_SRC" ]]; then
  echo "ERRO: vivaldi-pasta.js ou vivaldi-pasta.css não encontrados em $SCRIPT_DIR"
  exit 1
fi

APP_PATH="${1:-/Applications/Vivaldi.app}"
RES_DIR="$APP_PATH/Contents/Frameworks/Vivaldi Framework.framework/Versions/Current/Resources/vivaldi"

if [[ ! -f "$RES_DIR/window.html" ]]; then
  echo "ERRO: window.html não encontrado em: $RES_DIR"
  echo "Use: bash install-macos.sh \"/Applications/Vivaldi.app\""
  exit 1
fi

echo "Instalando VivaldiPasta em: $RES_DIR"

SUDO=""
if [[ ! -w "$RES_DIR" ]]; then
  SUDO="sudo"
fi

$SUDO cp "$JS_SRC" "$RES_DIR/vivaldi-pasta.js"
$SUDO cp "$CSS_SRC" "$RES_DIR/vivaldi-pasta.css"

if [[ ! -f "$RES_DIR/window.html.bak" ]]; then
  $SUDO cp "$RES_DIR/window.html" "$RES_DIR/window.html.bak"
  echo "  Backup criado: window.html.bak"
fi

if ! grep -q "vivaldi-pasta.css" "$RES_DIR/window.html"; then
  $SUDO sed -i '' 's|</head>|  <link rel="stylesheet" href="vivaldi-pasta.css" />\
  </head>|' "$RES_DIR/window.html"
fi

if ! grep -q "vivaldi-pasta.js" "$RES_DIR/window.html"; then
  $SUDO sed -i '' 's|</body>|  <script src="vivaldi-pasta.js"></script>\
  </body>|' "$RES_DIR/window.html"
fi

echo ""
echo "Instalado com sucesso! Reinicie o Vivaldi e ative as abas laterais em:"
echo "Configurações -> Abas -> Posição da Barra de Abas -> Esquerda (ou Direita)."
