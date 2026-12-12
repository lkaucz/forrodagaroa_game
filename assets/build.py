"""Gera index.html a partir do template + sprites (+ chave pública do Supabase, se houver).

Uso (de qualquer pasta):
    python3 assets/build.py                 # lê assets/supabase_key.txt e grava index.html na raiz
    python3 assets/build.py CHAVE saida.html
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
arquivo_chave = os.path.join(AQUI, 'supabase_key.txt')

key = sys.argv[1] if len(sys.argv) > 1 else (open(arquivo_chave).read().strip() if os.path.exists(arquivo_chave) else '__SUPABASE_KEY__')
s = open(os.path.join(AQUI, 'game_template.html')).read()
s = s.replace('/*__SPRITES__*/', json.dumps(json.load(open(os.path.join(AQUI, 'sprites.json'))), ensure_ascii=False))
s = s.replace("key: '__SUPABASE_KEY__'", f"key: '{key}'")
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(RAIZ, 'index.html')
open(out, 'w').write(s)
print('built', out, 'key set' if not key.startswith('__') else 'no key')
