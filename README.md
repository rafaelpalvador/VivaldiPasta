# VivaldiPasta — Pastas e "Space" estilo Zen Browser no Vivaldi

Mod de **CSS + JavaScript** para o navegador **Vivaldi** que adiciona uma seção chamada **"Space"** na barra de **abas laterais** (Esquerda ou Direita), posicionada exatamente **abaixo dos apps fixados (abas fixadas)** e **acima das abas normais** — igual ao **Zen Browser**.

---

## O que este mod faz?

- **Seção "Space" minimizável e maximizável:** clique no título **SPACE** para recolher ou expandir com suavidade, liberando espaço para suas abas normais quando quiser.
- **Pastas e subpastas estilo Zen Browser:** crie quantas pastas (e subpastas dentro delas) precisar, renomeie direto na barra e escolha cores diferentes para cada pasta.
- **Guarde PDFs abertos, sites e arquivos locais:**
  - Clique no botão **`+`** em qualquer pasta para salvar a **aba ativa atual** (seja um site, um PDF online ou um PDF local `file:///...pdf` aberto no Vivaldi).
  - Clique com o botão direito na pasta → **Escolher entre abas abertas...** para adicionar vários PDFs e sites de uma só vez.
  - Arraste links da barra de endereço, de páginas ou arquivos locais para dentro de qualquer pasta.
- **Comportamento inteligente igual ao Zen:**
  - Se o site ou PDF já estiver aberto em uma aba, clicar no item na pasta **vai direto para essa aba aberta** (sem duplicar).
  - Se não estiver aberto, **abre automaticamente** em uma nova aba.
  - Itens abertos exibem um ponto verde indicador e o botão **`−`** ao passar o mouse para **fechar a aba e liberar RAM mantendo o item salvo na pasta**.
- **Ativo apenas no modo de abas laterais:** se você mudar as abas para o topo ou base, o Space se oculta automaticamente sem interferir na interface.
- **Visual nativo:** usa automaticamente as cores do seu tema atual do Vivaldi (claro, escuro ou personalizado).
- **Backup em JSON:** exporte e importe suas pastas quando quiser pelo menu `⋯` do Space.

---

## Por que precisa de CSS + JavaScript?

Apenas **CSS** consegue alterar a aparência do Vivaldi, mas **não** consegue criar pastas interativas, salvar itens (PDFs/sites), detectar abas abertas nem persistir seus dados. Por isso o **VivaldiPasta** combina:

- `vivaldi-pasta.css` — aparência, posicionamento abaixo dos apps fixados e animações;
- `vivaldi-pasta.js` — criação de pastas, minimização/maximização do Space, integração com `chrome.tabs`, arrastar e soltar e salvamento local.

---

## Passo a passo de instalação

### Pré-requisito no Vivaldi: ativar as abas laterais

1. Abra o **Vivaldi** e vá em **Configurações** (`Ctrl + F12` ou `Cmd + ,`).
2. Clique em **Abas** → **Posição da Barra de Abas**.
3. Escolha **Esquerda** (ou **Direita**).

---

### Opção 1 — Instalação Automática (Recomendada)

> **Importante:** feche completamente o Vivaldi antes de executar o instalador.

#### Windows
1. Baixe este repositório (botão **Code** → **Download ZIP**) e extraia a pasta em qualquer lugar (ex.: `Documentos\VivaldiPasta`).
2. Dê **duplo clique** em `install-windows.bat`.
   - O instalador detecta automaticamente o Vivaldi, cria um backup `window.html.bak`, copia `vivaldi-pasta.js` e `vivaldi-pasta.css` e aplica o mod.
   - *(Se o Vivaldi estiver instalado em um caminho personalizado, execute no Prompt de Comando: `install-windows.bat "D:\Caminho\Vivaldi\Application"`)*
3. Abra o Vivaldi novamente. A seção **SPACE** aparecerá logo abaixo dos seus apps fixados!

Para desinstalar no Windows: dê duplo clique em `uninstall-windows.bat`.

#### Linux
```bash
bash install-linux.sh
```
*(O script pede `sudo` automaticamente se o Vivaldi estiver em `/opt/vivaldi`.)*  
Para desinstalar: `bash uninstall-linux.sh`

