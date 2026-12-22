# Onde o Agente de Vídeo de Desenho funciona

Ele precisa **rodar programas no seu computador**. Por isso funciona nos assistentes que trabalham no computador, e não nos que só conversam.

| Onde | Funciona? | Como instalar |
|---|---|---|
| **Claude** (aba Code do app, Claude Code no terminal ou extensão do VS Code) | Sim | Copie a pasta `agente-video-desenho` pra `~/.claude/skills/` |
| **ChatGPT** (Codex no app, no terminal ou no VS Code) | Sim | Copie a pasta pra `~/.agents/skills/`. Se não aparecer, use `~/.codex/skills/` e abra o app de novo |
| **Chat comum** (claude.ai ou ChatGPT sem Codex) | Não faz o vídeo | Ajuda na copy; o vídeo sai num dos dois de cima |

Depois é só pedir: **"quero um vídeo de desenho"**. O agente vai perguntando o resto.
Se o ChatGPT pedir permissão pra usar a internet ou abrir o navegador, aceite: ele precisa disso pra instalar e pra desenhar o vídeo.

## Primeira vez
Peça: "instala o agente de vídeo de desenho". Ele confere os programas e baixa as fontes. Se faltar algum:
- macOS: `brew install node ffmpeg python`
- Windows: `winget install OpenJS.NodeJS Gyan.FFmpeg Python.Python.3.12 Git.Git`

Precisa também ter Chrome, Edge ou Brave instalado.

## Instalar os SFX
Peça "instalar os SFX" ou rode, dentro da pasta da skill:

```bash
python3 scripts/instalar_sfx.py
```

Os sons ficam num repositório privado do GitHub. Mande o seu usuário do GitHub pra quem te vendeu, aceite o convite que chega por e-mail e entre na conta neste computador com `gh auth login`.

## Voz
- **ElevenLabs (recomendado).** Crie a conta em elevenlabs.io e, em Developers > API Keys, uma chave com permissão de Text to Speech. Guarde no computador, nunca no chat:
  - macOS: `echo 'export ELEVENLABS_API_KEY=sua_chave' >> ~/.zshrc`
  - Windows: `setx ELEVENLABS_API_KEY sua_chave`

  Depois feche e abra o Claude ou o ChatGPT.
- **MiniMax (10 mil créditos grátis por mês).** Crie a conta em minimax.io/audio e instale a extensão de navegador do Claude ou do Codex. O plano grátis é só pra uso pessoal: pra anúncio, precisa do Starter pra cima.
