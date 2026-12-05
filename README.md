# Backroons

Jogo de exploração em primeira pessoa feito em HTML, Three.js e JavaScript, com legendas/vozes em português brasileiro, áudio ambiente e mecânica de esconderijo.

## Executar

Abra `index.html` em um navegador moderno ou sirva a pasta por HTTP, por exemplo:

```bash
python3 -m http.server 8000
```

Acesse `http://localhost:8000`. O jogo carrega Three.js por CDN, então é necessária conexão com a internet. Mantenha `assets/audio/` ao lado do HTML e não mova nem renomeie os arquivos.

## Áudio

- `assets/audio/voice/`: 33 clipes de diálogo separados por identificador e tratados com efeito de rádio. `voice_index.json` lista os IDs e os trechos.
- `menu_tension.mp3`: música de tensão do menu.
- `backrooms_ambience.mp3`: chiado/zumbido ambiente em loop durante as fases.
- `phase_static.mp3`: transições e portais.
- `suit_dressing.mp3`: vestir o traje no início.
- `wardrobe_door.mp3`: abrir/fechar armário.
- `monster_closet_pass.mp3`: passos, passagem da criatura e vibração do armário.

As opções controlam volume, vozes, efeitos e música. Um primeiro clique/pressionamento libera o áudio se o navegador bloquear a reprodução automática.

## Controles

- **W/A/S/D**: andar; mouse: olhar.
- **C**: agachar; **F**: lanterna; **E**: entrar/sair de armário.
- **Controle**: analógico esquerdo para andar, direito para olhar; **B** para agachar, **Y** para lanterna e **X** para armário.
- **Esc**: pausa.

Há armários em salas apropriadas. Cada sala tem 40% de chance de um encontro ao ser visitada; esconda-se para ver a luz pelas frestas, ouvir a criatura passar e sentir o armário tremer. Durante o encontro, não tente sair até a ameaça passar.
