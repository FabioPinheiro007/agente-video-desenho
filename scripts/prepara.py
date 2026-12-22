#!/usr/bin/env python3
"""Le projeto.json + palavras.json e grava projeto_pronto.json com tudo em quadros (30 por segundo).
Um tempo pode ser: numero (segundos), "palavra" (quando ela e falada), "palavra+0.4" / "palavra-0.2"
(com folga em segundos) ou "fim" (fim do video). As palavras sao procuradas na ordem do roteiro:
cada cena procura a partir da palavra em que a cena anterior comecou."""
import json, os, re, subprocess, sys, unicodedata
FPS = 30
pasta = sys.argv[1]
P = json.load(open(os.path.join(pasta, 'projeto.json')))
W = json.load(open(os.path.join(pasta, 'palavras.json'))) if os.path.exists(os.path.join(pasta, 'palavras.json')) else []
norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', str(s).lower()).encode('ascii', 'ignore').decode())
NW = [norm(w[0]) for w in W]

def duracao():
    if P.get('duracao'):
        return float(P['duracao'])
    v = os.path.join(pasta, P.get('voz', ''))
    if P.get('voz') and os.path.exists(v):
        return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v], capture_output=True, text=True).stdout) + 0.6
    return (W[-1][2] + 1.5) if W else 20.0

D = duracao(); N = int(round(D * FPS)); cur = 0

def T(v, desde=None, ancora=False):
    """converte um tempo do roteiro em quadro"""
    global cur
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return int(round(v * FPS))
    s = str(v).strip()
    if s == 'fim':
        return N
    m = re.match(r'^(.*?)([+-]\d+(?:\.\d+)?)?$', s)
    alvo, folga = norm(m.group(1)), float(m.group(2) or 0)
    i0 = cur if desde is None else desde
    for i in list(range(i0, len(NW))) + list(range(0, i0)):
        if NW[i] == alvo or (len(alvo) > 3 and NW[i].startswith(alvo)):
            if ancora:
                cur = i
            return max(0, int(round((W[i][1] + folga) * FPS)))
    sys.exit(f'Nao achei a palavra "{m.group(1)}" na narracao (palavras.json). Use outra palavra ou um numero em segundos.')

def idx_de(f):
    return next((i for i, w in enumerate(W) if w[1] * FPS >= f - 1), len(W) - 1) if W else 0

for c in P.get('cenas', []):
    c['ini'] = T(c.get('ini', 0), ancora=True)
    d0 = idx_de(c['ini'])
    c['fim'] = T(c['fim'], desde=d0) if c.get('fim') is not None else (N if c['tipo'] == 'cta' else c['ini'] + int(round(float(c.get('dur', 3)) * FPS)))
    if c['fim'] <= c['ini']:
        sys.exit(f'A cena "{c.get("tipo")}" termina antes de comecar (ini {c["ini"]/FPS:.2f}s, fim {c["fim"]/FPS:.2f}s).')
    for k in ('chipEm', 'clique', 'acende'):
        if k in c:
            c[k] = T(c[k], desde=d0)
    for k in ('marcas', 'pulsa'):
        if k in c:
            c[k] = [T(x, desde=d0) for x in c[k]]
    if c['tipo'] == 'contador' and 'dur' in c:
        c['dur'] = int(round(float(c['dur']) * FPS))
cur = 0
if 'camera' in P:
    P['camera'] = [[T(t, desde=0), l] for t, l in P['camera']]
for k in ('noite',):
    if k in P:
        P[k] = [[T(a, desde=0), T(b, desde=0)] for a, b in P[k]]
if 'manha' in P:
    P['manha'] = [T(P['manha'][0], desde=0), T(P['manha'][1], desde=0)]
if 'escurece' in P:
    P['escurece'] = T(P['escurece'], desde=0)
if 'brilho' in P:
    P['brilho'] = [[T(t, desde=0), v] for t, v in P['brilho']]
if P.get('tela'):
    for e in P['tela'].get('etapas', []):
        e['ini'], e['fim'] = T(e['ini'], desde=0), T(e['fim'], desde=0)
    P['tela']['status'] = [[T(t, desde=0), s] for t, s in P['tela'].get('status', [])]
P['efeitos'] = [dict(e, em=T(e['em'], desde=0)) for e in P.get('efeitos', [])]

# legenda de cima: frases curtas (ate ~6 palavras / 30 letras), quebrando depois de pontuacao
G, g = [], []
for w in W:
    g.append(w)
    txt = ' '.join(x[0] for x in g)
    if re.search(r'[.!?;:]$', w[0]) or len(g) >= 6 or len(txt) > 30 or (re.search(r',$', w[0]) and len(g) >= 3):
        G.append(g); g = []
if g:
    G.append(g)
P['grupos'] = [{'a': int(round(x[0][1] * FPS)), 'ws': [{'t': re.sub(r'[.,;:]+$', '', w[0]), 'f': int(round(w[1] * FPS))} for w in x]} for x in G]
P['N'] = N
json.dump(P, open(os.path.join(pasta, 'projeto_pronto.json'), 'w'), ensure_ascii=False)
print(f'{len(P.get("cenas", []))} cenas, {len(W)} palavras, {D:.1f}s ({N} quadros)')
