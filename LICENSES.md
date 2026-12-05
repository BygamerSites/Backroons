# Licenças dos assets de áudio

## Efeitos e ambientes procedurais (`assets/audio/sfx/*.ogg`)

Todos os arquivos OGG nesta pasta foram sintetizados para este projeto por código original (formas de onda, ruído filtrado, tons e envelopes), sem incorporar samples, gravações ou melodias de terceiros. A pessoa responsável por este repositório dedica esses arquivos ao domínio público sob a **Creative Commons CC0 1.0 Universal**: https://creativecommons.org/publicdomain/zero/1.0/ . Se essa dedicação não for eficaz em alguma jurisdição, é concedida a licença mais ampla possível, livre de royalties, para qualquer finalidade.

Os sons são originais e pequenos; os três ambientes (`level_1_hum_loop.ogg`, `level_2_pool_loop.ogg`, `level_3_meadow_loop.ogg`) foram criados para repetir em loop. Não há dependências de bancos de efeitos nem de arquivos de áudio externos.

## Vozes (`assets/audio/vo/*.mp3`)

As 21 falas são sínteses de voz em português brasileiro geradas especificamente para as linhas `LINES` do jogo. São saídas sintéticas, não gravações nem imitações de pessoas identificáveis. O serviço de síntese utilizado não forneceu, junto aos arquivos, um certificado ou declaração específica de CC0; por isso, **não afirmamos que as vozes estejam licenciadas sob CC0**. Seu uso e redistribuição devem observar os termos aplicáveis ao serviço gerador. Não foram usados samples de terceiros nas vozes.

## Efeito no jogo

O áudio é opcional e respeita `GameCfg.vol` (0–10), `GameCfg.vo`, `GameCfg.sfx` e `GameCfg.mus` (0/1). Navegadores que bloqueiam reprodução automática iniciam o áudio após o primeiro gesto do usuário.


## Recursos adicionados nesta atualização

- `assets/video/intro.mp4` — vídeo fornecido pelo usuário; usado como vinheta de abertura.
- `assets/textures/paintings/mona-lisa.jpg` — reprodução de *Mona Lisa*, fonte: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg); obra em domínio público.
- `assets/textures/paintings/the-scream.jpg` — reprodução de *The Scream*, fonte: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:The_Scream.jpg); obra em domínio público.
- `assets/models/hazmat-character/undead-horde-and-infected-variants-walker-hazmat-crew-69a5fb45.glb` — modelo do pacote [Undead Horde and Infected Variants](https://3dassets.dev/packs/undead-horde-and-infected-variants), licença CC0-1.0 conforme recibo do catálogo incluído no diretório do modelo.
- Música de menu, efeitos e grito — sintetizados proceduralmente pelo código do jogo; sem arquivos de áudio de terceiros.
