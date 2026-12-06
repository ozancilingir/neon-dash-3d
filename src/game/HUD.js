// HUD.js — authentic Geometry Dash arcade UI (Main Menu, Carousel Level Select with SVG faces,
// Icon Kit, Settings/Stats, Practice Mode controls, and Gameplay HUD).

import * as THREE from 'three';
import { ICON_PATTERNS, COLOR_PALETTE, renderCubeDataUrl } from './IconKit.js';

const DIFF_META = {
  easy: { label: 'KOLAY', color: '#29b6ff' },
  normal: { label: 'NORMAL', color: '#44ee22' },
  hard: { label: 'ZOR', color: '#ffe122' },
  harder: { label: 'ÇOK ZOR', color: '#ff5522' },
  insane: { label: 'ÇILGIN', color: '#e622ff' },
  demon: { label: 'DEMON', color: '#ff1a40' },
};

/** Crisp vector SVG Geometry Dash difficulty face icon. */
export function difficultyFaceSVG(diff) {
  const m = DIFF_META[diff] || DIFF_META.normal;
  const horns =
    diff === 'demon'
      ? `<polygon points="10,20 18,4 28,16" fill="#ff1a40" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>
         <polygon points="54,20 46,4 36,16" fill="#ff1a40" stroke="#000" stroke-width="3.5" stroke-linejoin="round"/>`
      : '';
  let eyes = '';
  let mouth = '';
  if (diff === 'easy') {
    eyes = `<circle cx="23" cy="28" r="4.5" fill="#000"/><circle cx="41" cy="28" r="4.5" fill="#000"/>
            <circle cx="21.5" cy="26.5" r="1.5" fill="#fff"/><circle cx="39.5" cy="26.5" r="1.5" fill="#fff"/>`;
    mouth = `<path d="M20 40 Q32 51 44 40" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/>`;
  } else if (diff === 'normal') {
    eyes = `<circle cx="23" cy="28" r="4.5" fill="#000"/><circle cx="41" cy="28" r="4.5" fill="#000"/>`;
    mouth = `<path d="M21 41 Q32 48 43 41" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/>`;
  } else if (diff === 'hard') {
    eyes = `<rect x="18" y="25" width="9" height="6" rx="2" fill="#000"/><rect x="37" y="25" width="9" height="6" rx="2" fill="#000"/>
            <line x1="16" y1="22" x2="28" y2="24" stroke="#000" stroke-width="3.5" stroke-linecap="round"/>
            <line x1="48" y1="22" x2="36" y2="24" stroke="#000" stroke-width="3.5" stroke-linecap="round"/>`;
    mouth = `<line x1="22" y1="43" x2="42" y2="43" stroke="#000" stroke-width="4" stroke-linecap="round"/>`;
  } else if (diff === 'harder') {
    eyes = `<circle cx="23" cy="30" r="4" fill="#000"/><circle cx="41" cy="30" r="4" fill="#000"/>
            <line x1="16" y1="21" x2="29" y2="26" stroke="#000" stroke-width="4" stroke-linecap="round"/>
            <line x1="48" y1="21" x2="35" y2="26" stroke="#000" stroke-width="4" stroke-linecap="round"/>`;
    mouth = `<path d="M21 46 Q32 38 43 46" fill="none" stroke="#000" stroke-width="4" stroke-linecap="round"/>`;
  } else if (diff === 'insane') {
    eyes = `<polygon points="16,23 29,28 19,33" fill="#000"/><polygon points="48,23 35,28 45,33" fill="#000"/>`;
    mouth = `<path d="M19 46 Q32 37 45 46 L42 49 Q32 43 22 49 Z" fill="#fff" stroke="#000" stroke-width="3" stroke-linejoin="round"/>`;
  } else {
    // Demon
    eyes = `<polygon points="15,24 29,29 19,34" fill="#ffe122" stroke="#000" stroke-width="2.5"/>
            <polygon points="49,24 35,29 45,34" fill="#ffe122" stroke="#000" stroke-width="2.5"/>`;
    mouth = `<path d="M18 45 Q32 37 46 45 L43 50 L38 46 L32 51 L26 46 L21 50 Z" fill="#fff" stroke="#000" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  return `<svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
    ${horns}
    <circle cx="32" cy="34" r="24" fill="${m.color}" stroke="#000" stroke-width="4.5"/>
    <path d="M16 20 A20 20 0 0 1 46 18" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
    ${eyes}
    ${mouth}
  </svg>`;
}

export class HUD {
  constructor(scene) {
    this.el = {
      hud: document.getElementById('hud'),
      attempt: document.getElementById('attempt-count'),
      modeBadge: document.getElementById('mode-badge'),
      speedBadge: document.getElementById('speed-badge'),
      hudCoins: document.getElementById('hud-coins'),
      fill: document.getElementById('progress-fill'),
      pct: document.getElementById('progress-pct'),
      best: document.getElementById('best-pct'),
      bestMarker: document.getElementById('best-marker'),
      overlay: document.getElementById('overlay'),
      flash: document.getElementById('flash'),
      mute: document.getElementById('mute-btn'),
      pauseBtn: document.getElementById('pause-btn'),
      fps: document.getElementById('fps'),
      dashBar: document.getElementById('dash-bar'),
      dashFill: document.getElementById('dash-fill'),
      practiceControls: document.getElementById('practice-controls'),
      cpAddBtn: document.getElementById('cp-add-btn'),
      cpDelBtn: document.getElementById('cp-del-btn'),
      cpCount: document.getElementById('cp-count'),
    };
    this.lastPct = -1;
    this._banner(scene);
  }

  _banner(scene) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 256;
    this.ctx2d = this.canvas.getContext('2d');
    this.texture = new THREE.CanvasTexture(this.canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, depthWrite: false });
    this.bannerMesh = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.5), mat);
    this.bannerMesh.position.set(8.5, 4.5, -1.2);
    scene.add(this.bannerMesh);
  }

  _drawBanner(text) {
    const g = this.ctx2d;
    g.clearRect(0, 0, 1024, 256);
    g.font = '900 132px "Bungee", "Impact", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.lineWidth = 22;
    g.strokeStyle = '#000000';
    g.strokeText(text, 512, 134);
    g.fillStyle = '#ffffff';
    g.fillText(text, 512, 134);
    this.texture.needsUpdate = true;
  }

  setHudVisible(v) {
    this.el.hud.classList.toggle('hidden', !v);
    this.bannerMesh.visible = v;
  }

  setMode(isPractice) {
    this.el.modeBadge.classList.toggle('practice', isPractice);
    this.el.fill.classList.toggle('practice', isPractice);
    this.el.practiceControls.classList.toggle('hidden', !isPractice);
  }

  setVehicleMode(mode, speedMult = 1) {
    if (this.el.modeBadge) {
      this.el.modeBadge.textContent = (mode || 'cube').toUpperCase();
    }
    if (this.el.speedBadge) {
      if (speedMult !== 1) {
        this.el.speedBadge.classList.remove('hidden');
        this.el.speedBadge.textContent = `${speedMult}x`;
      } else {
        this.el.speedBadge.classList.add('hidden');
      }
    }
  }

  setHudCoins(mask = 0) {
    if (!this.el.hudCoins) return;
    this.el.hudCoins.querySelectorAll('.coin-dot').forEach((el) => {
      const slot = Number(el.dataset.coin);
      el.classList.toggle('collected', (mask & (1 << slot)) !== 0);
    });
  }

  setCheckpointCount(n) {
    if (this.el.cpCount) this.el.cpCount.textContent = `${n} ◆`;
  }

  setAttempt(n) {
    this.el.attempt.textContent = n;
    this._drawBanner(`ATTEMPT ${n}`);
    this.el.attempt.parentElement.classList.remove('bump');
    void this.el.attempt.parentElement.offsetWidth;
    this.el.attempt.parentElement.classList.add('bump');
  }

  setProgress(p) {
    const clamped = Math.max(0, Math.min(1, p));
    const pct = Math.floor(clamped * 100);
    this.el.fill.style.transform = `scaleX(${clamped})`;
    if (pct !== this.lastPct) {
      this.el.pct.textContent = `${pct}%`;
      this.lastPct = pct;
    }
  }

  setBest(p) {
    const pct = Math.floor(Math.max(0, Math.min(1, p)) * 100);
    this.el.best.textContent = `${pct}%`;
    this.el.bestMarker.style.left = `${Math.min(100, pct)}%`;
    this.el.bestMarker.style.opacity = pct > 0 ? 1 : 0;
  }

  setMuted(m) {
    this.el.mute.textContent = m ? '🔇' : '🔊';
  }

  setDash(energy, active, ready) {
    if (!this.el.dashFill) return;
    this.el.dashFill.style.transform = `scaleX(${Math.max(0, Math.min(1, energy))})`;
    this.el.dashBar.classList.toggle('active', active);
    this.el.dashBar.classList.toggle('ready', ready && !active);
  }

  flash(color = 'rgba(255,255,255,0.45)') {
    const f = this.el.flash;
    f.style.background = color;
    f.classList.remove('go');
    void f.offsetWidth;
    f.classList.add('go');
  }

  setFps(v) {
    if (this.el.fps) this.el.fps.textContent = `${v} FPS`;
  }

  hideOverlay() {
    this.el.overlay.className = '';
    this.el.overlay.style.background = '';
    this.el.overlay.innerHTML = '';
  }

  // ---- Screens ------------------------------------------------------------

  showMainMenu({ iconKit, onPlay, onIconKit, onCreate, onStats }) {
    const cubeImg = renderCubeDataUrl(iconKit, 96);
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show';
    this.el.overlay.innerHTML = `
      <div class="main-menu" data-ui>
        <h1 class="logo-title">NEON <span>DASH</span> 3D</h1>
        <div class="menu-row">
          <button id="btn-icon-kit" class="gd-side-btn icon-btn" data-ui>
            <img src="${cubeImg}" width="46" height="46" alt="Icon Kit" style="border-radius:6px;box-shadow:0 3px 0 #000"/>
            <span class="btn-caption">ICON KIT</span>
          </button>

          <button id="btn-play" class="gd-big-btn" data-ui>
            <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
              <polygon points="16,10 56,32 16,54" fill="#ffe833" stroke="#000" stroke-width="5" stroke-linejoin="round"/>
            </svg>
            <span class="btn-caption">PLAY</span>
          </button>

          <button id="btn-create" class="gd-side-btn create-btn" data-ui>
            <svg width="46" height="46" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M44 10 L54 20 L24 50 L10 54 L14 40 Z" fill="#ffe833" stroke="#000" stroke-width="4.5" stroke-linejoin="round"/>
              <line x1="38" y1="16" x2="48" y2="26" stroke="#000" stroke-width="4"/>
            </svg>
            <span class="btn-caption">CREATE</span>
          </button>

          <button id="btn-stats" class="gd-side-btn stats-btn" data-ui>
            <svg width="44" height="44" viewBox="0 0 64 64" aria-hidden="true">
              <circle cx="32" cy="32" r="12" fill="#fff" stroke="#000" stroke-width="4.5"/>
              <path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6" stroke="#000" stroke-width="7" stroke-linecap="round"/>
              <path d="M32 8v8M32 48v8M8 32h8M48 32h8M15 15l6 6M43 43l6 6M49 15l-6 6M21 43l-6 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
            </svg>
            <span class="btn-caption">AYARLAR</span>
          </button>
        </div>
        <div class="menu-footer">
          <kbd>Space</kbd> / Tık: Zıpla &amp; Araçlar &nbsp;·&nbsp; <kbd>Shift</kbd> / Sağ Tık: Dash &nbsp;·&nbsp; <kbd>Z</kbd>/<kbd>X</kbd>: Practice Checkpoint
        </div>
      </div>`;
    document.getElementById('btn-play').onclick = onPlay;
    document.getElementById('btn-icon-kit').onclick = onIconKit;
    document.getElementById('btn-create').onclick = onCreate;
    document.getElementById('btn-stats').onclick = onStats;
  }

  showMyLevels({ levels, onCreateNew, onImport, onPlay, onEdit, onExport, onDelete, onBack }) {
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show dim';
    const listHtml = levels.length
      ? levels
          .map(
            (l, i) => `
          <div class="custom-row">
            <div class="custom-info">
              <b>${l.name}</b>
              <span>${l.objects.length} nesne · ${l.bpm} BPM · ${l.length} blok</span>
            </div>
            <div class="custom-btns">
              <button class="arcade-btn small green" data-play="${i}" data-ui>▶ OYNA</button>
              <button class="arcade-btn small blue" data-edit="${i}" data-ui>✎ DÜZENLE</button>
              <button class="arcade-btn small purple" data-export="${i}" data-ui>📋 KOPYALA</button>
              <button class="arcade-btn small red" data-del="${i}" data-ui>✕</button>
            </div>
          </div>`,
          )
          .join('')
      : `<div class="empty-levels">Henüz özel bölümün yok. "Yeni Bölüm Oluştur" veya "İçe Aktar" ile başla!</div>`;

    this.el.overlay.innerHTML = `
      <div class="gd-panel" data-ui>
        <div class="panel-head">
          <h2>MY LEVELS</h2>
          <button id="ml-back" class="arcade-btn small blue" data-ui>← MENÜ</button>
        </div>
        <div class="btn-row">
          <button id="ml-new" class="arcade-btn green" data-ui>+ YENİ BÖLÜM OLUŞTUR</button>
          <button id="ml-import" class="arcade-btn purple" data-ui>📥 İÇE AKTAR (BASE64)</button>
        </div>
        <div class="my-levels-list">${listHtml}</div>
      </div>`;

    document.getElementById('ml-back').onclick = onBack;
    document.getElementById('ml-new').onclick = onCreateNew;
    document.getElementById('ml-import').onclick = onImport;
    this.el.overlay.querySelectorAll('[data-play]').forEach((b) => {
      b.onclick = () => onPlay(Number(b.dataset.play));
    });
    this.el.overlay.querySelectorAll('[data-edit]').forEach((b) => {
      b.onclick = () => onEdit(Number(b.dataset.edit));
    });
    this.el.overlay.querySelectorAll('[data-export]').forEach((b) => {
      b.onclick = () => onExport(Number(b.dataset.export));
    });
    this.el.overlay.querySelectorAll('[data-del]').forEach((b) => {
      b.onclick = () => onDelete(Number(b.dataset.del));
    });
  }

  showLevelSelect({
    levels,
    index,
    progressMap,
    coinsMap = {},
    totalCoins = 0,
    onPrev,
    onNext,
    onSelectIndex,
    onStart,
    onBack,
  }) {
    const lvl = levels[index];
    const prog = progressMap[lvl.id] || { normal: 0, practice: 0 };
    const normalPct = Math.floor(prog.normal * 100);
    const practicePct = Math.floor(prog.practice * 100);
    const diffInfo = DIFF_META[lvl.difficulty] || DIFF_META.normal;
    const coinMask = coinsMap[lvl.id] || 0;
    const reqCoins = lvl.unlockCoins || 0;
    const locked = reqCoins > 0 && totalCoins < reqCoins;

    this.el.overlay.className = 'show';
    this.el.overlay.style.background = `radial-gradient(circle at 50% 35%, ${lvl.theme.bgBottom}cc, ${lvl.theme.bgTop}ee)`;
    const dots = levels
      .map((l, i) => `<button class="dot ${i === index ? 'active' : ''}" data-dot="${i}" title="${l.name}" data-ui></button>`)
      .join('');

    const coinSlots = [0, 1, 2]
      .map((s) => `<span class="card-coin-slot ${(coinMask & (1 << s)) ? 'collected' : ''}">★</span>`)
      .join('');

    const actionsHtml = locked
      ? `<div class="lock-banner">
           <div>🔒 KİLİTLİ — Requires ${reqCoins} Coins</div>
           <span>Açmak için ${reqCoins - totalCoins} Gizli Yıldız daha topla!</span>
         </div>`
      : `<div class="card-actions">
           <button id="btn-start-normal" class="arcade-btn green" data-ui>▶ OYNA (NORMAL)</button>
           <button id="btn-start-practice" class="arcade-btn blue" data-ui>◆ PRACTICE</button>
         </div>`;

    this.el.overlay.innerHTML = `
      <div class="carousel-screen" data-ui>
        <div class="screen-header">
          <button id="btn-back" class="arcade-btn small blue" data-ui>← MENÜ</button>
          <div class="screen-title">BÖLÜM SEÇ (${index + 1} / ${levels.length})</div>
          <div class="total-coins-pill">★ ${totalCoins} / ${levels.length * 3}</div>
        </div>

        <div class="carousel-stage">
          <button id="btn-prev" class="nav-arrow" aria-label="Önceki Bölüm" data-ui>&lt;</button>

          <div class="level-card" style="background: ${lvl.theme.cardBg}">
            <div class="card-top">
              <div class="card-info">
                <div class="card-num">BÖLÜM ${lvl.id}</div>
                <div class="card-name">${lvl.name}</div>
                <div class="card-sub">${lvl.subtitle}</div>
                <div class="card-meta">
                  <span class="pill stars">★ ${lvl.stars} YILDIZ</span>
                  <span class="pill">${lvl.bpm} BPM</span>
                </div>
                <div class="card-coins">${coinSlots}</div>
              </div>
              <div class="diff-badge">
                ${difficultyFaceSVG(lvl.difficulty)}
                <span class="diff-label">${diffInfo.label}</span>
              </div>
            </div>

            <div class="card-bars">
              <div class="bar-row">
                <div class="bar-head"><span>NORMAL MODE</span><span>${normalPct}%</span></div>
                <div class="bar-track"><div class="bar-fill normal" style="width:${normalPct}%"></div></div>
              </div>
              <div class="bar-row">
                <div class="bar-head"><span>PRACTICE MODE</span><span>${practicePct}%</span></div>
                <div class="bar-track"><div class="bar-fill practice" style="width:${practicePct}%"></div></div>
              </div>
            </div>

            ${actionsHtml}
          </div>

          <button id="btn-next" class="nav-arrow" aria-label="Sonraki Bölüm" data-ui>&gt;</button>
        </div>

        <div class="carousel-dots">${dots}</div>
      </div>`;

    document.getElementById('btn-back').onclick = onBack;
    document.getElementById('btn-prev').onclick = onPrev;
    document.getElementById('btn-next').onclick = onNext;
    if (!locked) {
      document.getElementById('btn-start-normal').onclick = () => onStart(false);
      document.getElementById('btn-start-practice').onclick = () => onStart(true);
    }
    this.el.overlay.querySelectorAll('[data-dot]').forEach((btn) => {
      btn.onclick = () => onSelectIndex(Number(btn.dataset.dot));
    });
  }

  showIconKit({ kit, onChange, onBack }) {
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show dim';
    const previewUrl = renderCubeDataUrl(kit, 192);
    const patternsHtml = ICON_PATTERNS.map((p) => {
      const url = renderCubeDataUrl({ ...kit, pattern: p.id }, 96);
      return `<button class="pattern-item ${kit.pattern === p.id ? 'active' : ''}" data-pattern="${p.id}" data-ui>
        <img src="${url}" alt="${p.label}"/>
        <span>${p.label}</span>
      </button>`;
    }).join('');
    const primaryHtml = COLOR_PALETTE.map(
      (c) => `<button class="swatch ${kit.primary === c ? 'active' : ''}" style="background:${c}" data-primary="${c}" data-ui></button>`,
    ).join('');
    const secondaryHtml = COLOR_PALETTE.map(
      (c) => `<button class="swatch ${kit.secondary === c ? 'active' : ''}" style="background:${c}" data-secondary="${c}" data-ui></button>`,
    ).join('');

    this.el.overlay.innerHTML = `
      <div class="gd-panel" data-ui>
        <div class="panel-head">
          <h2>ICON KIT</h2>
          <button id="btn-kit-back" class="arcade-btn small blue" data-ui>← GERİ</button>
        </div>
        <div class="kit-preview-wrap">
          <img class="kit-preview" src="${previewUrl}" alt="Seçili Küp"/>
        </div>
        <div>
          <div class="kit-section-label">KÜP DESENİ (6 DESEN)</div>
          <div class="pattern-grid">${patternsHtml}</div>
        </div>
        <div>
          <div class="kit-section-label">ANA RENK</div>
          <div class="swatch-row">${primaryHtml}</div>
        </div>
        <div>
          <div class="kit-section-label">İKİNCİL RENK</div>
          <div class="swatch-row">${secondaryHtml}</div>
        </div>
      </div>`;

    document.getElementById('btn-kit-back').onclick = onBack;
    this.el.overlay.querySelectorAll('[data-pattern]').forEach((b) => {
      b.onclick = () => onChange({ ...kit, pattern: b.dataset.pattern });
    });
    this.el.overlay.querySelectorAll('[data-primary]').forEach((b) => {
      b.onclick = () => onChange({ ...kit, primary: b.dataset.primary });
    });
    this.el.overlay.querySelectorAll('[data-secondary]').forEach((b) => {
      b.onclick = () => onChange({ ...kit, secondary: b.dataset.secondary });
    });
  }

  showStats({ stats, muted, onToggleMute, onResetProgress, onBack }) {
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show dim';
    this.el.overlay.innerHTML = `
      <div class="gd-panel" data-ui>
        <div class="panel-head">
          <h2>AYARLAR &amp; İSTATİSTİK</h2>
          <button id="btn-stats-back" class="arcade-btn small blue" data-ui>← GERİ</button>
        </div>
        <div class="stats-grid">
          <div class="stat-box"><b>${stats.completed} / ${stats.totalLevels}</b><span>Tamamlanan</span></div>
          <div class="stat-box"><b>${stats.attempts}</b><span>Toplam Deneme</span></div>
          <div class="stat-box"><b>${stats.jumps}</b><span>Toplam Zıplama</span></div>
        </div>
        <div class="controls-list">
          <div><kbd>Space</kbd> / <kbd>↑</kbd> / <kbd>W</kbd> / Sol Tık — Zıpla (basılı tutunca otomatik tekrar zıplar)</div>
          <div><kbd>Shift</kbd> / Sağ Tık — Havada Dash (yerçekimini dondurup ileri atıl)</div>
          <div><kbd>Z</kbd> veya <kbd>C</kbd> — Practice Mode yeşil elmas checkpoint koy</div>
          <div><kbd>X</kbd> — Son checkpoint'i sil &nbsp;·&nbsp; <kbd>Esc</kbd> Duraklat &nbsp;·&nbsp; <kbd>R</kbd> Sıfırla</div>
        </div>
        <div class="btn-row">
          <button id="btn-stats-mute" class="arcade-btn ${muted ? 'red' : 'green'}" data-ui>${muted ? '🔇 SES KAPALI' : '🔊 SES AÇIK'}</button>
          <button id="btn-reset-all" class="arcade-btn red" data-ui>İLERLEMEYİ SIFIRLA</button>
        </div>
      </div>`;
    document.getElementById('btn-stats-back').onclick = onBack;
    document.getElementById('btn-stats-mute').onclick = onToggleMute;
    document.getElementById('btn-reset-all').onclick = onResetProgress;
  }

  showPause({ levelName, isPractice, onResume, onRestart, onToggleMode, onLevelSelect, onMainMenu }) {
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show dim';
    this.el.overlay.innerHTML = `
      <div class="gd-panel small" data-ui>
        <div class="panel-head">
          <h2>DURAKLATILDI</h2>
          <span class="pill">${levelName}</span>
        </div>
        <div class="btn-stack">
          <button id="p-resume" class="arcade-btn green" data-ui>▶ DEVAM ET</button>
          <button id="p-restart" class="arcade-btn yellow" data-ui>↻ YENİDEN BAŞLA</button>
          <button id="p-mode" class="arcade-btn blue" data-ui>${isPractice ? 'NORMAL MODA GEÇ' : '◆ PRACTICE MODA GEÇ'}</button>
          <button id="p-levels" class="arcade-btn purple" data-ui>BÖLÜM SEÇ</button>
          <button id="p-menu" class="arcade-btn orange" data-ui>ANA MENÜ</button>
        </div>
      </div>`;
    document.getElementById('p-resume').onclick = onResume;
    document.getElementById('p-restart').onclick = onRestart;
    document.getElementById('p-mode').onclick = onToggleMode;
    document.getElementById('p-levels').onclick = onLevelSelect;
    document.getElementById('p-menu').onclick = onMainMenu;
  }

  showComplete({ level, isPractice, attempts, jumps, timeSec, hasNext, onNext, onReplay, onLevelSelect }) {
    this.el.overlay.style.background = '';
    this.el.overlay.className = 'show dim';
    this.el.overlay.innerHTML = `
      <div class="gd-panel small" data-ui>
        <div class="panel-head" style="justify-content:center;flex-direction:column;gap:6px">
          <h2>${isPractice ? 'PRACTICE COMPLETE!' : 'LEVEL COMPLETE!'}</h2>
          <span class="pill">${level.id}. ${level.name}</span>
        </div>
        <div class="stats-grid">
          <div class="stat-box"><b>${attempts}</b><span>Deneme</span></div>
          <div class="stat-box"><b>${jumps}</b><span>Zıplama</span></div>
          <div class="stat-box"><b>${timeSec.toFixed(1)}s</b><span>Süre</span></div>
        </div>
        <div class="btn-stack">
          ${hasNext ? '<button id="c-next" class="arcade-btn green" data-ui>SONRAKİ BÖLÜM ▶</button>' : ''}
          <button id="c-replay" class="arcade-btn yellow" data-ui>↻ TEKRAR OYNA</button>
          <button id="c-levels" class="arcade-btn blue" data-ui>BÖLÜM SEÇ</button>
        </div>
      </div>`;
    if (hasNext) document.getElementById('c-next').onclick = onNext;
    document.getElementById('c-replay').onclick = onReplay;
    document.getElementById('c-levels').onclick = onLevelSelect;
  }
}
