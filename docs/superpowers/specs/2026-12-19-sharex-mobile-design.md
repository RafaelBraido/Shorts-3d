# ShareX Mobile (Samsung/Android) - design curto

## Intenção
Levar a parte útil do ShareX (capturar -> editar -> enviar -> copiar link) para um celular Samsung. Pedido do usuário: "versão de celular do ShareX", para Samsung.

## Metas
- Instalável na tela inicial (PWA) no Chrome e no Samsung Internet.
- Receber imagens pelo menu "Compartilhar" da Galeria Samsung (Web Share Target).
- Editor: seta, retângulo, texto, borrar, recortar.
- Envio para um destino configurável; link copiado; histórico local.

## Não-metas
- Não é port do código C# do ShareX (só Windows).
- Sem captura da tela de outros apps nem gravação de tela nesta versão.

## Anti-metas
- Enviar arquivos sem o usuário escolher o destino; guardar chaves fora do aparelho.

## Restrições
- getDisplayMedia não funciona no Chrome Android; gravação de tela exige app nativo (Kotlin), fica para uma fase 2.
- Sem build de Android SDK garantido neste ambiente; PWA é verificável aqui.

## Abordagens
1. **PWA (escolhida)**: sem loja, testável aqui, cobre o fluxo print -> editar -> link. Limite: sem gravação.
2. App Android nativo (Kotlin): permite gravação (MediaProjection), mais trabalho e sem como validar aqui.
3. Flutter/React Native: sem ganho real para Samsung-only.

## Decisões
- Stack: HTML + JS puro (sem build), service worker, manifest com share_target. (Minha escolha.)
- Destino inicial: endpoint HTTP próprio (POST multipart, resposta com URL) e Imgur; Drive/S3 depois. (Minha escolha, usuário não definiu.)
- Dados e chaves só em localStorage/IndexedDB do aparelho.
- Pasta: `sharex-mobile/`.

## Para o construtor decidir
Layout visual, formato do histórico, nomes de arquivos.
