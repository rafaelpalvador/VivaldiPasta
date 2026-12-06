# VivaldiPasta v2 — Barra Lateral e Pastas de Abas estilo Zen Browser no Vivaldi

Mod de **CSS + JavaScript** para o navegador **Vivaldi** que recria a experiência real de **abas laterais, Essentials e pastas de abas do Zen Browser** quando o Vivaldi está com as abas na **Esquerda** ou **Direita**.

---

## O que este mod faz?

- **Essentials (Apps Fixados) no topo:** suas abas fixadas aparecem em uma grade compacta de ícones arredondados no topo da barra lateral. Arraste qualquer aba para cima para fixar, ou arraste para baixo/para uma pasta para desafixar.
- **Seção `💫 Space` minimizável e maximizável:** posicionada exatamente **abaixo dos apps fixados** e **acima das abas normais**. Clique no cabeçalho para minimizar/maximizar, renomeie e troque o ícone emoji pelo menu `⋯`.
- **Pastas e Subpastas de ABAS REAIS (igual ao Zen Browser):**
  - **Arraste e solte abas abertas** (sites, PDFs online ou PDFs locais `file:///...pdf`) diretamente das abas normais para dentro de qualquer pasta — a aba sai das abas normais e passa a viver dentro da pasta sem recarregar.
  - **Arraste para fora, entre pastas ou para reorganizar:** arraste qualquer aba de volta para a área inferior (abas normais), mova entre pastas/subpastas ou reordene arrastando para cima/baixo.
  - **Recolhimento inteligente igual ao Zen (`ZenFolders`):** ao fechar uma pasta que contém a **aba ativa** ou uma aba **reproduzindo áudio**, ela continua visível logo abaixo da pasta e se recolhe automaticamente assim que você muda para outra aba.
  - **Descarregar mantendo na pasta (`−` vs `×`):**
    - Em uma aba **aberta**, passe o mouse e clique em **`−`** (ou clique com o botão do meio) para **descarregar a aba e liberar RAM mantendo-a salva na pasta** (ela fica esmaecida).
    - Clique novamente na aba esmaecida para **reabrir e ativar** automaticamente.
    - Quando já estiver descarregada, o botão vira **`×`** para remover da pasta.
  - **Restaurar URL original (Reset):** se você navegou para outra página dentro de uma aba salva na pasta, o menu de contexto permite **Voltar para URL original** ou definir a nova página como padrão.
  - **Descarregar ou abrir pasta inteira:** pelo botão direito na pasta, descarregue todas as abas abertas de uma vez para economizar RAM ou abra todas.
- **Divisor com botão `Clear`:** fecha todas as abas normais inativas com 1 clique (sem tocar nos Essentials nem nas pastas).
- **Abas normais ao vivo + `+ Nova aba`:** suporte a áudio/silenciar, selo automático de **PDF**, hibernação, duplicar, Áreas de Trabalho (Workspaces) do Vivaldi e arrastar para reordenar.
- **Ativo apenas em abas laterais:** se você mudar as abas do Vivaldi para o **Topo** ou **Base**, a barra nativa volta automaticamente sem interferências.
- **Cores automáticas do tema:** acompanha automaticamente o tema **Claro**, **Escuro** ou personalizado do seu Vivaldi.
- **Backup em JSON:** exporte e importe suas pastas quando quiser pelo menu `⋯` do Space.

---

## Passo a passo de instalação

### Pré-requisito no Vivaldi: ativar as abas laterais

1. Abra o **Vivaldi** e vá em **Configurações** (`Ctrl + F12` ou `Cmd + ,`).
2. Clique em **Abas** → **Posição da Barra de Abas**.
3. Escolha **Esquerda** (ou **Direita**).

---

### Opção 1 — Instalação Automática (Recomendada)

> **Importante:** feche completamente o Vivaldi antes de executar o instalador.

#### Linux
```bash
git clone https://github.com/rafaelpalvador/VivaldiPasta.git ~/VivaldiPasta
cd ~/VivaldiPasta && bash install-linux.sh
```
Para **atualizar** depois:
```bash
cd ~/VivaldiPasta && git pull && bash install-linux.sh
```
*(O script pede `sudo` automaticamente se o Vivaldi estiver em `/opt/vivaldi`.)*  
Para desinstalar: `cd ~/VivaldiPasta && bash uninstall-linux.sh`

