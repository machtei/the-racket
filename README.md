# The Racket

A phone-first educational management game about state formation meant to explain Charles Tilly's bellicist model to students. 

‘Story mode’ presents the basic game dynamics and walks the player through four attempts to build a strong state:
- The 1st-round teaches the player the importance of preparing for war by encouraging them to invest in monuments and arts while maintaining a limited standing army. 
- The 2nd-round focuses on the state’s coercive capacity, demonstrating the utility of state building and investing in capital collection (‘Empires’).
- The 3rd-round focuses on the state’s capital capacity without investment, showing the player that capital investment without military building is not enough (‘City States’).
- The 4th-round combines both strategies, showing the advantage of the “national state”.

Once players have completed story mode, they can practice the game using ‘free play’.


## Rules
#### Land
-	The game divides lands into tiles that can be conquered by different states.
-	Each tile earns the state who holds in 1 ‘Coin’ per turn.
-	States can only attack nearby tiles (or tiles nearby tiles they are already attacking).
-	A state with no land is defeated, the state that conquers all lands wins the game.
  
### Coin
- ‘Coin’ represents ‘Capital’ in the game
- Each state has a certain amount of Coin it can use per turn
- Income: Each turn, states earn 1 Coin per tile under their control and roughly 2 Coins per state institution they have created. Appear in green in the ‘Funds’ menu.
- Expenses: Soldiers earn wages each turn, costing 1 Coin for every 3 soldiers each turn. Appear in red in the ‘Funds’ menu.
- Funds: The available funds at each turn represent the states income -  expenses at the end of the previous turn, plus any unused funds and loot. Appear in white in the ‘Funds’ menu.
- If a state’s income (+ remaining funds) falls below its expenses at any turn, its ‘unpaid’ soldiers will desert.

### Institutions
-	State institutions represent ‘State-building’ in the game.
-	Cost 9 Coins to build.
-	Earn 2 Coins per institution each turn unless there are more institutions than tiles (in which case, the yield for each institution decreases to 1 in order to make a Capital-only strategy ineffective).

### Soldiers
-	Represent states’  ‘Coercive’ capacity in the game.
-	Buying a soldier costs 1 Coin per soldier.
-	Every three soldiers the state owns will cost it 1 coin per turn. Unpaid soldiers will desert.
-	Can either defend the states existing tiles or conquer new tiles.

### Aura
- Represents culture in the game: temples, poetry, philosophy and monuments.
- Each upgrade costs 2 coins and funds a new cultural project. The player’s avatar will also get grande.
- Aura doesn't win battles or earn coin. Its purpose in the game is to show what happens when a state spends on prestige instead of preparing for war.
### Cours of Game
-	At the start of the game, the player have 12 soldiers and will need to select a coastal land to conquer.
-	Tapping on any tile will show the amount of soldiers belong to the state that owns the land and can defend it. The player can then assign soldiers to attack the land.
-	At any turn, the player can use funds to purchase Aura, institutions, or soldiers, and assign soldiers to attack any tile that is adjacent to their territory. Purchased soldiers are available for immediate use.
-	Once the player has concluded their turn, all battles are decided, income collected and wages paid.
-	Attacking weakly defended tiles will have a higher probability of success with the advantage growing fast from a coin flip chance of success for an equal sized force, to a 90% probability of winning the battle for an attacking force that is twice the size of its rival.
-	In each battle the loser loses every soldier committed there. The winner loses as many soldiers as the loser had.
-	The player will also need to defend their own tiles using any soldiers they have which were not assigned to a battle. The fewer soldiers they leave for defense, the higher the probability that an enemy state will conquer tiles they own.
-	Lands that get cut off from the main territory will become independent.
-	Once a state conquers the last tile of its rival, it will also receive any funds the state owned as ‘loot’.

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

## Credits and licences

Code: MIT (see `LICENSE`). Fonts embedded in the page: MedievalSharp and EB Garamond, both under the SIL Open Font License 1.1.

Created by Itay Machtei.
