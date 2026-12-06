#!/usr/bin/env bash
set -euo pipefail

CANDIDATES=()
if [[ $# -ge 1 ]]; then
  CANDIDATES+=("$1")
fi

for BIN in vivaldi vivaldi-stable vivaldi-snapshot; do
  if command -v "$BIN" >/dev/null 2>&1; then
    REAL_BIN="$(readlink -f "$(command -v "$BIN")" 2>/dev/null || true)"
    if [[ -n "$REAL_BIN" ]]; then
      BIN_DIR="$(dirname "$REAL_BIN")"
      CANDIDATES+=("$BIN_DIR/resources/vivaldi")
    fi
  fi
done

CANDIDATES+=(
  "/opt/vivaldi/resources/vivaldi"
  "/opt/vivaldi-snapshot/resources/vivaldi"
  "/usr/lib/vivaldi/resources/vivaldi"
  "/usr/lib64/vivaldi/resources/vivaldi"
  "/usr/share/vivaldi/resources/vivaldi"
  "$HOME/.local/share/flatpak/app/com.vivaldi.Vivaldi/current/active/files/extra/vivaldi/resources/vivaldi"
  "/var/lib/flatpak/app/com.vivaldi.Vivaldi/current/active/files/extra/vivaldi/resources/vivaldi"
)

UNIQUE_CANDIDATES=()
for DIR in "${CANDIDATES[@]}"; do
  DUP=0
  for U in "${UNIQUE_CANDIDATES[@]:-}"; do
    if [[ "$U" == "$DIR" ]]; then
      DUP=1
      break
    fi
  done
  if [[ "$DUP" -eq 0 ]]; then
    UNIQUE_CANDIDATES+=("$DIR")
  fi
done

FOUND=0
for DIR in "${UNIQUE_CANDIDATES[@]}"; do
  if [[ -f "$DIR/window.html" ]]; then
    FOUND=1
    echo "Desinstalando VivaldiPasta de: $DIR"

    SUDO=""
    if [[ ! -w "$DIR" ]]; then
      SUDO="sudo"
    fi

    if [[ -f "$DIR/window.html.bak" ]]; then
      $SUDO mv -f "$DIR/window.html.bak" "$DIR/window.html"
      echo "  window.html restaurado a partir do backup."
    else
      $SUDO sed -i '/vivaldi-pasta\.css/d' "$DIR/window.html"
      $SUDO sed -i '/vivaldi-pasta\.js/d' "$DIR/window.html"
      echo "  Tags removidas do window.html."
    fi

    $SUDO rm -f "$DIR/vivaldi-pasta.js" "$DIR/vivaldi-pasta.css"
    echo "  Arquivos removidos!"
  fi
done

if [[ "$FOUND" -eq 0 ]]; then
  echo "Nenhuma instalação do Vivaldi encontrada."
  exit 1
fi

echo "Concluído! Reinicie o Vivaldi."
