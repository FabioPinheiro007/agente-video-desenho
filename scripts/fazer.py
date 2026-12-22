#!/usr/bin/env python3
"""Faz o video inteiro a partir da pasta do projeto.
  python3 fazer.py <pasta>                       video completo (saida/<nome> V1.mp4, V2, ... nunca sobrescreve)
  python3 fazer.py <pasta> --quadros 2,8.5,20    so fotos naqueles segundos (rapido, pra conferir antes)
  python3 fazer.py <pasta> --ate 10              so os primeiros 10 segundos (previa)
Etapas: tempos das palavras (se faltar) -> prepara -> desenha quadro a quadro -> som -> junta -> folha de conferencia."""
import json, os, subprocess, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
pasta = os.path.abspath(sys.argv[1])
arg = lambda n: sys.argv[sys.argv.index(n) + 1] if n in sys.argv else None
P = json.load(open(os.path.join(pasta, 'projeto.json')))
env = dict(os.environ, NODE_PATH=os.path.join(AQUI, 'node_modules'))
py = sys.executable
def roda(c):
    r = subprocess.run(c, env=env)
    if r.returncode:
        sys.exit(r.returncode)

if P.get('elevenlabs') and not os.path.exists(os.path.join(pasta, P.get('voz', 'voz.mp3'))):
    P.setdefault('voz', 'voz.mp3')
    roda([py, os.path.join(AQUI, 'voz_eleven.py'), pasta])  # gera voz.mp3 e palavras.json
if P.get('voz') and not os.path.exists(os.path.join(pasta, 'palavras.json')):
    c = [py, os.path.join(AQUI, 'tempos.py'), os.path.join(pasta, P['voz']), os.path.join(pasta, 'palavras.json')]
    if P.get('roteiro'):
        c += ['--texto', os.path.join(pasta, P['roteiro'])]
    c += ['--idioma', P.get('idioma', 'pt')]
    roda(c)
roda([py, os.path.join(AQUI, 'prepara.py'), pasta])
if not (P.get('fundos') or {}).get('quarto') and not (P.get('fundos') or {}).get('mesa') and P.get('cenario') is not False:
    roda(['node', os.path.join(AQUI, 'cenario.js'), pasta])  # desenha o quarto e a mesa em 3D (uma vez so; fica guardado)
S = os.path.join(pasta, 'saida'); os.makedirs(S, exist_ok=True)
if arg('--quadros'):
    q = ','.join(str(int(round(float(x) * 30))) for x in arg('--quadros').split(','))
    roda(['node', os.path.join(AQUI, 'grava.js'), pasta, os.path.join(S, 'fotos'), '--quadros', q]); sys.exit(0)
N = json.load(open(os.path.join(pasta, 'projeto_pronto.json')))['N']
fim = min(N, int(float(arg('--ate')) * 30)) if arg('--ate') else N
mudo, som = os.path.join(S, '_mudo.mp4'), os.path.join(S, '_som.wav')
roda(['node', os.path.join(AQUI, 'grava.js'), pasta, mudo, '0', str(fim)])
roda([py, os.path.join(AQUI, 'som.py'), pasta, som])
nome = P.get('nome', 'video animado') + (' PREVIA' if arg('--ate') else '')
v = 1
while os.path.exists(os.path.join(S, f'{nome} V{v}.mp4')):
    v += 1
final = os.path.join(S, f'{nome} V{v}.mp4')
roda(['ffmpeg', '-v', 'error', '-y', '-i', mudo, '-i', som, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-t', f'{fim / 30:.4f}', '-movflags', '+faststart', final])
# folha de conferencia: um quadro a cada 2 segundos, pra olhar o video inteiro de uma vez
roda(['ffmpeg', '-v', 'error', '-y', '-i', final, '-vf', 'fps=1/2,scale=216:-1,tile=8x4', '-frames:v', '1', os.path.join(S, f'folha V{v}.jpg')])
for f in (mudo, som):
    os.remove(f)
print('PRONTO:', final)
