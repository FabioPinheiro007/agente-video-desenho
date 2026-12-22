#!/usr/bin/env python3
"""Instala os efeitos sonoros da skill (so os que o video usa: 15 sons).
  python3 scripts/instalar_sfx.py            baixa do repositorio e poe na pasta sons/ da skill
  python3 scripts/instalar_sfx.py --confere  so diz se os sons ja estao instalados
O repositorio e privado: a conta do GitHub que esta logada neste computador precisa ter recebido acesso."""
import os, shutil, subprocess, sys, tempfile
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

env = dict(os.environ, GIT_TERMINAL_PROMPT='0', GH_PROMPT_DISABLED='1')
formas = []
if shutil.which('gh'):
    formas.append(lambda d: ['gh', 'repo', 'clone', REPO, d, '--', '--depth', '1', '--quiet'])
if shutil.which('git'):
    formas.append(lambda d: ['git', 'clone', '--depth', '1', '--quiet', f'https://github.com/{REPO}.git', d])
if not formas:
    sys.exit('Falta o Git ou o GitHub CLI. Instale o GitHub CLI (macOS: brew install gh | Windows: winget install GitHub.cli), rode "gh auth login" e tente de novo.')
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) if sys.version_info >= (3, 10) else tempfile.TemporaryDirectory() as t:
    for k, f in enumerate(formas):
        d = os.path.join(t, f'r{k}')
        try:
            ok = subprocess.run(f(d), env=env, capture_output=True, text=True, timeout=180).returncode == 0
        except subprocess.TimeoutExpired:
            ok = False
        if ok and not faltam(os.path.join(d, 'sons')):
            for a in LISTA:
                os.makedirs(os.path.dirname(os.path.join(SONS, a)), exist_ok=True)
                shutil.copyfile(os.path.join(d, 'sons', a), os.path.join(SONS, a))
            print(f'SFX instalados: {len(LISTA)} sons.'); sys.exit(0)
sys.exit(f'Nao consegui baixar os SFX. O repositorio {REPO} e privado.\n'
         '1. Peca acesso a quem te vendeu a skill, mandando o seu usuario do GitHub, e aceite o convite que chega por e-mail.\n'
         '2. Entre na sua conta neste computador: gh auth login\n'
         '3. Rode de novo: python3 scripts/instalar_sfx.py\n'
         'Enquanto isso o video sai normal, so sem os efeitos sonoros.')
