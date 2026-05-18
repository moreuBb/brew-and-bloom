# Brew & Bloom

**Brew & Bloom** is a cozy browser game styled as an old alchemical grimoire. The player opens a magical book, chooses potion recipes, adds ingredients to the cauldron, stirs the mixture, brews potions, earns coins, and buys new ingredients to unlock more advanced recipes.

## Live Demo

[Play Brew & Bloom on GitHub Pages](https://moreubb.github.io/brew-and-bloom/)

## How to Play

1. Open the game and enter your apprentice name.
2. Click **Start Game** to open the grimoire.
3. In the **Recipe Book**, choose an available potion.
4. Read the recipe that appears on the page.
5. Open the **Ingredients** drawer and add the required ingredients to the cauldron.
6. Hold the **Hold to stir** button until the stirring action is complete.
7. Click **Brew**.
8. If the combination is correct, you receive a finished potion and earn coins.
9. If the combination is wrong, the cauldron creates a spoiled potion.
10. Use coins in the **Shop** to buy more ingredients.
11. New ingredients allow you to brew more valuable potions.
12. Check the **Journal** to see your coins, successful brews, unlocked recipes, and progress.

## Game Features

- Start screen styled as a closed magical grimoire.
- Main game screen styled as an open alchemy book.
- Recipe Book with unlocked and locked potions.
- Animated recipe writing effect.
- Ingredient drawer with item quantities.
- Shop with search, affordability filter, and ingredient purchases.
- Cauldron brewing system with correct and incorrect combinations.
- Hold-to-stir interaction before brewing.
- Canvas effects for cauldron liquid and bubbles.
- SVG decorations and alchemical symbols.
- Sound effects for clicks, writing, successful potions, failed potions, and background music.
- Local progress saving with `localStorage`.
- Browser history support for grimoire sections.
- Online/offline status indicator.
- Responsive layout for desktop, smaller screens, and mobile devices.

## Potions

| Potion | Ingredients | Reward |
| --- | --- | --- |
| Healing Draught | Moonleaf + Silver Dew | 15 coins |
| Sunfire Tonic | Sun root + Dragon Pepper | 20 coins |
| Dream Mist | Mushroom + Silver Dew | 35 coins |
| Crystal Clarity | Crystal Dust + Moonleaf | 45 coins |

## Ingredients

| Ingredient | Starting Amount | Shop Price |
| --- | ---: | ---: |
| Moonleaf | 12 | 5 coins |
| Silver Dew | 20 | 6 coins |
| Sun root | 8 | 8 coins |
| Dragon Pepper | 5 | 10 coins |
| Mushroom | 0 | 30 coins |
| Crystal Dust | 0 | 45 coins |

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Canvas API
- SVG
- Audio API
- Drag and Drop API
- History API
- Web Components
- LocalStorage
- Media Queries
- Native CSS Nesting

## Project Structure

```text
brew-and-bloom/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── main.js
├── assets/
│   ├── audio/
│   ├── backgrounds/
│   ├── fonts/
│   ├── images/
│   │   ├── ingredients/
│   │   └── potions/
│   └── svg/
└── README.md
```

## Running Locally

The project does not require installation or a build step.

1. Download or clone the repository.
2. Open `index.html` in a browser.

For the most reliable audio and asset behavior, run the project through a local server:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Author

Created as a semester project for a web development course.
