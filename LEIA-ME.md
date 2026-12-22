# Agente de Vídeo de Desenho

Faz um anúncio animado vertical em que a personagem dorme enquanto o assistente trabalha. Funciona no Claude e no ChatGPT (Codex).

1. Instale: veja `INTEGRACAO.md`.
2. Peça: "quero um vídeo de desenho".
3. Responda às perguntas: estilo (3D ou pixel art), voz (ElevenLabs ou MiniMax), copy e cores.

- O cenário é desenhado em código: não precisa de gerador de imagem.
- Os efeitos sonoros são instalados à parte: `python3 scripts/instalar_sfx.py`.
- A música é opcional e não acompanha.
- Fontes Inter, Archivo, Bricolage Grotesque e JetBrains Mono, com licença SIL Open Font License, baixadas do Google Fonts na instalação.
