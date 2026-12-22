#!/usr/bin/env python3
"""Instala os efeitos sonoros da skill (so os que o video usa: 15 sons).
  python3 scripts/instalar_sfx.py            baixa do repositorio e poe na pasta sons/ da skill
  python3 scripts/instalar_sfx.py --confere  so diz se os sons ja estao instalados
Nao precisa de conta no GitHub: o repositorio e publico."""
import os, shutil, subprocess, sys, tempfile, urllib.request, zipfile
REPO = os.environ.get('SFX_REPO', 'FabioPinheiro007/agente-video-desenho')
SKILL = os.path.realpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SONS = os.path.join(SKILL, 'sons')
QUANTOS = {'entrada': 3, 'whoosh': 3, 'clique': 1, 'impacto': 2, 'digitar': 1, 'pop': 4, 'relogio': 1}
LISTA = [f'{c}/{c}-{k}.wav' for c, n in QUANTOS.items() for k in range(1, n + 1)]
faltam = lambda d: [f for f in LISTA if not os.path.isfile(os.path.join(d, f)) or os.path.getsize(os.path.join(d, f)) < 1000]

if not faltam(SONS):
    print(f'SFX ja instalados: {len(LISTA)} sons.'); sys.exit(0)
if '--confere' in sys.argv:
    print(f'Faltam {len(faltam(SONS))} de {len(LISTA)} sons. Rode: python3 scripts/instalar_sfx.py'); sys.exit(1)

ZIP = f'https://codeload.github.com/{REPO}/zip/refs/heads/main'

def por_python(d):
    with urllib.request.urlopen(ZIP, timeout=60) as r, open(d + '.zip', 'wb') as f:
        shutil.copyfileobj(r, f)
    abre(d)

def por_curl(d):
    subprocess.run(['curl', '-fsSL', '--max-time', '120', '-o', d + '.zip', ZIP], check=True, capture_output=True)
    abre(d)

def por_git(d):
    subprocess.run(['git', 'clone', '--depth', '1', '--quiet', f'https://github.com/{REPO}.git', d], check=True, capture_output=True,
                   timeout=180, env=dict(os.environ, GIT_TERMINAL_PROMPT='0'))

def abre(d):
    """Tira do zip so os sons da lista."""
    with zipfile.ZipFile(d + '.zip') as z:
        nomes = {n.split('/', 1)[1]: n for n in z.namelist() if '/' in n}
        for a in LISTA:
            os.makedirs(os.path.dirname(os.path.join(d, 'sons', a)), exist_ok=True)
            with z.open(nomes['sons/' + a]) as o, open(os.path.join(d, 'sons', a), 'wb') as f:
                shutil.copyfileobj(o, f)

t = tempfile.mkdtemp()
try:
    for k, baixa in enumerate((por_python, por_curl, por_git)):
        d = os.path.join(t, f'r{k}')
        try:
            baixa(d)
        except Exception:
            continue
        if not faltam(os.path.join(d, 'sons')):
            for a in LISTA:
                os.makedirs(os.path.dirname(os.path.join(SONS, a)), exist_ok=True)
                shutil.copyfile(os.path.join(d, 'sons', a), os.path.join(SONS, a))
            print(f'SFX instalados: {len(LISTA)} sons.'); sys.exit(0)
finally:
    shutil.rmtree(t, ignore_errors=True)
sys.exit(f'Nao consegui baixar os SFX de github.com/{REPO}.\n'
         'Confira a internet e rode de novo: python3 scripts/instalar_sfx.py\n'
         'Enquanto isso o video sai normal, so sem os efeitos sonoros.')
