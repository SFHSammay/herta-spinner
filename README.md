# Herta Money Maker

A fan-made browser mini-game where you move a spinning Herta sprite to catch valuable items, avoid trash, and build the highest score before time runs out.

## Table of Contents

- [Introduction](#introduction)
- [Project Overview](#project-overview)
- [Features](#features)
- [Screenshots](#screenshots)
- [Controls](#controls)
- [Tech Stack](#tech-stack)
- [Running the Game](#running-the-game)
- [Assets and Disclaimer](#assets-and-disclaimer)

## Introduction

Herta Money Maker is a small arcade-style catching game built for the browser. The game uses canvas rendering, sprite animation, sound effects, and simple input controls to create a fast, playful fan-game experience.

## Project Overview

The player controls a spinning character at the bottom of the canvas while different items fall from above. Catching useful items increases the score, while catching trash lowers it. The game ends when the timer reaches zero or when the player quits.

## Features

- Canvas-based gameplay
- Keyboard and mouse controls
- Animated sprite frames
- Falling items with different score values
- Score, timer, and item-count tracking
- Sound effects and background music
- Game-over and restart screen

## Screenshots

### Main Menu

<p align="center">
  <img src="screenshots/mainMenu.png" alt="Main menu" width="50%">
</p>

### Gameplay

<p align="center">
  <img src="screenshots/gamePlay.png" alt="Gameplay" width="50%">
</p>

### Game Over Screens

<p align="center">
  <img src="screenshots/endingScreen_1.png" alt="Game over screen 1" width="45%">
  <img src="screenshots/endingScreen_2.png" alt="Game over screen 2" width="45%">
</p>

## Controls

- `A` / `Left Arrow`: Move left
- `D` / `Right Arrow`: Move right
- Mouse drag: Move left or right
- `Q`: Quit game
- `1`: Increase spin speed
- `2`: Decrease spin speed
- `3`: Increase character size
- `4`: Decrease character size
- `5`: Use sound set 1
- `6`: Use sound set 2

## Tech Stack

- HTML
- CSS
- JavaScript
- HTML Canvas

## Running the Game

Open `index.html` in a browser.

No installation or build step is required. The full gameplay version requires local image and sound assets; see [ASSETS.md](ASSETS.md) for the expected files.

## Assets and Disclaimer

This is a fan-made project. I do not own the characters, music, sound effects, or original game-related assets shown in the screenshots or referenced by the source code.

Background image credit: `@teykio`

The public repository includes source code and screenshots, but excludes the full local image and sound asset folders.
