"""Gera index.html a partir do template + sprites (+ chave pública do Supabase, se houver)."""
import json, os, sys
key = sys.argv[1] if len(sys.argv) > 1 else (open('supabase_key.txt').read().strip() if os.path.exists('supabase_key.txt') else '__SUPABASE_KEY__')
s = open('game_template.html').read()
s = s.replace('/*__SPRITES__*/', json.dumps(json.load(open('sprites.json')), ensure_ascii=False))
s = s.replace("key: '__SUPABASE_KEY__'", f"key: '{key}'")
out = sys.argv[2] if len(sys.argv) > 2 else 'index.html'
open(out, 'w').write(s)
print('built', out, 'key set' if not key.startswith('__') else 'no key')