#### Windows
1. Baixe este repositório (botão **Code** → **Download ZIP**) e extraia a pasta em qualquer lugar (ex.: `Documentos\VivaldiPasta`).
2. Dê **duplo clique** em `install-windows.bat`.
   - O instalador detecta automaticamente o Vivaldi, cria um backup `window.html.bak`, copia `vivaldi-pasta.js` e `vivaldi-pasta.css` e aplica o mod.
   - *(Se o Vivaldi estiver instalado em um caminho personalizado, execute no Prompt de Comando: `install-windows.bat "D:\Caminho\Vivaldi\Application"`)*
3. Abra o Vivaldi novamente!

Para desinstalar no Windows: dê duplo clique em `uninstall-windows.bat`.

#### macOS
```bash
git clone https://github.com/rafaelpalvador/VivaldiPasta.git ~/VivaldiPasta
cd ~/VivaldiPasta && bash install-macos.sh
```
Para desinstalar: `cd ~/VivaldiPasta && bash uninstall-macos.sh`

---

### Opção 2 — Instalação Manual

1. Feche completamente o Vivaldi.
2. Encontre a pasta `resources/vivaldi/` da sua instalação:
   - **Linux:** `/opt/vivaldi/resources/vivaldi/`
   - **Windows:** `%LOCALAPPDATA%\Vivaldi\Application\<VERSÃO>\resources\vivaldi\`
   - **macOS:** `/Applications/Vivaldi.app/Contents/Frameworks/Vivaldi Framework.framework/Versions/Current/Resources/vivaldi/`
3. Faça backup do `window.html` (`window.html.bak`) e copie **`vivaldi-pasta.js`** e **`vivaldi-pasta.css`** para dentro de `resources/vivaldi/`.
4. Edite o `window.html`:
   - Antes de `</head>`:
     ```html
     <link rel="stylesheet" href="vivaldi-pasta.css" />
     ```
   - Antes de `</body>`:
     ```html
     <script src="vivaldi-pasta.js"></script>
     ```
5. Salve e abra o Vivaldi!

---

## Nota sobre atualizações do Vivaldi

Sempre que o Vivaldi é atualizado para uma nova versão, ele recria o `window.html` limpo. Basta rodar o instalador novamente (`bash install-linux.sh` / `install-windows.bat` / `bash install-macos.sh`) — **todas as suas pastas e abas salvas continuam intactas** no perfil do navegador.

---

## Atalhos e uso no dia a dia

| Ação | Como fazer |
|---|---|
| **Minimizar / Maximizar o Space** | Clique no cabeçalho **`💫 Space`** |
| **Criar uma pasta** | Clique no ícone de nova pasta no cabeçalho **`💫 Space`** (ou botão direito em uma aba → *Nova pasta com esta aba*) |
| **Colocar aba ou PDF na pasta** | **Arraste a aba aberta** diretamente sobre a pasta (ou botão direito na aba → *Mover para pasta*) |
| **Tirar aba da pasta** | **Arraste a aba** para baixo, na área das abas normais |
| **Fixar nos Essentials** | **Arraste a aba** para o topo (grade de apps fixados) |
| **Criar subpasta** | Botão direito na pasta → **Nova subpasta** (ou arraste uma pasta sobre outra) |
| **Renomear pasta** | Duplo clique no nome da pasta (ou botão direito → **Renomear pasta**) |
| **Descarregar aba mantendo na pasta** | Passe o mouse na aba aberta dentro da pasta e clique em **`−`** (ou clique do meio) |
| **Reabrir aba descarregada** | Clique na aba esmaecida dentro da pasta |
| **Remover da pasta** | Clique em **`×`** na aba descarregada (ou botão direito → *Fechar e remover da pasta*) |
| **Fechar abas normais inativas** | Clique em **`Clear`** na linha divisória |
| **Backup / restaurar pastas** | Clique em `⋯` no cabeçalho **`💫 Space`** → **Exportar / Importar backup (JSON)** |

---

## Testar sem instalar

Abra o arquivo `preview.html` em qualquer navegador para experimentar o arrastar e soltar, pastas recolhidas, tema claro/escuro e troca de posição da barra de abas.
