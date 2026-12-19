# ShareX Mobile Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** PWA para Samsung/Android que recebe imagens pelo "Compartilhar", edita, envia a um destino e copia o link.

**Architecture:** Módulos ES puros e testáveis em `src/` (destinos, histórico, geometria do editor), mais uma camada fina de UI (`index.html`, `app.js`) e um service worker que recebe o share target e faz cache offline. Sem build.

**Tech Stack:** HTML/JS ES modules, Canvas 2D, Service Worker, Web Share Target, `node --test` para testes.

**Spec:** `docs/superpowers/specs/2026-12-19-sharex-mobile-design.md`

## Global Constraints

- Pasta do app: `sharex-mobile/`; sem dependências npm nem etapa de build.
- Interface em português do Brasil.
- Dados e chaves só em localStorage/IndexedDB do aparelho; nada enviado sem o usuário escolher o destino.
- Destinos iniciais: endpoint HTTP próprio (POST multipart, campo `file`, resposta JSON com `url`) e Imgur (`POST https://api.imgur.com/3/image`, header `Authorization: Client-ID <id>`, resposta `data.link`).
- Sem gravação de tela (fase 2, app nativo).

## Review Focus

- Arquivo que não é imagem recebido no share: mostrar erro, não quebrar.
- Imagem muito grande (>10 MB): redimensionar antes de enviar.
- Resposta do servidor sem `url` ou não-JSON: erro claro, nada vai ao histórico.
- Sem rede no envio: manter a imagem editada e permitir tentar de novo.
- Seleção de recorte/borrão arrastada de trás para frente ou fora da imagem: normalizada e limitada à imagem.

---

### Task 1: Destinos de envio

**Files:**
- Create: `sharex-mobile/src/destinations.js`, `sharex-mobile/tests/destinations.test.mjs`

**Interfaces:**
- Produces: `buildRequest(dest, blob) -> {url: string, init: RequestInit}`; `parseLink(dest, body) -> string` (lança `Error` em português se não achar link); `dest` = `{type:'custom', url, headers?}` ou `{type:'imgur', clientId}`.

- [ ] **Step 1: Testes** (`node:test`): `buildRequest` custom usa POST com `FormData` contendo `file`; imgur usa a URL e o header `Authorization: Client-ID abc`; `parseLink` custom devolve `body.url`; imgur devolve `body.data.link`; corpo sem link lança `Error` com "link".
- [ ] **Step 2:** Rodar `cd sharex-mobile && node --test tests/` -> falha (módulo ausente).
- [ ] **Step 3:** Implementar as duas funções exportadas.
- [ ] **Step 4:** Rodar de novo -> passa.
- [ ] **Step 5:** `git add sharex-mobile && git commit -m "destinos de envio"`

### Task 2: Histórico local

**Files:**
- Create: `sharex-mobile/src/history.js`, `sharex-mobile/tests/history.test.mjs`

**Interfaces:**
- Produces: `createHistory(storage) -> {add(entry), list(), remove(id)}`; `storage` tem `getItem/setItem` (localStorage serve); `entry` = `{url, dest, at}`, `add` gera `id` e devolve a entrada; `list()` mais recente primeiro, máximo 200 itens.

- [ ] **Step 1: Testes** com storage falso (objeto Map): add+list ordena do mais novo; remove apaga por id; passar de 200 descarta o mais antigo; JSON corrompido no storage vira lista vazia (sem lançar).
- [ ] **Step 2:** Rodar -> falha. **Step 3:** Implementar. **Step 4:** Rodar -> passa.
- [ ] **Step 5:** Commit "histórico local".

### Task 3: Geometria do editor

**Files:**
- Create: `sharex-mobile/src/geometry.js`, `sharex-mobile/tests/geometry.test.mjs`

**Interfaces:**
- Produces: `normalizeRect(a:{x,y}, b:{x,y}, bounds:{w,h}) -> {x,y,w,h}` (ordena os cantos e limita aos bounds; w/h podem ser 0); `fitSize({w,h}, maxBytesHint:number) -> {w,h}` reduz proporcionalmente quando `w*h*4 > maxBytesHint`, senão devolve igual.

