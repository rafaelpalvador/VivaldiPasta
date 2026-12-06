#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
JS_SRC="$SCRIPT_DIR/vivaldi-pasta.js"
CSS_SRC="$SCRIPT_DIR/vivaldi-pasta.css"

if [[ ! -f "$JS_SRC" || ! -f "$CSS_SRC" ]]; then
  echo "ERRO: vivaldi-pasta.js ou vivaldi-pasta.css não encontrados em $SCRIPT_DIR"
  exit 1
fi

CANDIDATES=()
if [[ $# -ge 1 ]]; then
  CANDIDATES+=("$1")
fi

# Auto-detecta a partir do binário do Vivaldi no PATH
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

# Remove duplicatas preservando a ordem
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
    echo "Instalando VivaldiPasta em: $DIR"

    SUDO=""
    if [[ ! -w "$DIR" ]]; then
      SUDO="sudo"
    fi

    $SUDO cp "$JS_SRC" "$DIR/vivaldi-pasta.js"
    $SUDO cp "$CSS_SRC" "$DIR/vivaldi-pasta.css"

    if [[ ! -f "$DIR/window.html.bak" ]]; then
      $SUDO cp "$DIR/window.html" "$DIR/window.html.bak"
      echo "  Backup criado: $DIR/window.html.bak"
    fi

    if ! grep -q "vivaldi-pasta.css" "$DIR/window.html"; then
      $SUDO sed -i 's|</head>|  <link rel="stylesheet" href="vivaldi-pasta.css" />\n  </head>|' "$DIR/window.html"
    fi

    if ! grep -q "vivaldi-pasta.js" "$DIR/window.html"; then
      $SUDO sed -i 's|</body>|  <script src="vivaldi-pasta.js"></script>\n  </body>|' "$DIR/window.html"
    fi

    echo "  Instalado com sucesso!"
  fi
done

if [[ "$FOUND" -eq 0 ]]; then
  echo "ERRO: Nenhuma instalação do Vivaldi encontrada."
  echo "Use: bash install-linux.sh /caminho/para/resources/vivaldi"
  exit 1
fi

echo ""
echo "Pronto! Feche totalmente o Vivaldi e abra novamente."
echo "Ative as abas laterais em: Configurações -> Abas -> Posição da Barra de Abas -> Esquerda (ou Direita)."
