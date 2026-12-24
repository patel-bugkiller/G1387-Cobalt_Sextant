# G1387: Cobalt Sextant

A 2D physics puzzle game set inside deep-crust cobalt mines. Align cobalt-alloy horizon mirrors, chart safe sea lanes between moving shoals, and balance supply throughput across dual output chutes while compensating for magnetic ore tremors.

## Technologies Used
- HTML5 & HTML5 Canvas 2D API
- CSS3
- Vanilla JavaScript (ES6+ OOP, `requestAnimationFrame`, delta-time physics)
- Zero external frameworks or build tools; runs directly via `file://`

## Project Structure
```
G1387 Cobalt_Sextant/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    ├── Collision.js
    ├── Physics.js
    ├── Input.js
    ├── Mirror.js
    ├── Sextant.js
    ├── Shoal.js
    ├── OutputChute.js
    ├── MagneticTremor.js
    ├── LevelManager.js
    ├── Renderer.js
    ├── UI.js
    ├── Game.js
    └── main.js
```

## How to Launch
Open `index.html` directly in any modern desktop web browser (Chrome, Edge, Firefox).

## Controls
- **Mouse:** Click a mirror to select it; drag to rotate.
- **A / D:** Rotate selected mirror counterclockwise / clockwise.
- **Left / Right Arrow:** Fine mirror rotation.
- **Tab:** Switch between Mirror A and Mirror B.
- **Space:** Lock / unlock an aligned mirror.
- **R:** Restart current level.
- **Escape:** Pause / Resume.

## Levels & Mechanics
- **Level 1 — The First Bearing:** Introductory level with no timer and no magnetic tremors. Learn vector mirror reflection, moving shoal timing, and dual-chute balancing (target: 70 each). Completing Level 1 unlocks Level 2.
- **Level 2 — The Magnetic Divide:** High-pressure finale with tighter mirror tolerances, faster multi-pattern shoals, periodic magnetic ore tremors that induce angular drift, and a 120-second countdown timer (target: 100 each).

## Win & Lose Conditions
- **Win:** Establish the navigation beam to the splitter, reach the target throughput in both Chute A and Chute B, and keep them balanced within 20 units (before time expires in Level 2).
- **Lose:** Navigation stability drops to 0% from shoal interference, either chute remains overloaded for >4 seconds, or the Level 2 timer reaches 00:00.