- [ ] **Step 1: Testes:** arrasto invertido `(50,50)->(10,10)` dá `{x:10,y:10,w:40,h:40}`; ponto fora `(-5,300)` com bounds 100x200 é limitado; `fitSize({w:4000,h:3000}, 10_000_000)` mantém a proporção 4:3 e fica dentro do limite; imagem pequena volta igual.
- [ ] **Step 2-4:** Falha -> implementar -> passa. **Step 5:** Commit "geometria do editor".

### Task 4: PWA, share target e editor

**Files:**
- Create: `sharex-mobile/index.html`, `sharex-mobile/app.js`, `sharex-mobile/editor.js`, `sharex-mobile/sw.js`, `sharex-mobile/manifest.webmanifest`, `sharex-mobile/icon-192.png`, `sharex-mobile/icon-512.png`
- Modify: `README.md` (seção ShareX Mobile: como servir e instalar)

**Interfaces:**
- Consumes: `buildRequest`, `parseLink`, `createHistory`, `normalizeRect`, `fitSize`.
- Produces: manifest com `share_target` (`action:"/share-target"`, `method:"POST"`, `enctype:"multipart/form-data"`, param `files` com `name:"image"`, `accept:["image/*"]`); `sw.js` intercepta `POST /share-target`, guarda o arquivo no Cache `shared-v1` sob a chave `/shared-image` e redireciona 303 para `/?shared=1`; `app.js` lê e apaga essa chave ao abrir com `?shared=1`.

- [ ] **Step 1:** Manifest e service worker (cache offline dos arquivos do app + rota do share target).
- [ ] **Step 2:** `editor.js`: `createEditor(canvas, image)` com ferramentas `seta | retangulo | texto | borrar | recortar`, `undo()`, `toBlob() -> Promise<Blob>` (JPEG/PNG); borrão por pixelização do retângulo; usa `normalizeRect`.
- [ ] **Step 3:** `index.html`/`app.js`: telas Editor, Destinos (formulário dos dois tipos, salvo em localStorage) e Histórico; botão Enviar chama `buildRequest`, `fetch`, `parseLink`, copia o link (`navigator.clipboard`) e grava no histórico; erros de rede/resposta aparecem em um aviso e mantêm a imagem; arquivo não-imagem mostra "Esse arquivo não é uma imagem"; imagem grande passa por `fitSize` antes do envio.
- [ ] **Step 4: Verificar** servindo com `python3 -m http.server 8080 -d sharex-mobile` e rodando Playwright (Chromium pré-instalado) em viewport 412x915: abre a página, carrega uma imagem de teste, desenha um retângulo, envia para um servidor local falso que responde `{"url":"http://x/y"}` e confere o link no histórico; um segundo teste com resposta `{}` confere a mensagem de erro e que o histórico continua vazio. Salvar o script em `sharex-mobile/tests/e2e.mjs`.
- [ ] **Step 5:** Commit "PWA ShareX mobile".

### Task 5: Documentação de instalação no Samsung

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** Descrever: hospedar a pasta em HTTPS (necessário para instalar e para o share target), abrir no Chrome do Galaxy, "Adicionar à tela inicial", depois Galeria -> Compartilhar -> ShareX. Citar que gravação de tela fica para a fase 2.
- [ ] **Step 2:** Commit "docs de instalação".

## Autorrevisão

- Cobertura do spec: PWA (T4), share target (T4), editor com 5 ferramentas (T3/T4), destinos e link copiado (T1/T4), histórico (T2/T4), limites documentados (T5).
- Nomes conferidos entre tarefas (`buildRequest`, `parseLink`, `createHistory`, `normalizeRect`, `fitSize`).
- Review Focus: arquivo não-imagem, imagem grande, resposta inválida e rede caída cobertos em T4 (passo 3 e e2e); seleção invertida em T3; histórico corrompido em T2.
