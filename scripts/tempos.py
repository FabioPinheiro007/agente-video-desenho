#!/usr/bin/env python3
"""Tempo de cada palavra da narracao -> palavras.json  ([[palavra, inicio_s, fim_s], ...]).
Uso: python3 tempos.py <voz.wav|mp3> <saida.json> [--texto roteiro.txt] [--idioma pt]
1) tenta o Whisper (comando `whisper` ou o modulo faster_whisper), que mede cada palavra de verdade;
2) sem Whisper, precisa do --texto e espalha as palavras pela fala (aproximado: conferir na folha)."""
import json, os, re, shutil, subprocess, sys, tempfile

def arg(n, d=None):
    return sys.argv[sys.argv.index(n) + 1] if n in sys.argv else d

def dur(f):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip())

def fala_inicio_fim(f):
    r = subprocess.run(['ffmpeg', '-i', f, '-af', 'silencedetect=noise=-35dB:d=0.25', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ini, fim, d = 0.0, None, dur(f)
    ss = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r)]
    se = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r)]
    if ss and ss[0] < 0.05 and se:
        ini = se[0]
    if ss and ss[-1] > d - 2 and (not se or se[-1] < ss[-1] or se[-1] >= d - 0.05):
        fim = ss[-1]
    return ini, fim or d

def tem_faster():
    import importlib.util
    return importlib.util.find_spec('faster_whisper') is not None

def pode_baixar():
    """Na primeira vez o Whisper baixa um arquivo de uns 500 MB. Avisa, e nao baixa se for lotar o disco."""
    m = os.environ.get('WHISPER_MODELO', 'small')
    casa = os.path.expanduser('~')
    cache = os.environ.get('XDG_CACHE_HOME', os.path.join(casa, '.cache'))
    f = os.path.join(cache, 'whisper', m + '.pt')
    minimo = {'tiny': 60, 'base': 130, 'small': 450, 'medium': 1400}.get(m, 1000)
    if os.path.exists(f) and os.path.getsize(f) > minimo * 1e6:
        return True
    livre = shutil.disk_usage(casa).free / 1e9
    if livre < minimo / 1000 + 1.5:
        print(f'AVISO: so {livre:.1f} GB livres no disco. Nao baixei o medidor de palavras (Whisper). Libere uns 2 GB e rode de novo pra legenda sair no tempo exato.', flush=True)
        return False
    print('Primeira vez: baixando o medidor de palavras (uns 500 MB). Leva alguns minutos, e so uma vez.', flush=True)
    return True

def por_whisper(voz, idioma):
    if (shutil.which('whisper') or tem_faster()) and not pode_baixar():
        return None
    if shutil.which('whisper'):
        t = tempfile.mkdtemp()
        subprocess.run(['whisper', voz, '--model', os.environ.get('WHISPER_MODELO', 'small'), '--language', idioma, '--word_timestamps', 'True', '--output_format', 'json', '--output_dir', t], capture_output=True)
        js = [x for x in os.listdir(t) if x.endswith('.json')]
        if js:
            d = json.load(open(os.path.join(t, js[0])))
            return [[w['word'].strip(), round(w['start'], 3), round(w['end'], 3)] for s in d.get('segments', []) for w in s.get('words', []) if w['word'].strip()]
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(os.environ.get('WHISPER_MODELO', 'small'), compute_type='int8')
        seg, _ = m.transcribe(voz, language=idioma, word_timestamps=True)
        return [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in seg for w in s.words if w.word.strip()]
    except Exception:
        return None

def espalha(voz, texto):
    ws = texto.split()
    a, b = fala_inicio_fim(voz)
    peso = [len(w) + 2 + (4 if re.search(r'[.!?]$', w) else 2 if re.search(r'[,;:]$', w) else 0) for w in ws]
    tot, t, out = sum(peso), a, []
    for w, p in zip(ws, peso):
        d = (b - a) * p / tot
        out.append([w, round(t, 3), round(t + d * 0.85, 3)])
        t += d
    return out

voz, saida = sys.argv[1], sys.argv[2]
texto = open(arg('--texto')).read() if arg('--texto') else None
ws = por_whisper(voz, arg('--idioma', 'pt'))
if ws and texto:
    tw = texto.split()
    if len(tw) == len(ws):  # mesma contagem: usa a grafia do roteiro (acento, pontuacao, nome de marca)
        ws = [[t, w[1], w[2]] for t, w in zip(tw, ws)]
if not ws:
    if not texto:
        sys.exit('Sem Whisper instalado: passe --texto roteiro.txt com a fala escrita.')
    ws = espalha(voz, texto)
    print('AVISO: tempos aproximados (sem Whisper). Confira a folha de conferencia.')
json.dump(ws, open(saida, 'w'), ensure_ascii=False, indent=0)
print(len(ws), 'palavras ->', saida)
