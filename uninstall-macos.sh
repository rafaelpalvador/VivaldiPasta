#!/usr/bin/env bash
set -euo pipefail

APP_PATH="${1:-/Applications/Vivaldi.app}"
RES_DIR="$APP_PATH/Contents/Frameworks/Vivaldi Framework.framework/Versions/Current/Resources/vivaldi"

if [[ ! -f "$RES_DIR/window.html" ]]; then
  echo "ERRO: window.html não encontrado em: $RES_DIR"
  exit 1
fi

echo "Desinstalando VivaldiPasta de: $RES_DIR"

SUDO=""
if [[ ! -w "$RES_DIR" ]]; then
  SUDO="sudo"
fi

if [[ -f "$RES_DIR/window.html.bak" ]]; then
  $SUDO mv -f "$RES_DIR/window.html.bak" "$RES_DIR/window.html"
  echo "  window.html restaurado a partir do backup."
else
  $SUDO sed -i '' '/vivaldi-pasta\.css/d' "$RES_DIR/window.html"
  $SUDO sed -i '' '/vivaldi-pasta\.js/d' "$RES_DIR/window.html"
  echo "  Tags removidas do window.html."
fi

$SUDO rm -f "$RES_DIR/vivaldi-pasta.js" "$RES_DIR/vivaldi-pasta.css"
echo "Concluído! Reinicie o Vivaldi."
