<div align="center">

# ⚡ Neon Dash 3D

**A crisp, 240 Hz 2.5D rhythm platformer inspired by Geometry Dash — built from scratch with Three.js, Web Audio API, 7 vehicle modes, 25 handcrafted levels, and a full 3D Level Editor.**

<br />

<a href="https://ozancilingir.github.io/neon-dash-3d/" target="_blank">
  <img src="https://img.shields.io/badge/▶%20PLAY%20LIVE%20DEMO-2bc210?style=for-the-badge&logoColor=white" alt="Play Live Demo" height="40" />
</a>

<br /><br />

![Three.js](https://img.shields.io/badge/Three.js-000000?style=flat-square&logo=threedotjs&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Vanilla JS](https://img.shields.io/badge/Vanilla%20JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Web Audio API](https://img.shields.io/badge/Web%20Audio%20API-FF4FD8?style=flat-square&logo=audiomack&logoColor=white)
![Languages](https://img.shields.io/badge/Languages-EN%20%7C%20TR%20%7C%20DE-18B8FF?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-44EE22?style=flat-square)

<br />

<img src="./docs/screenshots/main-menu.png" alt="Neon Dash 3D Main Menu" width="100%" />

</div>

---

## 📸 Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./docs/screenshots/gameplay.png" alt="2.5D Gameplay" width="100%" />
      <br />
      <sub><b>2.5D Arcade Gameplay</b> — Crisp geometric obstacles, 240 Hz fixed-timestep physics, trails, and mid-air Dash bar</sub>
    </td>
    <td align="center" width="50%">
      <img src="./docs/screenshots/level-select.png" alt="25-Level Carousel" width="100%" />
      <br />
      <sub><b>25-Level Carousel</b> — Dynamic theme transitions, SVG difficulty faces, 75 Secret Coins, and Normal/Practice progress bars</sub>
    </td>
  </tr>
  <tr>
    <td align="center" colspan="2">
      <img src="./docs/screenshots/level-editor.png" alt="3D Level Editor" width="82%" />
      <br />
      <sub><b>3D Grid Level Editor</b> — Snap-to-grid placement, 5 object categories, 8 parallax backgrounds, 25 tracks, instant Playtest &amp; Base64 Export/Import</sub>
    </td>
  </tr>
</table>

---

## ✨ Features

- 🚀 **7 Vehicle Modes:** Switch seamlessly through tall 3D gateway portals between **Cube**, **Ship**, **Wave**, **UFO**, **Ball**, **Robot**, and **Spider** — plus a mid-air **Dash** ability (`Shift` / Right-Click), **Jump Orbs** (Yellow, Pink, Blue), **Speed Portals** (`0.5x`–`3x`), and **Gravity Flip Portals**.
- 🏆 **25 Handcrafted Levels & 75 Secret Coins:** Long vertical courses (`81–106s` each) ranging from *Stereo Start* (Easy) to *Geometry Legend* (Demon Finale featuring all 7 modes), with 3 Secret Coins per level and coin-based unlock progression (Levels 15, 18, 21, 23, 24, 25).
- 🎵 **25 Procedural Soundtracks (Zero Audio Files):** Every level has its own synthesized Electronic / Chiptune / Synthwave / Dubstep track (`118–165 BPM`) and full procedural SFX powered entirely by the **Web Audio API**.
- 🛠️ **3D Level Editor & My Levels:** Build custom levels on a 3D snap-to-grid canvas with Blocks, Spikes, Pads, Orbs, Secret Coins, all 7 Mode Portals, Gravity & Speed Portals, 8 parallax background themes, 25 selectable songs, Undo/Redo, instant **Playtest**, and **Base64 Export / Import**.
- 🎨 **Icon Kit & Practice Mode:** Customize your icon with **6 cube patterns** and **10 primary + 10 secondary colors** (`localStorage`), and master tough sections with Practice Mode's 3D green diamond checkpoints (`Z`/`C` to place, `X` to remove).
- 🌍 **Multi-Language Support (`EN` / `TR` / `DE`):** Instant live language switching between **English** (default), **Türkçe**, and **Deutsch** right from the Settings menu with persistent `localStorage` preference.

---

## 🎮 Controls

| Action | Input |
| :--- | :--- |
| **Jump / Fly / Flip / Teleport** | `Space`, `↑`, `W`, `Left-Click`, or `Tap` |
| **Mid-Air Dash** | `Shift` or `Right-Click` |
| **Place Checkpoint (Practice Mode)** | `Z` or `C` |
| **Remove Last Checkpoint** | `X` |
| **Pause / Exit Playtest** | `Esc` or `P` |
| **Quick Restart** | `R` |
| **Mute / Unmute Audio** | `M` |
| **Level Editor: Pan & Zoom** | `W A S D` / Arrow Keys / `Space + Drag` / Mouse Wheel |
| **Level Editor: Place / Erase / Rotate** | `Left-Click` / `Right-Click` (or `E`) / `R` |
| **Level Editor: Undo / Redo** | `Ctrl + Z` / `Ctrl + Y` |

---

## 🧰 Tech Stack

- **Rendering:** [Three.js](https://threejs.org/) (2.5D perspective, crisp MSAA, procedural shaders & 8 parallax themes)
- **Bundler:** [Vite](https://vitejs.dev/)
- **Language:** Vanilla ES2022 JavaScript (modular, zero UI frameworks)
- **Audio:** Web Audio API (25 procedural tracks & SFX)
- **CI/CD:** GitHub Actions → GitHub Pages

---

## 🚀 Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/ozancilingir/neon-dash-3d.git
cd neon-dash-3d

# 2. Install dependencies
npm install

# 3. Start the local dev server
npm run dev

# 4. Build for production
npm run build

# 5. Run the headless deterministic verifier across all 25 levels
npm run verify-level
```

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](./LICENSE) file for details.
