# The Racket

A phone-first educational management game about state formation. You lead a Danish warrior band that lands on the coast of what will become France, and you learn Charles Tilly's bellicist argument ("war made the state, and the state made war") by playing it.

Story mode walks through four attempts. Aura without an army fails. An army without institutions fails. Institutions without an army fail. Taxes that pay for soldiers, and soldiers that win the land that feeds the taxes, succeed. Free play is the full, unscripted game.

## Play

Open `index.html` in any modern browser, or use the GitHub Pages link once it is enabled (Settings → Pages → deploy from branch `main`, folder `/ (root)`).

## Forking and running your own copy

The game is fully self-contained: fonts, map, art and code are all inside `index.html`, and it makes no network requests. Fork the repo, then either open `index.html` straight from your computer or enable GitHub Pages on your fork. Nothing runs through anyone else's server. To change the game, edit the files in `src/`, run `node build.js`, and commit the rebuilt `index.html`.

## Layout

- `index.html`: the built, self-contained game (fonts, map and code all inlined).
- `src/template.html`: interface, story mode and styles.
- `src/engine.js`: the simulation (combat, income, wages, rival behaviour).
- `src/map.json`: the map grid.
- `build.js`: assembles `index.html` from `src/`. Run `node build.js` after editing anything in `src/`.

## Rules in brief

- Income is one coin per tile, plus two coins per institution (up to the number of tiles you hold).
- Soldiers cost one coin per three soldiers each turn. Unpaid soldiers desert.
- Combat is probabilistic and favours the larger force sharply.
- A state cut into disconnected pieces breaks apart. The largest piece keeps the name.

## Credits and licences

Code: MIT (see `LICENSE`). Fonts embedded in the page: MedievalSharp and EB Garamond, both under the SIL Open Font License 1.1.

Created by Itay Machtei.
