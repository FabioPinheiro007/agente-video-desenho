#!/usr/bin/env python3
"""Mixa voz + efeitos sonoros + musica (opcional) -> som.wav.
Os efeitos vem da pasta sons/ da skill (scripts/instalar_sfx.py baixa) ou, se existir, da pasta sons/ do projeto. Separados por tipo:
  sons/entrada  sons/whoosh  sons/clique  sons/impacto  sons/digitar  sons/pop  sons/relogio
Cada cena ganha o som do momento dela; pasta que nao existe = sem aquele som.
A musica abaixa sozinha quando a voz fala (ducking)."""
import glob, json, os, subprocess, sys
FPS = 30
pasta = sys.argv[1]; saida = sys.argv[2]
P = json.load(open(os.path.join(pasta, 'projeto_pronto.json')))
D = P['N'] / FPS
SONS = os.path.join(pasta, P.get('sons', 'sons'))
if not glob.glob(os.path.join(SONS, '*', '*.*')):
    SONS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'sons')
if not glob.glob(os.path.join(SONS, '*', '*.*')):
    print('AVISO: video sem efeitos sonoros. Rode scripts/instalar_sfx.py pra baixar os sons.')
lista = {k: sorted(glob.glob(os.path.join(SONS, k, '*.*'))) for k in ('entrada', 'whoosh', 'clique', 'impacto', 'digitar', 'pop', 'relogio')}
lista['pop'] = lista['pop'] or lista['clique']
gira = {k: 0 for k in lista}
ev = []  # (segundos, arquivo, dB, duracao maxima)
def poe(cat, q, db=-15, dmax=0.6):
    if q is None or not lista.get(cat):
        return
    arq = lista[cat][gira[cat] % len(lista[cat])]; gira[cat] += 1
    ev.append((max(0, q) / FPS, arq, db, dmax))
cam = P.get('camera', [])
for f, _ in cam[1:]:
    poe('whoosh', f - 16, -14, 0.8)
for c in P.get('cenas', []):
    t, a, b = c['tipo'], c['ini'], c['fim']
    if t in ('lua', 'sol'):
        continue
    if t != 'rotulo' or c.get('som'):
        poe('entrada', a, -16)
    if t == 'rotulo':
        poe('pop', a, -17, 0.4)
    if t == 'relogio':
        giro = min(30, (b - a) * .4)
        poe('relogio', a, -17, giro / FPS + .05)  # so enquanto o ponteiro gira
        poe('impacto', a + giro + 2, -11, 0.9)
    if t == 'lista':
        n = len(c.get('itens', []))
        for k, m in enumerate(c.get('marcas') or [round(a + 14 + (b - a - 30) * (k + 1) / n) for k in range(n)]):
            poe('pop', m, -17, 0.35)
    if t == 'aprovar':
        poe('clique', c.get('clique', round(a + (b - a) * .68)), -10, 0.4)
    if t == 'chat':
        poe('digitar', a + 10, -16, min(40, len(c.get('resposta', '')) * 1.1) / FPS + .08)  # so enquanto digita
    if t == 'grade':
        for k in range(min(4, len(c.get('itens', [])))):
            poe('pop', (c.get('acende') or a + 12) + k * 8, -17, 0.35)
    if t in ('cta', 'texto', 'contador'):
        poe('impacto', a, -13, 0.9)
for e in P.get('efeitos', []):
    arq = os.path.join(pasta, e['arquivo'])
    if os.path.exists(arq):
        ev.append((e['em'] / FPS, arq, e.get('db', -14), e.get('dur', 1.5)))

voz = os.path.join(pasta, P['voz']) if P.get('voz') else None
mus = P.get('musica') or {}
mus_arq = os.path.join(pasta, mus['arquivo']) if mus.get('arquivo') else None
cmd, fc, mix = ['ffmpeg', '-v', 'error', '-y'], [], []
k = 0
if voz:
    cmd += ['-i', voz]; fc.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,highpass=f=70,loudnorm=I=-16:TP=-2:LRA=9,apad[voz]'); k += 1
for i, (s, arq, db, dm) in enumerate(ev):
    cmd += ['-i', arq]; ms = int(s * 1000)
    fc.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{dm},afade=t=out:st={dm*.6:.3f}:d={dm*.4:.3f},volume={db}dB,adelay={ms}|{ms}[e{i}]'); k += 1
if ev:
    fc.append(''.join(f'[e{i}]' for i in range(len(ev))) + f'amix=inputs={len(ev)}:normalize=0[efx]'); mix.append('[efx]')
if mus_arq and os.path.exists(mus_arq):
    cmd += ['-ss', str(mus.get('comeca', 0)), '-stream_loop', '-1', '-i', mus_arq]
    fc.append(f'[{k}:a]aresample=48000,aformat=channel_layouts=stereo,volume={mus.get("db", -20)}dB,afade=t=in:d=0.3,afade=t=out:st={max(0, D-2):.2f}:d=2[m0]'); k += 1
    if voz:
        fc.append('[voz]asplit[voz][sc];[m0][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=400[mus]')
    else:
        fc.append('[m0]anull[mus]')
    mix.append('[mus]')
if voz:
    mix.insert(0, '[voz]')
if not mix:
    cmd += ['-f', 'lavfi', '-i', f'anullsrc=r=48000:cl=stereo']; fc.append(f'[{k}:a]anull[out0]'); mix = ['[out0]']
fc.append(''.join(mix) + f'amix=inputs={len(mix)}:normalize=0:duration=longest,alimiter=limit=0.89:level=false[a]')
cmd += ['-filter_complex', ';'.join(fc), '-map', '[a]', '-t', f'{D:.3f}', '-ar', '48000', saida]
r = subprocess.run(cmd, capture_output=True, text=True)
if r.returncode:
    sys.exit('ffmpeg falhou na mixagem:\n' + r.stderr[-1500:])
print(f'{len(ev)} efeitos, musica: {"sim" if mus_arq else "nao"} -> {saida}')
