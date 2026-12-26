"""Puts the numbered pictures of hands.js on one sheet to look at. python sheet.py <folder> <name> <from> <to> [width 500]"""
import sys
from PIL import Image
folder, name, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); W = int(sys.argv[5]) if len(sys.argv) > 5 else 500
f = [Image.open(f'{folder}/{name}-{i:02d}.jpg') for i in range(a, b + 1)]; H = W * f[0].height // f[0].width; c = 2000 // W
S = Image.new('RGB', (2000, -(-len(f) // c) * H))
for i, m in enumerate(f): S.paste(m.resize((W, H)), (i % c * W, i // c * H))
S.save(f'{folder}/sheet-{name}-{a}.jpg')
