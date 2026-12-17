# AI Prompts
These are all of the AI prompts used to generate and modify this game, using Antigravity.


### 2026 Dec.4th v0.0.1: -- Logan
Game Title: Infectious Letters

This would be a multiplayer game inspired by the game "Bananagrams".
There are up to four players on the screen.
Each player has a set of letters that they must arrange into an anagram and create words.
The first player to have a fully completed anagram with no letter remaining wins.
Every time a player successfully spells a word, they need to discard one letter by dragging it to another player. This discarded letter will then drop down to that player and try to "infect" them, adding the letter to their pool.
Players can avoid receiving letters by doing a sequence of quick time event (QTE) moves shown at the top of their section of the screen, with a time limit.
Players get a short protection period after being infected to avoid being constantly targeted.
Each player would get their own mouse cursor.

This should be a 2D pixel art style game.

There would be no keyboard controls, other than maybe menu selection.

I want a fast HTML web prototype.


### 2026 Dec.7th v0.0.2: -- Logan
I want you to make some changes to this game. Do not run the game, give me instructions on how to run it, and I'll run it manually. I want to keep running the game through python3 as an HTML game. 1- When infected by another player, they should use keyboard keys to dodge the letter, instead of clicking with the mouse. Player one should use Q, A, Z player two should use W, S, X player three should use E, D, C, and player four should use R, F, V. The order of the keyboard actions should still be randomized, but there should be four actions rather than three (so one key would repeat).

2- After being infected by a letter, regardless of whether or not I was infected, I should receive a 3, 4, or 5 second protection period, of which I cannot be infected again. This should be adjustable in the start menu.

3- Players shouldn't be able to win when they are in the process of being infected by a letter. If they have completed the word puzzle, they should be required to complete the list of keyboard actions before they can win.

4- Players should get more letters in total. I think right now each players gets about 10 letters? They should get 20 letters at the start instead.

That's all the changes I want for now.


### 2026 Dec.16th v0.0.3: -- Logan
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

### 2026 Dec.16th v0.0.4: -- Logan
Perfect, it works great. Now I want you to make the AI run at about half the speed. Right now the AI is too much better than a human. There should be a setting in the menu that changes the AI speed. There should be three levels. 1) Easy (~25% of current), 2) Normal (~50% of current), and 3) Hard (current speed).

### 2026 Dec.17th v0.0.5: -- Kevin
Add the option to select the number of bots in the game, from 0 to (number of players)-1. This should be presented below the "Players On Screen" selection with a button for each option, showing only the options which are available based on the value chosen for the number of players on screen (E.g. showing buttons for 0, 1, and 2 if 3P is selected). The selection for the number of bots should not change when selecting another option for "Players On Screen", unless the number of bots is higher, in which case it should be set to (number of players)-1. The default option should be 0 bots.

The bots should be assigned the highest player numbers, with each of the players not controlled by bots being controlled with their assigned keyboard inputs.

### 2026 Dec.17th v0.0.5: -- Kevin
Convert the full game implementation into a Windows executable, storing it alongside the current implementation.