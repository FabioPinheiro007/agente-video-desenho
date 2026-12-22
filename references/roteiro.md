# projeto.json: referencia

## Tempos
Todo campo de tempo aceita:
- numero = segundos (`4.5`);
- palavra da fala = quando ela comeca (`"acorda"`), sem diferenca de acento ou maiuscula; palavra com 4+ letras tambem casa pelo comeco (`"organiz"` acha "organiza");
- palavra com folga = `"acorda+0.3"` ou `"tres-0.5"` (segundos);
- `"fim"` = fim do video.
As cenas procuram a palavra a partir de onde a cena anterior comecou, entao escreva as cenas na ordem da fala. Palavra repetida mais adiante: ela acha a proxima ocorrencia.
`fim` omitido = `ini` + `dur` (padrao 3 s); na `cta` vai ate o fim do video.

## Campos gerais
| campo | o que faz |
|---|---|
| `nome` | nome do arquivo final |
| `voz` | arquivo da narracao (padrao `voz.mp3`); com `elevenlabs`, e gerado se nao existir |
| `elevenlabs` | `voz_id` (obrigatorio), `modelo` (padrao `eleven_multilingual_v2`), `estabilidade` 0.45, `similaridade` 0.8, `estilo` 0.3, `velocidade` 1.0. A chave vem de `ELEVENLABS_API_KEY`. Pra gerar de novo, apague o arquivo da voz e o `palavras.json` |
| `roteiro` | texto da fala: e o que o ElevenLabs le |
| `idioma` | `pt`, `en`, `es`... |
| `cor` | cor de destaque, ex `#fa4c20` |
| `cenario` | cenario 3D em codigo: `estilo` (`3d` ou `pixel`) e `cores` (`cabelo`, `pele`, `blusa`, `manta`, `abajur`) |
| `fundos.quarto` / `fundos.mesa` | imagens proprias no lugar do cenario 3D (opcionais) |
| `foco.quarto` / `foco.mesa` | ajuste horizontal da camera em px (opcional) |
| `camera` | `[[tempo, "quarto"|"mesa"], ...]`: pra onde a camera vai e quando chega (sai ~0,6 s antes) |
| `noite` | `[[ini, fim], ...]`: quando os "Z" do sono aparecem |
| `zzz` | `[x, y]` posicao dos Z (padrao 690, 820) |
| `manha` | `[ini, fim]`: luz quente de manha |
| `escurece` | tempo em que o fundo escurece pra chamada final |
| `brilho` | `[[tempo, 0..1], ...]` brilho do fundo (padrao 0,9 no comeco e 0,5 depois) |
| `tela` | tela do computador: `titulo`, `cantos` (4 cantos na foto da mesa), `etapas` (ate 6: `letra`, `nome`, `ini`, `fim`), `status` (`[[tempo, "TEXTO"]]`), `trabalhando`, `pronto` (textos das etapas) |
| `legenda` | `false` desliga a legenda de cima |
| `sons` | pasta de efeitos do projeto (padrao `sons`); sem ela, usa a pasta `sons/` da skill |
| `musica` | `arquivo`, `db` (padrao -20), `comeca` (segundo da musica onde comecar) |
| `efeitos` | `[{"em": tempo, "arquivo": "sons/x.wav", "db": -12, "dur": 1}]` efeitos em momentos exatos |
| `duracao` | forca a duracao em segundos (padrao: a da voz) |

## Tipos de cena (`cenas`)
Todos tem `tipo`, `ini`, `fim` e aceitam `y` (altura na tela, 0 a 1920).
- `rotulo`: etiqueta na cor de destaque embaixo. `texto`.
- `agente`: cartao com bolinha e letra. `letra`, `titulo`, `sub`, `chip` (selo que aparece no fim, ex "✓ PRONTO"), `chipEm`.
- `lista`: cartao com itens que vao sendo marcados. `titulo`, `status`, `itens` (3 a 5), `marcas` (tempo de cada marcacao; padrao: espalhado).
- `relogio`: relogio girando ate a hora + hora grande. `hora` ("03:00").
- `aprovar`: previa do trabalho com botao que o cursor clica. `titulo`, `imagem` (opcional, na pasta do projeto), `clique` (tempo), `botao`, `feito`, `cursor` (nome no cursor, padrao "Você"), `estadoAntes`, `estadoDepois`.
- `chat`: conversa: pergunta, resposta digitando, retorno com barra. `titulo`, `selo`, `pergunta`, `resposta`, `retorno`.
- `grade`: azulejos numerados que acendem. `itens` (ate 9), `titulo` (aceita `*destaque*`), `acende`.
- `texto`: frase grande no meio. `texto` (aceita `*destaque*`), `tamanho`.
- `imagem`: cartao com uma imagem sua. `arquivo`, `legenda`, `largura`.
- `contador`: numero contando. `de`, `ate`, `antes`, `depois` (ex "R$ " e "k"), `rotulo`, `dur` (s).
- `cta`: chamada final com seta. `texto`, `seta` (false tira a seta).
- `lua`, `sol`: icone no canto. `x`, `y`.

## Exemplo
`exemplo/projeto.json` usa quase todos os tipos.
