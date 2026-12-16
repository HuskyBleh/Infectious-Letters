# AI Prompts
These are all of the AI prompts used to generate and modify this game, using Antigravity.

### 2026 Dec.16th 0.0.3:
I need the game to be played using only keyboard inputs, no mouse cursor. You are only allowed to modify the scr folder (source code) and index.html (if you need to, but I don't think you will). You are not allowed to change the README.md file, or any other files. You may add additional files if you need to (although I don't think you will need to).

In the main menu, introduce an option to change between mouse controls and keyboard controls. The mouse should still be available even when selecting keyboard controls, to press certain buttons like in-game sound and settings, or exiting the game. Since there are up to four players, in the start menu, people should be able to choose a different input option for each player (keyboard only / mouse and keyboard).

Game Play:
When playing with only the keyboard, the player would be able to navigate through the letter board using directional keys, such as WASD or arrow keys. I will give you specific key mappings in just a bit. Navigating using the keyboard should not give a sound. When selecting a tile or anything else, there should be a rectangular (or square) outline around the selected item. The color of this outline would have the same color as the color of the player. Players get a select button, which basically acts like mouse left click in the current game. Players also get a key for switching between the letter pool and the main grid. When in the letter pool, players still use directional keys to navigate between letters. After selecting a letter, directional keys would be used to select a player. If they select a different player from themselves, then press select, it will infect that player (so similar to dragging a letter to another player). If they press select when selecting themselves (default), they will unselect the letter. After selecting a letter, if they press the button that switches between the letter pool and board, they will navigate to the board, and be able to place the letter by pressing select. When they are in the letter board, selecting a letter (already on the board) would select the letter, and pressing select again on a different position will place it in that new position. They can also move the letter from the board to the pool like this. To access the "clear board" button, they press "up" (direction keys) to navigate to that section, and select to press the clear board button. When in this section, pressing "down" (direction keys) would move them back to the letter pool.

Key Mappings:
Each player should have a different set of keys mapped to them. The following keys apply keyboard only control mode. When using mouse + keyboard, the player would use the same list of defensive QTEs from below, but everything else would be controlled by a mouse. The AI should also use the control scheme that they are assigned in the main menu.

Player 1
Navigating the letter board: W, A, S, D
Defensive QTEs: 1, 2, 3
Switching between letter pool and letter board: V
Select: Space Bar

Player 2
Navigating the letter board: Q, E, Z, C
Defensive QTEs: 4, 5, 6
Switching between letter pool and letter board: B
Select: X

Player 3
Navigating the letter board: R, T, Y, U
Defensive QTEs: I, O, P
Switching between letter pool and letter board: N
Select: 7

Player 4
Navigating the letter board: F, G, H, J
Defensive QTEs: 8, 9, 0
Switching between letter pool and letter board: M
Select: K

Only player 1 is meant to be played on a keyboard. Players 2-4 will be played using another API, which maps keys to other actions. You don't have to worry about that.

That is it for now.

### 2026 Dec.16th 0.0.4:
Perfect, it works great. Now I want you to make the AI run at about half the speed. Right now the AI is too much better than a human. There should be a setting in the menu that changes the AI speed. There should be three levels. 1) Easy (~25% of current), 2) Normal (~50% of current), and 3) Hard (current speed).