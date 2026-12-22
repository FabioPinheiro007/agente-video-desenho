#!/usr/bin/env bash
# Prepara a skill uma vez: confere programas, instala o puppeteer-core e baixa as fontes livres (OFL).
set -e
AQUI="$(cd "$(dirname "$0")" && pwd)"
for p in node ffmpeg ffprobe python3; do command -v $p >/dev/null || { echo "Falta instalar: $p"; FALTA=1; }; done
[ -n "$FALTA" ] && { echo "Instale o que falta e rode de novo."; exit 1; }
cd "$AQUI" && npm install --no-audit --no-fund --silent puppeteer-core@24 && echo "puppeteer-core ok"
F="$AQUI/../motor/fontes"; mkdir -p "$F"; B=https://raw.githubusercontent.com/google/fonts/main/ofl
baixa(){ [ -s "$F/$2" ] || curl -fsSL "$B/$1" -o "$F/$2"; }
baixa "inter/Inter%5Bopsz,wght%5D.ttf" Inter.ttf;            baixa inter/OFL.txt Inter-OFL.txt
baixa "archivo/Archivo%5Bwdth,wght%5D.ttf" Archivo.ttf;      baixa archivo/OFL.txt Archivo-OFL.txt
baixa "bricolagegrotesque/BricolageGrotesque%5Bopsz,wdth,wght%5D.ttf" Bricolage.ttf; baixa bricolagegrotesque/OFL.txt Bricolage-OFL.txt
baixa "jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf" JetBrains.ttf; baixa jetbrainsmono/OFL.txt JetBrains-OFL.txt
echo "fontes ok"; command -v whisper >/dev/null && echo "whisper ok" || echo "Sem Whisper: os tempos das palavras serao aproximados (opcional: pip install openai-whisper)"
