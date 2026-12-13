# Neon Dash 3D

[![Play Live Demo](https://img.shields.io/badge/▶_PLAY_LIVE_DEMO-00e5ff?style=for-the-badge&logo=githubpages&logoColor=black)](https://ozancilingir.github.io/neon-dash-3d/)

A crisp, arcade-style 2.5D rhythm platformer inspired by **Geometry Dash**, built with **Three.js**, **Vite**, and **Vanilla JavaScript**. Features a deterministic **240 Hz fixed-timestep** physics engine, **7 vehicle modes**, **25 handcrafted & verified levels**, **75 Secret Coins**, **25 procedural Web Audio API soundtracks**, an **Icon Kit**, **Practice Mode**, and a full **3D Level Editor**.

---

## Features

### 7 Vehicle Modes & Gameplay Mechanics
- **Cube:** Classic jump physics with **120 ms jump buffering**, **coyote time**, and **hold-to-rejump**.
- **Ship:** Responsive upward thrust while held and smooth gravity glide when released, with nose pitch animation and thruster flame particles.
- **Wave:** Linear ±45° zig-zag movement (0° flat slide on floor/ceiling) with a forgiving hitbox and sharp angular trail.
- **UFO:** Flappy-style single-tap mid-air impulses with expanding energy pulse rings.
- **Ball:** Spinning 3D gear that flips gravity between floor and ceiling on input (with landing input buffer).
- **Robot:** Variable jump height — tap for a low hop, hold (up to ~0.36s) for a booster-assisted high jump.
- **Spider:** Instant vertical teleportation to the nearest opposing surface with a vertical teleport beam.
- **Dash Mechanic:** Press `Shift` or `Right-Click` while airborne (outside Wave mode) to freeze gravity briefly and burst forward, tracked by an energy cooldown bar.
- **Jump Orbs & Pads:** Yellow, Pink, and Blue (gravity-flip) mid-air orbs plus Normal and High jump pads.
- **Portals:** Tall curved 3D gateway portals for all 7 vehicle modes, Gravity Flip portals, and **Speed Portals** (`0.5x`, `1x`, `2x`, `3x`).

### 25 Levels, 75 Secret Coins & Unlock System
- **25 Unique Levels** (`Stereo Start` through `Geometry Legend`), each **81–106 seconds** long with vertical staircases, towers, multi-tier routes, and corridor challenges.
- **75 Secret Coins** (3 hidden/risky coins per level) saved to `localStorage`.
- **Coin Lock Progression:** Levels 15 (`10 Coins`), 18 (`18 Coins`), 21 (`28 Coins`), 23 (`38 Coins`), 24 (`48 Coins`), and 25 (`55 Coins`) unlock as you collect Secret Coins.
- **8 Parallax Background Themes:** Geometric, Factory Gears, Ancient Pyramids, Cyberpunk City, Crystal Cavern, Volcanic Mountains, Space & Planets, and Demon Eyes.
- **25 Procedural Soundtracks:** Zero external audio files — synthesized in real time via Web Audio API (`118–165 BPM`) with mode, orb, speed, coin, and explosion SFX.

### Icon Kit, Practice Mode & 3D Level Editor
- **Icon Kit:** Customize your cube with **6 patterns** (*Klasik, Gülen, Vizör, Yıldız, Çarpı, Elmas*) and **10 primary + 10 secondary colors**, persisted in `localStorage`.
- **Practice Mode:** Place 3D green diamond checkpoints (`Z` / `C`) and remove the latest checkpoint (`X`), with separate Practice Mode `%` tracking.
- **3D Level Editor (`CREATE` → `MY LEVELS`):**
  - Snap-to-grid placement across 5 categories: **Blocks**, **Spikes**, **Pads & Orbs + Secret Coin**, **Mode & Gravity Portals**, and **Speed Portals**.
  - Pan, zoom, timeline scrubber, `90°` rotation (`R`), eraser (`E` / Right-Click), and Undo/Redo (`Ctrl+Z` / `Ctrl+Y`).
  - Customize level name, color theme, background figure theme, music track (all 25 songs), BPM, and length.
  - Instant **PLAYTEST** from the editor camera position and **Base64 Export / Import** sharing.

---

## Controls

| Action | Input |
| --- | --- |
| Jump / Fly / Flip / Teleport | `Space`, `↑`, `W`, `Left-Click`, or `Tap` |
| Mid-Air Dash | `Shift` or `Right-Click` |
| Place Checkpoint (Practice Mode) | `Z` or `C` |
| Remove Last Checkpoint | `X` |
| Pause / Exit Playtest | `Esc` or `P` |
| Quick Restart | `R` |
| Mute / Unmute Audio | `M` |
| Editor: Pan / Zoom | `W A S D` / Arrow Keys / `Space + Drag` / Mouse Wheel |
| Editor: Place / Erase / Rotate | `Left-Click` / `Right-Click` or `E` / `R` |
| Editor: Undo / Redo | `Ctrl + Z` / `Ctrl + Y` |

---

## Getting Started

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Build for production
npm run build

# Verify all 25 levels headlessly with the deterministic solver
npm run verify-level
```

---

## Project Structure

```text
src/
├── main.js              # Entry point, UI state machine, Playtest & 240 Hz game loop
├── style.css            # Arcade UI, Carousel, Icon Kit & Editor styles
└── game/
    ├── constants.js     # Physics, speed multipliers, Dash & vehicle tuning
    ├── Physics.js       # Pure AABB collision, orbs, portals & spider teleport
    ├── Player.js        # Deterministic PlayerBody + 7 3D vehicle models
    ├── LevelManager.js  # Colliders, tall GD gateway portals, coins & checkpoints
    ├── SceneManager.js  # 2.5D camera, 8 parallax background themes & tiled ground
    ├── AudioManager.js  # 25 procedural Web Audio songs & SFX
    ├── Effects.js       # Trails, Wave zig-zag ribbon, shatter debris & beams
    ├── IconKit.js       # 6 cube patterns, palettes & localStorage persistence
    ├── HUD.js           # Arcade menus, 25-level Carousel, SVG difficulty faces & HUD
    ├── Input.js         # Keyboard, mouse & touch input handler
    ├── LevelEditor.js   # 3D grid editor, Base64 Export/Import & My Levels storage
    ├── AutoPilot.js     # Deterministic solver (?autoplay&level=N)
    └── levels.js        # 25 themed levels & 75 Secret Coins
```
