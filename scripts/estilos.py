#!/usr/bin/env python3
"""Mostra os dois estilos do cenario pro usuario escolher: abre a imagem lado a lado e os dois videos curtos.
  python3 estilos.py            abre no computador
  python3 estilos.py --lista    so mostra os caminhos dos arquivos (pra mandar no chat)"""
import os, subprocess, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'estilos')
A = [os.path.realpath(os.path.join(D, n)) for n in ('escolha.jpg', '3d.mp4', 'pixel.mp4')]
if '--lista' not in sys.argv:
    for a in A:
        if sys.platform == 'win32':
            os.startfile(a)
        else:
            subprocess.run(['open' if sys.platform == 'darwin' else 'xdg-open', a], check=False)
print('\n'.join(A))
