# Backroons

Jogo de exploração em primeira pessoa feito em HTML, Three.js e JavaScript, com legendas/vozes em português brasileiro, áudio ambiente e mecânica de esconderijo.

## Executar offline

Abra `index.html` em um navegador moderno ou sirva a pasta por HTTP, por exemplo:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. O jogo carrega Three.js por CDN, então é necessária conexão com a internet. Mantenha `assets/audio/` ao lado do HTML e não mova nem renomeie os arquivos.

## Modo online público

O modo online precisa do servidor WebSocket, porque uma publicação de arquivos estáticos não inicia salas nem sinalização WebRTC:

```bash
npm install
npm start
```

Depois acesse `http://localhost:8787`. Abrir o arquivo diretamente ou usar apenas GitHub Pages não inicia o WebSocket, então o online não funcionará sem publicar também o processo Node. O endpoint `GET /health` informa se o serviço está ativo. Em uma hospedagem HTTPS, use o mesmo servidor atrás de um proxy que encaminhe `/ws` para WebSocket seguro (`wss`). Também é possível apontar o cliente para outro endpoint com `?server=wss://seu-host/ws`.

No menu, escolha **Online público**, informe um nome e clique em **Criar/entrar na sala pública**. Se não houver ninguém conectado, o servidor cria a sala pública naquele momento e a primeira pessoa recebe a marca **HOST**; ela fica no lobby aguardando os demais e apenas ela pode iniciar a partida. A sala é pública, tem limite de oito jogadores e fica em memória: reiniciar o processo encerra as salas. Se o host sair, o servidor avisa todos e encerra a sala para todos os jogadores. O host publica snapshots da partida; clientes enviam somente sua pose e aguardam o host para a transição de início.

O chat de texto fica disponível no lobby. **Ativar microfone** solicita `getUserMedia` e usa WebRTC entre os participantes, com a sinalização encaminhada pelo servidor. Permita o microfone e prefira fones de ouvido para evitar retorno. Se o navegador bloquear a permissão, o jogo continua disponível sem voz.

## Mídia

- O menu usa a prévia animada das câmeras/fases já incluída no HTML em tela cheia.
- `assets/video/green_light_intro.mp4` é reproduzido após a vinheta inicial. Não há botão para pular os vídeos.

## Áudio

- `assets/audio/voice/`: 33 clipes de diálogo separados por identificador e tratados com efeito de rádio. `voice_index.json` lista os IDs e os trechos.
- `menu_tension.mp3`: música de tensão do menu.
- `backrooms_ambience.mp3`: chiado/zumbido ambiente em loop durante as fases.
- `phase_static.mp3`: transições e portais.
- `suit_dressing.mp3`: vestir o traje no início.
- `wardrobe_door.mp3`: abrir/fechar armário.
- `monster_closet_pass.mp3`: passos, passagem da criatura e vibração do armário.
- `exe-scream.mp3`: áudio enviado pelo jogador, disparado durante a ameaça da luz verde.

As opções controlam volume, vozes, efeitos e música. Um primeiro clique/pressionamento libera o áudio se o navegador bloquear a reprodução automática.

## Controles

- **W/A/S/D**: andar; mouse: olhar.
- **C**: agachar; **F**: lanterna; **E**: entrar/sair de armário.
- **Controle**: analógico esquerdo para andar, direito para olhar; **B** para agachar, **Y** para lanterna e **X** para armário.
- **Esc**: pausa.
- **Pular vídeos iniciais**: encerra a vinheta e o vídeo de introdução.
- Um clique na área do jogo solicita tela cheia; durante a partida, o clique também solicita captura do mouse quando permitido pelo navegador.

Há armários em salas apropriadas. Ao se esconder, é possível observar o cômodo pelas frestas. Mantendo a mecânica da versão remota, salas elegíveis com armário têm 45% de chance de agendar um encontro com a criatura depois que o aviso de esconderijo já foi exibido; esconda-se para ouvir a passagem e sentir o armário tremer.

A lanterna projeta um feixe estreito central. Uma ameaça separada de luz verde pode ser acionada por sala (20% de chance, no máximo uma vez por fase) e varre os cômodos do último ao primeiro. Durante a varredura, as luzes do ambiente se apagam, a lanterna é suspensa temporariamente e a tela treme e alterna entre cor e preto e branco; o evento não cria monstro visual.