#### macOS
```bash
bash install-macos.sh
```
Para desinstalar: `bash uninstall-macos.sh`

---

### Opção 2 — Instalação Manual (Passo a passo)

Se preferir instalar manualmente:

#### Passo 1: Encontre a pasta `resources/vivaldi` do seu Vivaldi

- **Windows (instalação padrão do usuário):**
  ```text
  %LOCALAPPDATA%\Vivaldi\Application\<VERSÃO>\resources\vivaldi\
  ```
  *(Dica: aperte `Win + R`, cole `%LOCALAPPDATA%\Vivaldi\Application` e dê Enter; abra a pasta com o maior número de versão → `resources` → `vivaldi`.)*
- **Windows (instalação para todos os usuários):**
  ```text
  C:\Program Files\Vivaldi\Application\<VERSÃO>\resources\vivaldi\
  ```
- **Linux:**
  ```text
  /opt/vivaldi/resources/vivaldi/
  ```
- **macOS:**
  ```text
  /Applications/Vivaldi.app/Contents/Frameworks/Vivaldi Framework.framework/Versions/Current/Resources/vivaldi/
  ```

#### Passo 2: Copie os arquivos do mod

1. Feche completamente o Vivaldi.
2. Faça uma cópia de segurança do arquivo `window.html` (renomeie a cópia para `window.html.bak`).
3. Copie **`vivaldi-pasta.js`** e **`vivaldi-pasta.css`** para dentro da pasta `resources/vivaldi/` (junto com o `window.html`).

#### Passo 3: Edite o arquivo `window.html`

1. Abra o `window.html` em um editor de texto (Bloco de Notas, VS Code, Notepad++, etc.).
2. Antes da tag de fechamento `</head>`, adicione:
   ```html
   <link rel="stylesheet" href="vivaldi-pasta.css" />
   ```
3. Antes da tag de fechamento `</body>`, adicione:
   ```html
   <script src="vivaldi-pasta.js"></script>
   ```
4. Salve o arquivo e abra o Vivaldi!

> **Opcional (CSS via Configurações do Vivaldi):** se você já usa a pasta de CSS personalizado do Vivaldi (`vivaldi://experiments` → *Allow CSS modifications* → **Configurações → Aparência → Modificações Personalizadas da IU**), pode colocar `vivaldi-pasta.css` lá em vez de adicionar a tag `<link>` no `window.html`. O `vivaldi-pasta.js` ainda precisa ser carregado via `window.html`.

---

## Nota sobre atualizações do Vivaldi

Sempre que o Vivaldi é atualizado para uma nova versão, ele recria a pasta da nova versão com um `window.html` limpo. Basta rodar o instalador (`install-windows.bat` / `install-linux.sh` / `install-macos.sh`) novamente — **todas as suas pastas e links/PDFs salvos continuam intactos**, pois ficam guardados no perfil do navegador!

---

## Como usar no dia a dia

| Ação | Como fazer |
|---|---|
| **Minimizar / Maximizar o Space** | Clique no cabeçalho **SPACE** |
| **Criar uma pasta** | Clique no ícone de nova pasta no cabeçalho **SPACE** |
| **Salvar o PDF ou site aberto agora** | Passe o mouse na pasta e clique no **`+`** |
| **Adicionar vários PDFs/abas de uma vez** | Botão direito na pasta → **Escolher entre abas abertas...** |
| **Criar subpasta** | Botão direito na pasta → **Nova subpasta** |
| **Renomear pasta** | Duplo clique no nome da pasta (ou botão direito → **Renomear**) |
| **Mudar cor da pasta** | Botão direito na pasta → escolha uma cor na paleta |
| **Fechar aba aberta mantendo na pasta** | Passe o mouse no item aberto (ponto verde) e clique em **`−`** |
| **Remover item da pasta** | Passe o mouse no item e clique em **`×`** |
| **Mover item ou pasta** | Arraste e solte diretamente sobre outra pasta |
| **Fazer backup / restaurar** | Clique em `⋯` no cabeçalho **SPACE** → **Exportar / Importar backup (JSON)** |

---

## Testar no navegador sem instalar

Você pode abrir o arquivo `preview.html` em qualquer navegador para experimentar a interface e interações simulando a barra lateral do Vivaldi.
