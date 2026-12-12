# Forró da Garoa — Desvia! 🪗

Minijogo em pixel art com os músicos do **Forró da Garoa**.
Escolha seu músico (Rabeca, Clari, Pandeiro ou Sanfona) e seu vilão:
a **Clari**, que arremessa as baquetas do triângulo, ou a **Sombra**, que lança bolas de sombra.
Zabumbas vêm rolando e triângulos caem do céu — desvia de tudo!

**Jogar:** https://lkaucz.github.io/forrodagaroa_game/

## Controles
| Ação | Teclado | Celular |
|---|---|---|
| Andar | ← → ou A D | ◀ ▶ |
| Pular | ↑, W ou Espaço | ▲ |
| Abaixar | ↓ ou S | ▼ |
| Pausar | P ou Esc | — |
| Menu: trocar músico / vilão | ↑ ↓ | ▼ |
| Poder especial | E (ou X / Shift) | ★ |

Notas musicais douradas valem +25 pontos. São 3 vidas e o ritmo vai acelerando.

## Poderes especiais
Cada músico tem um poder; depois de usar, a barra ★ abaixo dos corações recarrega.
| Músico | Poder | Efeito | Recarga |
|---|---|---|---|
| Triângulo | Triângulo de fogo | explode em fogo (destrói o que está perto) e fica imune por 5 s | 15 s |
| Rabeca | Teletransporte | reaparece no ponto mais seguro da tela | 8 s |
| Pandeiro | Pandeiro turbo | 3× mais rápido por 5 s | 14 s |
| Sanfona | Tempo parado | congela o cenário por 3 s | 14 s |

## Arquivos
```
index.html                         → o jogo pronto (gerado — não editar à mão)
assets/
  game.js                          → código do jogo (JavaScript puro, sem dependências)
  game_template.html               → estrutura da página: tela, botões do celular e CSS
  sprites.py                       → desenho dos personagens em pixel art (gera sprites.json e os PNG)
  sprites.json                     → sprites que o build injeta no game.js
  forro_da_garoa_sprites.png       → folha com todos os personagens
  build.py                         → junta template + game.js + sprites + chave num único index.html
  supabase_key.txt                 → chave publishable do Supabase
supabase/placar.sql                → criação da tabela do placar
.github/workflows/manter-placar-ativo.yml → ping diário para o Supabase não pausar
```

## Como alterar o jogo
1. Edite `assets/game.js` (regras, textos, sons, poderes), `assets/game_template.html` (layout e CSS) ou `assets/sprites.py` (personagens).
2. Se mexeu nos sprites: `cd assets && python3 sprites.py` (atualiza `sprites.json` e a folha PNG).
3. Gere o jogo: `python3 assets/build.py` (funciona de qualquer pasta e grava o `index.html` na raiz).
4. Teste localmente com `python3 -m http.server` e abra http://localhost:8000
5. Envie para a `main` — o GitHub Pages publica em 1–2 minutos.
6. O site [forrodagaroa](https://github.com/lkaucz/forrodagaroa) tem uma cópia do jogo em `jeu/index.html`: copie o `index.html` novo para lá também.

## Placar online (Supabase)
No fim da partida o jogador pode enviar a pontuação com um apelido (até 12 caracteres); o **Top 10** aparece na tela de fim de jogo.
- Banco: projeto Supabase `wcibtrnuzywslstkotcf`, tabela `scores` (script em `supabase/placar.sql`).
- O site só pode **ler** e **inserir** — editar ou apagar só pelo painel do Supabase (Table Editor).
- A chave usada no jogo é a *publishable* (pública por natureza). Nunca colocar a chave *secret* / *service_role* aqui.
- `.github/workflows/manter-placar-ativo.yml` consulta o placar todo dia para o projeto grátis não pausar.
- O `build.py` lê a chave de `assets/supabase_key.txt`; sem esse arquivo o jogo é gerado sem placar online.
