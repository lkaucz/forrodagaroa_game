# Forró da Garoa — Desvia! 🪗

Pixel-art mini-game starring the musicians of **Forró da Garoa** (*desvia!* means "dodge!").
Pick your musician (Rabeca, Clari, Pandeiro or Sanfona) and your villain:
**Clari**, who throws the triangle beaters, or **Sombra** (the Shadow), who throws shadow balls.
Zabumbas come rolling in and triangles fall from the sky — dodge everything!

**Play:** https://lkaucz.github.io/forrodagaroa_game/

The on-screen text is in French by default and in Portuguese when the browser is set to Portuguese
(or with `?lang=pt` at the end of the address).

## Controls
| Action | Keyboard | Phone |
|---|---|---|
| Walk | ← → or A D | ◀ ▶ |
| Jump | ↑, W or Space | ▲ |
| Crouch | ↓ or S | ▼ |
| Pause | P or Esc | — |
| Menu: change musician / villain | ↑ ↓ | ▼ |
| Special power | E (or X / Shift) | ★ |

Golden music notes are worth +25 points. You have 3 lives and the pace keeps speeding up.

## Special powers
Each musician has a power; after using it, the ★ bar under the hearts recharges.
| Musician | Power | Effect | Recharge |
|---|---|---|---|
| Clari (triangle) | Fire triangle (*Triângulo de fogo*) | bursts into fire (destroys whatever is close) and is immune for 5 s | 15 s |
| Rabeca | Teleport (*Teletransporte*) | reappears at the safest spot on the screen | 8 s |
| Pandeiro | Turbo pandeiro (*Pandeiro turbo*) | 3× faster for 5 s | 14 s |
| Sanfona | Time stop (*Tempo parado*) | freezes the scene for 3 s | 14 s |

## Files
```
index.html                         → the finished game (generated — do not edit by hand)
assets/
  game.js                          → game code (plain JavaScript, no dependencies)
  game_template.html               → page structure: screen, phone buttons and CSS
  sprites.py                       → pixel-art drawing of the characters (generates sprites.json and the PNGs)
  sprites.json                     → sprites injected into game.js by the build
  forro_da_garoa_sprites.png       → sheet with all the characters
  build.py                         → combines template + game.js + sprites + key into a single index.html
  supabase_key.txt                 → Supabase publishable key
supabase/placar.sql                → creates the leaderboard table
.github/workflows/manter-placar-ativo.yml → daily ping so Supabase doesn't pause the project
```

## Changing the game
1. Edit `assets/game.js` (rules, text, sounds, powers), `assets/game_template.html` (layout and CSS) or `assets/sprites.py` (characters).
2. If you changed the sprites: `cd assets && python3 sprites.py` (updates `sprites.json` and the PNG sheet).
3. Build the game: `python3 assets/build.py` (works from any folder and writes `index.html` at the root).
4. Test locally with `python3 -m http.server` and open http://localhost:8000
5. Push to `main` — GitHub Pages publishes it within 1–2 minutes.
6. The [forrodagaroa](https://github.com/lkaucz/forrodagaroa) website has a copy of the game in `jeu/index.html`: copy the new `index.html` there as well.

## Online leaderboard (Supabase)
At the end of a game the player can submit the score with a nickname (up to 12 characters); the **Top 10** appears on the game-over screen.
- Database: Supabase project `wcibtrnuzywslstkotcf`, table `scores` (script in `supabase/placar.sql`).
- The site can only **read** and **insert** — editing or deleting is done only in the Supabase dashboard (Table Editor).
- The key used in the game is the *publishable* one (public by design). Never put the *secret* / *service_role* key here.
- `.github/workflows/manter-placar-ativo.yml` queries the leaderboard every day so the free project doesn't pause.
- `build.py` reads the key from `assets/supabase_key.txt`; without that file the game is built without the online leaderboard.
