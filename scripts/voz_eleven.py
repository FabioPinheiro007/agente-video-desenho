#!/usr/bin/env python3
"""Gera a narracao no ElevenLabs e, de brinde, o tempo de cada palavra (palavras.json).
Uso: python3 voz_eleven.py <pasta do projeto>
Le do projeto.json:  "roteiro": "roteiro.txt", "voz": "voz.mp3",
  "elevenlabs": {"voz_id": "...", "modelo": "eleven_multilingual_v2", "estabilidade": 0.45, "similaridade": 0.8, "estilo": 0.3, "velocidade": 1.0}
A chave fica na variavel de ambiente ELEVENLABS_API_KEY (nunca no projeto.json nem em arquivo da skill).
Gasta creditos da conta ElevenLabs do usuario: ~1 credito por letra do roteiro no modelo multilingual."""
import base64, json, os, re, sys, urllib.error, urllib.request

def palavras_do_alinhamento(al):
    """junta os caracteres com tempo do ElevenLabs em palavras: [[palavra, inicio, fim], ...]"""
    ch, ini, fim = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
    out, w, a, b = [], '', None, None
    for c, s, e in zip(ch, ini, fim):
        if c.isspace():
            if w:
                out.append([w, round(a, 3), round(b, 3)])
            w, a = '', None
            continue
        if a is None:
            a = s
        w += c; b = e
    if w:
        out.append([w, round(a, 3), round(b, 3)])
    return out

def main():
    pasta = sys.argv[1]
    P = json.load(open(os.path.join(pasta, 'projeto.json')))
    E = P.get('elevenlabs') or {}
    chave = os.environ.get('ELEVENLABS_API_KEY')
    if not chave:
        sys.exit('Falta a chave do ElevenLabs. O usuario cria em elevenlabs.io > Developers > API Keys e define a variavel ELEVENLABS_API_KEY (ver INTEGRACAO.md). Nao peca a chave no chat.')
    if not E.get('voz_id'):
        sys.exit('Falta "elevenlabs.voz_id" no projeto.json (copie o Voice ID da voz escolhida na Voice Library ou em My Voices).')
    texto = re.sub(r'\s+', ' ', open(os.path.join(pasta, P.get('roteiro', 'roteiro.txt'))).read()).strip()
    print(f'Gerando voz no ElevenLabs: {len(texto)} letras (~{len(texto)} creditos no modelo multilingual).')
    corpo = {'text': texto, 'model_id': E.get('modelo', 'eleven_multilingual_v2'),
             'voice_settings': {'stability': E.get('estabilidade', 0.45), 'similarity_boost': E.get('similaridade', 0.8),
                                'style': E.get('estilo', 0.3), 'use_speaker_boost': True, 'speed': E.get('velocidade', 1.0)}}
    if P.get('idioma') and 'multilingual' not in corpo['model_id']:
        corpo['language_code'] = P['idioma']
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{E["voz_id"]}/with-timestamps?output_format=mp3_44100_128',
                                 data=json.dumps(corpo).encode(), headers={'xi-api-key': chave, 'Content-Type': 'application/json'})
    try:
        r = json.load(urllib.request.urlopen(req, timeout=300))
    except urllib.error.HTTPError as e:
        sys.exit(f'ElevenLabs recusou ({e.code}): {e.read().decode(errors="ignore")[:400]}')
    voz = os.path.join(pasta, P.get('voz', 'voz.mp3'))
    open(voz, 'wb').write(base64.b64decode(r['audio_base64']))
    ws = palavras_do_alinhamento(r.get('alignment') or r['normalized_alignment'])
    if len(ws) == len(texto.split()):  # mesma contagem: garante a grafia exata do roteiro
        ws = [[t, a, b] for t, (_, a, b) in zip(texto.split(), ws)]
    json.dump(ws, open(os.path.join(pasta, 'palavras.json'), 'w'), ensure_ascii=False, indent=0)
    print(f'voz -> {voz}  |  {len(ws)} palavras -> palavras.json')

if __name__ == '__main__':
    main()
