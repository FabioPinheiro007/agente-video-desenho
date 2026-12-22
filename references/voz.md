# Voz: ElevenLabs, MiniMax ou gravação própria

Vale pra todas: gere a voz só depois da copy aprovada, diga antes quantos créditos vai gastar (cerca de 1 por letra) e gere uma vez só. Não corte nem acelere pedaços da voz depois de pronta, porque a fala fica picotada. Pra mudar o ritmo, mude a velocidade ou a pontuação e gere de novo.

## 1. ElevenLabs (recomendado: voz melhor e legenda no tempo exato)
Quem gera é o script, com a chave da conta da pessoa. Ele devolve também o tempo de cada palavra, então não precisa de Whisper.
1. A pessoa cria a conta em elevenlabs.io e uma chave em Developers > API Keys, com permissão de Text to Speech.
2. Ela mesma guarda a chave no computador, na variável `ELEVENLABS_API_KEY` (passo a passo em `../INTEGRACAO.md`). **Quem guarda é ela, no próprio terminal. Você nunca pede a chave no chat, nunca escreve a chave em arquivo da skill ou do projeto e nunca mostra em comando ou resposta.**
3. Escolham a voz na Voice Library (ou uma voz clonada dela) e ponha o Voice ID em `elevenlabs.voz_id`. O Voice ID é o código da voz: no site, abra o menu de três pontinhos da voz e copie o ID. O modelo padrão, `eleven_multilingual_v2`, é bom em português.
4. O `fazer.py` gera a voz sozinho quando ela ainda não existe. Pra gerar de novo, apague `voz.mp3` e `palavras.json`.
O plano grátis do ElevenLabs também não vale pra uso comercial: pra anúncio, a pessoa precisa de um plano pago. Confiram a regra atual no site.

## 2. MiniMax (10 mil créditos grátis por mês, uns 12 minutos de voz)
Quem gera é o site do MiniMax, na conta da pessoa, com você mexendo pelo navegador.

**Avise antes:** no plano grátis o áudio é só pra uso pessoal, dando crédito ao MiniMax. Pra anúncio ou qualquer uso comercial, o MiniMax pede o plano Starter pra cima (a partir de US$ 5 por mês). É a regra da página minimax.io/audio/subscribe; se tiver dúvida, confira lá, porque pode mudar.

1. **Extensão do navegador.** Pra você conseguir mexer no site, a pessoa precisa da extensão oficial instalada e conectada:
   - no Claude: extensão **Claude in Chrome**;
   - no ChatGPT: extensão **Codex** da OpenAI, com o plugin Chrome ligado dentro do app.
   As duas saem da loja de extensões do Chrome. O Brave aceita extensões dessa loja; se não conectar no Brave, use o Chrome.
2. **Login.** Abra https://www.minimax.io/audio/text-to-speech e peça pra pessoa entrar na conta dela ali. Quem digita e-mail, senha e código é sempre ela. Espere ela dizer que entrou.
3. **Gerar.** Escolha o modelo `speech-2.8-hd` (ou o HD mais novo), o idioma e uma voz que combine com o que ela pediu. Cole a copy aprovada (até 5.000 letras), olhe o custo em créditos na tela e clique em Generate.
4. **Baixar.** Baixe o áudio e copie pra pasta do projeto como `voz.mp3` (ou `voz.wav`, trocando o nome em `voz` no `projeto.json`).
5. **projeto.json.** Apague o bloco `elevenlabs` inteiro. O tempo das palavras passa a vir do Whisper: instale você mesmo com `python3 -m pip install openai-whisper` (se o Python reclamar do ambiente, use `pipx install openai-whisper`). Na primeira vez ele baixa uns 500 MB: avise a pessoa e confira se há uns 2 GB livres no disco. Sem ele a legenda sai aproximada, então confira com mais cuidado.

Sem a extensão também dá: mande o link e a copy, e a pessoa gera, baixa e te entrega o arquivo.

## 3. Gravação própria
Copie o arquivo pra pasta do projeto, ponha o nome em `voz`, apague o bloco `elevenlabs` e escreva em `roteiro.txt` exatamente o que é falado. Os tempos vêm do Whisper.
