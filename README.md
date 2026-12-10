# Backroons

Jogo de exploração em primeira pessoa feito em HTML, Three.js e JavaScript, com legendas e vozes em português brasileiro, áudio ambiente e mecânica de esconderijo.

## Executar

Abra `index.html` em um navegador moderno ou sirva a pasta por HTTP, por exemplo:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. O jogo carrega Three.js e PeerJS por CDN, então é necessária conexão com a internet. Mantenha `assets/audio/`, `assets/video/` e `assets/textures/` ao lado do HTML.

## Modo online público

No menu, escolha **Online público**, informe um nome e clique em **Criar/entrar na sala pública**. A sala não tem código visível. O primeiro navegador que ocupar o ID público exclusivo do Backroons vira o HOST e fica no lobby aguardando outros jogadores. Os demais entram automaticamente na mesma sala pública.

A sinalização usa PeerJS e a comunicação do jogo usa conexões WebRTC diretas entre os navegadores. Não é necessário instalar, iniciar ou manter `server.mjs`, Node.js ou um servidor WebSocket. A página precisa ser aberta por HTTPS ou por `localhost` para que o microfone e as conexões WebRTC funcionem de forma confiável.

Somente o HOST pode iniciar a partida. Depois do início, novas entradas são recusadas. O host distribui as poses e snapshots dos jogadores, e a saída do host encerra a sala para todos. O chat de texto usa a conexão direta com o host. **Permitir microfone para chat de voz** solicita `getUserMedia` e estabelece chamadas de voz WebRTC entre os participantes; fones de ouvido evitam retorno.

Se o PeerJS não carregar, verifique a conexão com a internet, o bloqueador de conteúdo e se a página está sendo servida por HTTP/HTTPS em vez de aberta como arquivo local.

## Mídia e controles

- **Pular tela inicial** encerra a vinheta e o vídeo de introdução.
- Um clique na área do jogo solicita tela cheia; durante a partida, o clique também solicita captura do mouse quando permitido pelo navegador.
- `W/A/S/D`: andar; mouse: olhar; `C`: agachar; `F`: lanterna; `E`: entrar ou sair de armário.
- Controle: analógico esquerdo para andar, direito para olhar; `B` agacha, `Y` liga a lanterna e `X` usa o armário.
- No celular, use o analógico virtual esquerdo para andar, arraste o lado direito para olhar e use os botões **Lanterna**, **Agachar** e **Armário**.
- `Esc`: pausa.

Os arquivos de áudio, vídeos e texturas ficam nas pastas `assets/`. As opções controlam volume, vozes, efeitos e música.
