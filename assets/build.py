"""Gera index.html juntando o template, o código do jogo, os sprites e a chave pública do Supabase (se houver).

Uso (de qualquer pasta):
    python3 assets/build.py                 # lê assets/supabase_key.txt e grava index.html na raiz
    python3 assets/build.py CHAVE saida.html

O jogo publicado continua sendo um único arquivo: o JavaScript de assets/game.js
é colocado dentro do <script> do template.
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(AQUI)
arquivo_chave = os.path.join(AQUI, 'supabase_key.txt')

def ler(nome):
    with open(os.path.join(AQUI, nome), encoding='utf-8') as f:
        return f.read()

key = sys.argv[1] if len(sys.argv) > 1 else (ler('supabase_key.txt').strip() if os.path.exists(arquivo_chave) else '__SUPABASE_KEY__')

js = ler('game.js')
js = js.replace('/*__SPRITES__*/', json.dumps(json.loads(ler('sprites.json')), ensure_ascii=False))
js = js.replace("key: '__SUPABASE_KEY__'", f"key: '{key}'")

s = ler('game_template.html').replace('/*__GAME_JS__*/\n', js)

out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(RAIZ, 'index.html')
with open(out, 'w', encoding='utf-8') as f:
    f.write(s)
print('built', out, 'key set' if not key.startswith('__') else 'no key')
