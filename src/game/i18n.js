// i18n.js — centralized multi-language support (English [default], Turkish, German)
// Persists the selected language in localStorage ('nd3d-lang').

const STORAGE_KEY = 'nd3d-lang';

export const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'de', label: 'Deutsch' },
];

const VALID_CODES = new Set(LANGUAGES.map((l) => l.code));

const TRANSLATIONS = {
  en: {
    // HUD
    'hud.pauseAria': 'Pause',
    'hud.soundAria': 'Sound',
    'hud.attempt': 'ATTEMPT',
    'hud.attemptBanner': 'ATTEMPT {n}',
    'hud.best': 'BEST',
    'hud.dash': 'DASH',
    'hud.dashKey': 'SHIFT / R-CLICK',
    'hud.checkpoint': '◆ CHECKPOINT',
    'hud.deleteCp': '✕ DELETE',

    // Main Menu
    'menu.iconKit': 'ICON KIT',
    'menu.play': 'PLAY',
    'menu.create': 'CREATE',
    'menu.settings': 'SETTINGS',
    'menu.footer': '<kbd>Space</kbd> / Click: Jump &amp; Vehicles &nbsp;·&nbsp; <kbd>Shift</kbd> / Right-Click: Dash &nbsp;·&nbsp; <kbd>Z</kbd>/<kbd>X</kbd>: Practice Checkpoint',

    // Level Select Carousel
    'levels.title': 'SELECT LEVEL ({cur} / {total})',
    'levels.backMenu': '← MENU',
    'levels.prevAria': 'Previous Level',
    'levels.nextAria': 'Next Level',
    'levels.levelNum': 'LEVEL {id}',
    'levels.stars': '★ {n} STARS',
    'levels.bpm': '{n} BPM',
    'levels.normalMode': 'NORMAL MODE',
    'levels.practiceMode': 'PRACTICE MODE',
    'levels.playNormal': '▶ PLAY (NORMAL)',
    'levels.playPractice': '◆ PRACTICE',
    'levels.lockedTitle': '🔒 LOCKED — Requires {req} Coins',
    'levels.lockedDesc': 'Collect {need} more Secret Coins to unlock!',

    // Difficulties
    'diff.easy': 'EASY',
    'diff.normal': 'NORMAL',
    'diff.hard': 'HARD',
    'diff.harder': 'HARDER',
    'diff.insane': 'INSANE',
    'diff.demon': 'DEMON',

    // 25 Level Subtitles
    'levelSub.1': 'Classic jumping and staircases',
    'levelSub.2': 'Jump pads and Ship flight',
    'levelSub.3': 'Orb rings and multi-tier paths',
    'levelSub.4': 'Cyberpunk skyline and Wave',
    'levelSub.5': 'Gravity portals and UFO',
    'levelSub.6': 'Ball Mode and rotating giant gears',
    'levelSub.7': 'Crystal cavern and sharp Wave',
    'levelSub.8': 'High towers with Robot Mode',
    'levelSub.9': 'Icy speed portals and Ship',
    'levelSub.10': 'UFO and Orbs in ancient pyramids',
    'levelSub.11': 'Volcanic Ship and gravity flips',
    'levelSub.12': 'Instant teleport with Spider Mode',
    'levelSub.13': 'Wave and Ball among planets',
    'levelSub.14': '2x fast Robot in the cyber city',
    'levelSub.15': 'Locked level — Unlocks with 10 Coins',
    'levelSub.16': 'UFO and Spider in deep space',
    'levelSub.17': 'Ball and Wave in crystal tunnels',
    'levelSub.18': 'Locked level — Unlocks with 18 Coins',
    'levelSub.19': 'Multi-mode under Demon eyes',
    'levelSub.20': 'High-speed Ship and Wave',
    'levelSub.21': 'Locked Demon — Unlocks with 28 Coins',
    'levelSub.22': 'Spider and Orbs in ancient spires',
    'levelSub.23': 'Locked Demon — Unlocks with 38 Coins',
    'levelSub.24': 'Locked Demon — Unlocks with 48 Coins',
    'levelSub.25': 'FINALE — All 7 Modes! (55 Coins)',

    // Icon Kit
    'kit.title': 'ICON KIT',
    'kit.back': '← BACK',
    'kit.previewAlt': 'Selected Cube',
    'kit.patternsLabel': 'CUBE PATTERN (6 PATTERNS)',
    'kit.primaryLabel': 'PRIMARY COLOR',
    'kit.secondaryLabel': 'SECONDARY COLOR',
    'kit.pattern.classic': 'Classic',
    'kit.pattern.smiley': 'Smiley',
    'kit.pattern.visor': 'Visor',
    'kit.pattern.star': 'Star',
    'kit.pattern.xcross': 'Cross',
    'kit.pattern.diamond': 'Diamond',

    // Settings & Stats
    'stats.title': 'SETTINGS &amp; STATS',
    'stats.back': '← BACK',
    'stats.language': 'LANGUAGE',
    'stats.completed': 'Completed',
    'stats.attempts': 'Total Attempts',
    'stats.jumps': 'Total Jumps',
    'stats.ctrlJump': '<kbd>Space</kbd> / <kbd>↑</kbd> / <kbd>W</kbd> / Left-Click — Jump (hold to auto-rejump)',
    'stats.ctrlDash': '<kbd>Shift</kbd> / Right-Click — Mid-air Dash (freeze gravity &amp; burst forward)',
    'stats.ctrlCp': '<kbd>Z</kbd> or <kbd>C</kbd> — Place Practice Mode green diamond checkpoint',
    'stats.ctrlOther': '<kbd>X</kbd> — Remove last checkpoint &nbsp;·&nbsp; <kbd>Esc</kbd> Pause &nbsp;·&nbsp; <kbd>R</kbd> Restart',
    'stats.soundOn': '🔊 SOUND ON',
    'stats.soundOff': '🔇 SOUND OFF',
    'stats.resetAll': 'RESET PROGRESS',

    // Pause & Complete
    'pause.title': 'PAUSED',
    'pause.resume': '▶ RESUME',
    'pause.restart': '↻ RESTART',
    'pause.toNormal': 'SWITCH TO NORMAL MODE',
    'pause.toPractice': '◆ SWITCH TO PRACTICE MODE',
    'pause.levels': 'SELECT LEVEL',
    'pause.menu': 'MAIN MENU',

    'complete.normalTitle': 'LEVEL COMPLETE!',
    'complete.practiceTitle': 'PRACTICE COMPLETE!',
    'complete.attempts': 'Attempts',
    'complete.jumps': 'Jumps',
    'complete.time': 'Time',
    'complete.next': 'NEXT LEVEL ▶',
    'complete.replay': '↻ PLAY AGAIN',
    'complete.levels': 'SELECT LEVEL',

    // My Levels
    'myLevels.title': 'MY LEVELS',
    'myLevels.back': '← MENU',
    'myLevels.createNew': '+ CREATE NEW LEVEL',
    'myLevels.importBtn': '📥 IMPORT (BASE64)',
    'myLevels.empty': 'No custom levels yet. Start with "Create New Level" or "Import"!',
    'myLevels.meta': '{objs} objects · {bpm} BPM · {len} blocks',
    'myLevels.play': '▶ PLAY',
    'myLevels.edit': '✎ EDIT',
    'myLevels.copy': '📋 COPY',
    'myLevels.defaultName': 'Level {n}',
    'myLevels.importPrompt': 'Paste Base64 level code to import:',
    'myLevels.importError': 'Invalid Base64 level code!',
    'myLevels.exportAlert': '"{name}" Base64 code copied to clipboard!',
    'myLevels.exportPrompt': 'Level Code (Base64):',

    // Background Themes
    'bg.geometric': 'Geometric Shapes',
    'bg.factory': 'Mechanical Gears (Steampunk)',
    'bg.pyramids': 'Ancient Pyramids',
    'bg.cybercity': 'Cyberpunk Skyscrapers',
    'bg.crystals': 'Crystal Cavern',
    'bg.volcano': 'Volcanic Mountains',
    'bg.space': 'Space & Planets',
    'bg.demon': 'Demon Temple & Eyes',

    // Level Editor
    'editor.newLevel': 'New Level',
    'editor.customSubtitle': 'Custom Level',
    'editor.importedSubtitle': 'Imported Level',
    'editor.untitled': 'Untitled Level',
    'editor.invalidFormat': 'Invalid level format',
    'editor.saved': 'Level saved!',
    'editor.exported': 'Base64 level code copied to clipboard!',
    'editor.exportPrompt': 'Level Code (Base64):',
    'editor.exit': '← EXIT',
    'editor.nameTitle': 'Level Name',
    'editor.themeTitle': 'Color Theme',
    'editor.bgTitle': 'Background Figure',
    'editor.songTitle': 'Music',
    'editor.themeOpt': 'Theme: {name}',
    'editor.bgOpt': 'Background: {label}',
    'editor.songOpt': 'Track {n}: {name} ({bpm})',
    'editor.bpm': 'BPM',
    'editor.length': 'LENGTH',
    'editor.objCount': '{n} objects',
    'editor.undoTitle': 'Undo (Ctrl+Z)',
    'editor.redoTitle': 'Redo (Ctrl+Y)',
    'editor.rotTitle': 'Rotate 90° (R)',
    'editor.eraseTitle': 'Eraser (E / Right-Click)',
    'editor.erase': '⌫ ERASER',
    'editor.save': '💾 SAVE',
    'editor.export': '📋 EXPORT',
    'editor.playtest': '▶ PLAYTEST',
    'editor.hint': 'Left-Click: Place · Right-Click: Erase · A/D or Space+Drag: Pan · Wheel: Zoom · R: Rotate',

    // Editor Categories & Items
    'editor.cat.blocks': 'Blocks',
    'editor.cat.spikes': 'Spikes',
    'editor.cat.pads': 'Pads & Orbs',
    'editor.cat.portals': 'Portals',
    'editor.cat.speed': 'Speed',

    'editor.item.block1': 'Standard',
    'editor.item.blockHalf': 'Half',
    'editor.item.platform': 'Platform',
    'editor.item.pillar': 'Pillar',
    'editor.item.spike': 'Normal',
    'editor.item.smallSpike': 'Small',
    'editor.item.ceilSpike': 'Inverted',
    'editor.item.pad': 'Normal Pad',
    'editor.item.highPad': 'High Pad',
    'editor.item.orbY': 'Yellow Orb',
    'editor.item.orbP': 'Pink Orb',
    'editor.item.orbB': 'Blue Orb',
    'editor.item.coin': 'Secret Coin',
    'editor.item.pCube': 'Cube',
    'editor.item.pShip': 'Ship',
    'editor.item.pWave': 'Wave',
    'editor.item.pUfo': 'UFO',
    'editor.item.pBall': 'Ball',
    'editor.item.pRobot': 'Robot',
    'editor.item.pSpider': 'Spider',
    'editor.item.pGravUp': 'Gravity Flip',
    'editor.item.pGravDn': 'Gravity Normal',
    'editor.item.sp05': '0.5x Slow',
    'editor.item.sp1': '1x Normal',
    'editor.item.sp2': '2x Fast',
    'editor.item.sp3': '3x Very Fast',
  },

  tr: {
    // HUD
    'hud.pauseAria': 'Duraklat',
    'hud.soundAria': 'Ses',
    'hud.attempt': 'DENEME',
    'hud.attemptBanner': 'DENEME {n}',
    'hud.best': 'EN İYİ',
    'hud.dash': 'DASH',
    'hud.dashKey': 'SHIFT / SAĞ TIK',
    'hud.checkpoint': '◆ CHECKPOINT',
    'hud.deleteCp': '✕ SİL',

    // Main Menu
    'menu.iconKit': 'ICON KIT',
    'menu.play': 'OYNA',
    'menu.create': 'OLUŞTUR',
    'menu.settings': 'AYARLAR',
    'menu.footer': '<kbd>Space</kbd> / Tık: Zıpla &amp; Araçlar &nbsp;·&nbsp; <kbd>Shift</kbd> / Sağ Tık: Dash &nbsp;·&nbsp; <kbd>Z</kbd>/<kbd>X</kbd>: Practice Checkpoint',

    // Level Select Carousel
    'levels.title': 'BÖLÜM SEÇ ({cur} / {total})',
    'levels.backMenu': '← MENÜ',
    'levels.prevAria': 'Önceki Bölüm',
    'levels.nextAria': 'Sonraki Bölüm',
    'levels.levelNum': 'BÖLÜM {id}',
    'levels.stars': '★ {n} YILDIZ',
    'levels.bpm': '{n} BPM',
    'levels.normalMode': 'NORMAL MOD',
    'levels.practiceMode': 'PRATİK MODU',
    'levels.playNormal': '▶ OYNA (NORMAL)',
    'levels.playPractice': '◆ PRATİK',
    'levels.lockedTitle': '🔒 KİLİTLİ — {req} Yıldız Gerekli',
    'levels.lockedDesc': 'Açmak için {need} Gizli Yıldız daha topla!',

    // Difficulties
    'diff.easy': 'KOLAY',
    'diff.normal': 'NORMAL',
    'diff.hard': 'ZOR',
    'diff.harder': 'ÇOK ZOR',
    'diff.insane': 'ÇILGIN',
    'diff.demon': 'DEMON',

    // 25 Level Subtitles
    'levelSub.1': 'Klasik zıplama ve merdivenler',
    'levelSub.2': 'Zıplama pedleri ve Ship uçuşu',
    'levelSub.3': 'Orb halkaları ve çok katlı yollar',
    'levelSub.4': 'Siberpunk gökdelenler ve Wave',
    'levelSub.5': 'Yerçekimi portalları ve UFO',
    'levelSub.6': 'Ball Modu ve dönen dev çarklar',
    'levelSub.7': 'Kristal mağara ve keskin Wave',
    'levelSub.8': 'Robot Modu ile yüksek kuleler',
    'levelSub.9': 'Buzlu hız portalları ve Ship',
    'levelSub.10': 'Antik piramitlerde UFO ve Orb',
    'levelSub.11': 'Volkanik Ship ve yerçekimi',
    'levelSub.12': 'Spider Modu ile anlık ışınlanma',
    'levelSub.13': 'Gezegenler arası Wave ve Ball',
    'levelSub.14': 'Siber şehirde 2x hızlı Robot',
    'levelSub.15': 'Kilitli bölüm — 10 Yıldız ile açılır',
    'levelSub.16': 'Uzay boşluğunda UFO ve Spider',
    'levelSub.17': 'Kristal tünellerde Ball ve Wave',
    'levelSub.18': 'Kilitli bölüm — 18 Yıldız ile açılır',
    'levelSub.19': 'Demon gözler altında çoklu mod',
    'levelSub.20': 'Yüksek hızda Ship ve Wave',
    'levelSub.21': 'Kilitli Demon — 28 Yıldız ile açılır',
    'levelSub.22': 'Antik kulelerde Spider ve Orb',
    'levelSub.23': 'Kilitli Demon — 38 Yıldız ile açılır',
    'levelSub.24': 'Kilitli Demon — 48 Yıldız ile açılır',
    'levelSub.25': 'FİNAL — Tüm 7 Mod! (55 Yıldız)',

    // Icon Kit
    'kit.title': 'ICON KIT',
    'kit.back': '← GERİ',
    'kit.previewAlt': 'Seçili Küp',
    'kit.patternsLabel': 'KÜP DESENİ (6 DESEN)',
    'kit.primaryLabel': 'ANA RENK',
    'kit.secondaryLabel': 'İKİNCİL RENK',
    'kit.pattern.classic': 'Klasik',
    'kit.pattern.smiley': 'Gülen',
    'kit.pattern.visor': 'Vizör',
    'kit.pattern.star': 'Yıldız',
    'kit.pattern.xcross': 'Çarpı',
    'kit.pattern.diamond': 'Elmas',

    // Settings & Stats
    'stats.title': 'AYARLAR &amp; İSTATİSTİK',
    'stats.back': '← GERİ',
    'stats.language': 'DİL / LANGUAGE',
    'stats.completed': 'Tamamlanan',
    'stats.attempts': 'Toplam Deneme',
    'stats.jumps': 'Toplam Zıplama',
    'stats.ctrlJump': '<kbd>Space</kbd> / <kbd>↑</kbd> / <kbd>W</kbd> / Sol Tık — Zıpla (basılı tutunca otomatik tekrar zıplar)',
    'stats.ctrlDash': '<kbd>Shift</kbd> / Sağ Tık — Havada Dash (yerçekimini dondurup ileri atıl)',
    'stats.ctrlCp': '<kbd>Z</kbd> veya <kbd>C</kbd> — Pratik Modu yeşil elmas checkpoint koy',
    'stats.ctrlOther': '<kbd>X</kbd> — Son checkpoint\'i sil &nbsp;·&nbsp; <kbd>Esc</kbd> Duraklat &nbsp;·&nbsp; <kbd>R</kbd> Sıfırla',
    'stats.soundOn': '🔊 SES AÇIK',
    'stats.soundOff': '🔇 SES KAPALI',
    'stats.resetAll': 'İLERLEMEYİ SIFIRLA',

    // Pause & Complete
    'pause.title': 'DURAKLATILDI',
    'pause.resume': '▶ DEVAM ET',
    'pause.restart': '↻ YENİDEN BAŞLA',
    'pause.toNormal': 'NORMAL MODA GEÇ',
    'pause.toPractice': '◆ PRATİK MODA GEÇ',
    'pause.levels': 'BÖLÜM SEÇ',
    'pause.menu': 'ANA MENÜ',

    'complete.normalTitle': 'BÖLÜM TAMAMLANDI!',
    'complete.practiceTitle': 'PRATİK TAMAMLANDI!',
    'complete.attempts': 'Deneme',
    'complete.jumps': 'Zıplama',
    'complete.time': 'Süre',
    'complete.next': 'SONRAKİ BÖLÜM ▶',
    'complete.replay': '↻ TEKRAR OYNA',
    'complete.levels': 'BÖLÜM SEÇ',

    // My Levels
    'myLevels.title': 'BÖLÜMLERİM',
    'myLevels.back': '← MENÜ',
    'myLevels.createNew': '+ YENİ BÖLÜM OLUŞTUR',
    'myLevels.importBtn': '📥 İÇE AKTAR (BASE64)',
    'myLevels.empty': 'Henüz özel bölümün yok. "Yeni Bölüm Oluştur" veya "İçe Aktar" ile başla!',
    'myLevels.meta': '{objs} nesne · {bpm} BPM · {len} blok',
    'myLevels.play': '▶ OYNA',
    'myLevels.edit': '✎ DÜZENLE',
    'myLevels.copy': '📋 KOPYALA',
    'myLevels.defaultName': 'Bölüm {n}',
    'myLevels.importPrompt': 'İçe aktarmak için Base64 bölüm kodunu yapıştır:',
    'myLevels.importError': 'Geçersiz Base64 bölüm kodu!',
    'myLevels.exportAlert': '"{name}" Base64 kodu panoya kopyalandı!',
    'myLevels.exportPrompt': 'Bölüm Kodu (Base64):',

    // Background Themes
    'bg.geometric': 'Geometrik Şekiller',
    'bg.factory': 'Mekanik Çarklar (Steampunk)',
    'bg.pyramids': 'Antik Piramitler',
    'bg.cybercity': 'Siberpunk Gökdelenler',
    'bg.crystals': 'Kristal Mağara',
    'bg.volcano': 'Lavlı Volkan Dağları',
    'bg.space': 'Uzay & Gezegenler',
    'bg.demon': 'Demon Tapınak & Gözler',

    // Level Editor
    'editor.newLevel': 'Yeni Bölüm',
    'editor.customSubtitle': 'Özel Bölüm',
    'editor.importedSubtitle': 'İçe Aktarılan Bölüm',
    'editor.untitled': 'Adsız Bölüm',
    'editor.invalidFormat': 'Geçersiz bölüm formatı',
    'editor.saved': 'Bölüm kaydedildi!',
    'editor.exported': 'Base64 bölüm kodu panoya kopyalandı!',
    'editor.exportPrompt': 'Bölüm Kodu (Base64):',
    'editor.exit': '← ÇIK',
    'editor.nameTitle': 'Bölüm Adı',
    'editor.themeTitle': 'Renk Teması',
    'editor.bgTitle': 'Arka Plan Figürü',
    'editor.songTitle': 'Müzik',
    'editor.themeOpt': 'Tema: {name}',
    'editor.bgOpt': 'Arka Plan: {label}',
    'editor.songOpt': 'Müzik {n}: {name} ({bpm})',
    'editor.bpm': 'BPM',
    'editor.length': 'UZUNLUK',
    'editor.objCount': '{n} nesne',
    'editor.undoTitle': 'Geri Al (Ctrl+Z)',
    'editor.redoTitle': 'İleri Al (Ctrl+Y)',
    'editor.rotTitle': '90° Döndür (R)',
    'editor.eraseTitle': 'Silgi (E / Sağ Tık)',
    'editor.erase': '⌫ SİLGİ',
    'editor.save': '💾 KAYDET',
    'editor.export': '📋 DIŞA AKTAR',
    'editor.playtest': '▶ PLAYTEST',
    'editor.hint': 'Sol Tık: Koy · Sağ Tık: Sil · A/D veya Space+Sürükle: Kaydır · Tekerlek: Zoom · R: Döndür',

    // Editor Categories & Items
    'editor.cat.blocks': 'Bloklar',
    'editor.cat.spikes': 'Dikenler',
    'editor.cat.pads': 'Pedler & Orb',
    'editor.cat.portals': 'Portallar',
    'editor.cat.speed': 'Hız',

    'editor.item.block1': 'Standart',
    'editor.item.blockHalf': 'Yarım',
    'editor.item.platform': 'Platform',
    'editor.item.pillar': 'Sütun',
    'editor.item.spike': 'Normal',
    'editor.item.smallSpike': 'Küçük',
    'editor.item.ceilSpike': 'Ters',
    'editor.item.pad': 'Normal Ped',
    'editor.item.highPad': 'Yüksek Ped',
    'editor.item.orbY': 'Sarı Orb',
    'editor.item.orbP': 'Pembe Orb',
    'editor.item.orbB': 'Mavi Orb',
    'editor.item.coin': 'Gizli Yıldız',
    'editor.item.pCube': 'Cube',
    'editor.item.pShip': 'Ship',
    'editor.item.pWave': 'Wave',
    'editor.item.pUfo': 'UFO',
    'editor.item.pBall': 'Ball',
    'editor.item.pRobot': 'Robot',
    'editor.item.pSpider': 'Spider',
    'editor.item.pGravUp': 'Yerç. Ters',
    'editor.item.pGravDn': 'Yerç. Düz',
    'editor.item.sp05': '0.5x Yavaş',
    'editor.item.sp1': '1x Normal',
    'editor.item.sp2': '2x Hızlı',
    'editor.item.sp3': '3x Çok Hızlı',
  },

  de: {
    // HUD
    'hud.pauseAria': 'Pause',
    'hud.soundAria': 'Ton',
    'hud.attempt': 'VERSUCH',
    'hud.attemptBanner': 'VERSUCH {n}',
    'hud.best': 'BEST',
    'hud.dash': 'DASH',
    'hud.dashKey': 'SHIFT / R-KLICK',
    'hud.checkpoint': '◆ CHECKPOINT',
    'hud.deleteCp': '✕ LÖSCHEN',

    // Main Menu
    'menu.iconKit': 'ICON-KIT',
    'menu.play': 'SPIELEN',
    'menu.create': 'EDITOR',
    'menu.settings': 'OPTIONEN',
    'menu.footer': '<kbd>Leertaste</kbd> / Klick: Springen &amp; Fahrzeuge &nbsp;·&nbsp; <kbd>Shift</kbd> / Rechtsklick: Dash &nbsp;·&nbsp; <kbd>Z</kbd>/<kbd>X</kbd>: Übungs-Checkpoint',

    // Level Select Carousel
    'levels.title': 'LEVEL WÄHLEN ({cur} / {total})',
    'levels.backMenu': '← MENÜ',
    'levels.prevAria': 'Vorheriges Level',
    'levels.nextAria': 'Nächstes Level',
    'levels.levelNum': 'LEVEL {id}',
    'levels.stars': '★ {n} STERNE',
    'levels.bpm': '{n} BPM',
    'levels.normalMode': 'NORMAL-MODUS',
    'levels.practiceMode': 'ÜBUNGS-MODUS',
    'levels.playNormal': '▶ SPIELEN (NORMAL)',
    'levels.playPractice': '◆ ÜBUNG',
    'levels.lockedTitle': '🔒 GESPERRT — Benötigt {req} Münzen',
    'levels.lockedDesc': 'Sammle noch {need} geheime Münzen zum Freischalten!',

    // Difficulties
    'diff.easy': 'LEICHT',
    'diff.normal': 'NORMAL',
    'diff.hard': 'SCHWER',
    'diff.harder': 'SEHR SCHWER',
    'diff.insane': 'WAHNSINN',
    'diff.demon': 'DÄMON',

    // 25 Level Subtitles
    'levelSub.1': 'Klassisches Springen und Treppen',
    'levelSub.2': 'Sprungpads und Ship-Flug',
    'levelSub.3': 'Orb-Ringe und mehrstufige Pfade',
    'levelSub.4': 'Cyberpunk-Skyline und Wave',
    'levelSub.5': 'Schwerkraftportale und UFO',
    'levelSub.6': 'Ball-Modus und drehende Zahnräder',
    'levelSub.7': 'Kristallhöhle und scharfe Wave',
    'levelSub.8': 'Hohe Türme im Robot-Modus',
    'levelSub.9': 'Eisige Tempoportale und Ship',
    'levelSub.10': 'UFO und Orbs in antiken Pyramiden',
    'levelSub.11': 'Vulkan-Ship und Schwerkraftwechsel',
    'levelSub.12': 'Sofort-Teleport im Spider-Modus',
    'levelSub.13': 'Wave und Ball zwischen Planeten',
    'levelSub.14': '2x schneller Robot in der Cyberstadt',
    'levelSub.15': 'Gesperrtes Level — Ab 10 Münzen',
    'levelSub.16': 'UFO und Spider im tiefen Weltraum',
    'levelSub.17': 'Ball und Wave in Kristalltunneln',
    'levelSub.18': 'Gesperrtes Level — Ab 18 Münzen',
    'levelSub.19': 'Multi-Modus unter Dämonenaugen',
    'levelSub.20': 'Hochgeschwindigkeits-Ship und Wave',
    'levelSub.21': 'Gesperrter Dämon — Ab 28 Münzen',
    'levelSub.22': 'Spider und Orbs in antiken Türmen',
    'levelSub.23': 'Gesperrter Dämon — Ab 38 Münzen',
    'levelSub.24': 'Gesperrter Dämon — Ab 48 Münzen',
    'levelSub.25': 'FINALE — Alle 7 Modi! (55 Münzen)',

    // Icon Kit
    'kit.title': 'ICON-KIT',
    'kit.back': '← ZURÜCK',
    'kit.previewAlt': 'Ausgewählter Würfel',
    'kit.patternsLabel': 'WÜRFELMUSTER (6 MUSTER)',
    'kit.primaryLabel': 'HAUPTFARBE',
    'kit.secondaryLabel': 'ZWEITFARBE',
    'kit.pattern.classic': 'Klassisch',
    'kit.pattern.smiley': 'Smiley',
    'kit.pattern.visor': 'Visier',
    'kit.pattern.star': 'Stern',
    'kit.pattern.xcross': 'Kreuz',
    'kit.pattern.diamond': 'Diamant',

    // Settings & Stats
    'stats.title': 'OPTIONEN &amp; STATISTIK',
    'stats.back': '← ZURÜCK',
    'stats.language': 'SPRACHE / LANGUAGE',
    'stats.completed': 'Abgeschlossen',
    'stats.attempts': 'Versuche gesamt',
    'stats.jumps': 'Sprünge gesamt',
    'stats.ctrlJump': '<kbd>Leertaste</kbd> / <kbd>↑</kbd> / <kbd>W</kbd> / Linksklick — Springen (halten für Dauersprung)',
    'stats.ctrlDash': '<kbd>Shift</kbd> / Rechtsklick — Luft-Dash (Schwerkraft einfrieren &amp; vorpreschen)',
    'stats.ctrlCp': '<kbd>Z</kbd> oder <kbd>C</kbd> — Grünen Übungs-Checkpoint setzen',
    'stats.ctrlOther': '<kbd>X</kbd> — Letzten Checkpoint löschen &nbsp;·&nbsp; <kbd>Esc</kbd> Pause &nbsp;·&nbsp; <kbd>R</kbd> Neustart',
    'stats.soundOn': '🔊 TON AN',
    'stats.soundOff': '🔇 TON AUS',
    'stats.resetAll': 'FORTSCHRITT ZURÜCKSETZEN',

    // Pause & Complete
    'pause.title': 'PAUSIERT',
    'pause.resume': '▶ WEITER',
    'pause.restart': '↻ NEUSTART',
    'pause.toNormal': 'ZUM NORMAL-MODUS',
    'pause.toPractice': '◆ ZUM ÜBUNGS-MODUS',
    'pause.levels': 'LEVEL WÄHLEN',
    'pause.menu': 'HAUPTMENÜ',

    'complete.normalTitle': 'LEVEL GESCHAFFT!',
    'complete.practiceTitle': 'ÜBUNG GESCHAFFT!',
    'complete.attempts': 'Versuche',
    'complete.jumps': 'Sprünge',
    'complete.time': 'Zeit',
    'complete.next': 'NÄCHSTES LEVEL ▶',
    'complete.replay': '↻ NOCHMAL SPIELEN',
    'complete.levels': 'LEVEL WÄHLEN',

    // My Levels
    'myLevels.title': 'MEINE LEVEL',
    'myLevels.back': '← MENÜ',
    'myLevels.createNew': '+ NEUES LEVEL ERSTELLEN',
    'myLevels.importBtn': '📥 IMPORTIEREN (BASE64)',
    'myLevels.empty': 'Noch keine eigenen Level. Starte mit "Neues Level erstellen" oder "Importieren"!',
    'myLevels.meta': '{objs} Objekte · {bpm} BPM · {len} Blöcke',
    'myLevels.play': '▶ SPIELEN',
    'myLevels.edit': '✎ BEARBEITEN',
    'myLevels.copy': '📋 KOPIEREN',
    'myLevels.defaultName': 'Level {n}',
    'myLevels.importPrompt': 'Base64-Levelcode zum Importieren einfügen:',
    'myLevels.importError': 'Ungültiger Base64-Levelcode!',
    'myLevels.exportAlert': '"{name}" Base64-Code in die Zwischenablage kopiert!',
    'myLevels.exportPrompt': 'Levelcode (Base64):',

    // Background Themes
    'bg.geometric': 'Geometrische Formen',
    'bg.factory': 'Mechanische Zahnräder (Steampunk)',
    'bg.pyramids': 'Antike Pyramiden',
    'bg.cybercity': 'Cyberpunk-Wolkenkratzer',
    'bg.crystals': 'Kristallhöhle',
    'bg.volcano': 'Vulkanberge',
    'bg.space': 'Weltraum & Planeten',
    'bg.demon': 'Dämonentempel & Augen',

    // Level Editor
    'editor.newLevel': 'Neues Level',
    'editor.customSubtitle': 'Eigenes Level',
    'editor.importedSubtitle': 'Importiertes Level',
    'editor.untitled': 'Unbenanntes Level',
    'editor.invalidFormat': 'Ungültiges Levelformat',
    'editor.saved': 'Level gespeichert!',
    'editor.exported': 'Base64-Levelcode in die Zwischenablage kopiert!',
    'editor.exportPrompt': 'Levelcode (Base64):',
    'editor.exit': '← ZURÜCK',
    'editor.nameTitle': 'Levelname',
    'editor.themeTitle': 'Farbthema',
    'editor.bgTitle': 'Hintergrundmotiv',
    'editor.songTitle': 'Musik',
    'editor.themeOpt': 'Thema: {name}',
    'editor.bgOpt': 'Hintergrund: {label}',
    'editor.songOpt': 'Track {n}: {name} ({bpm})',
    'editor.bpm': 'BPM',
    'editor.length': 'LÄNGE',
    'editor.objCount': '{n} Objekte',
    'editor.undoTitle': 'Rückgängig (Ctrl+Z)',
    'editor.redoTitle': 'Wiederholen (Ctrl+Y)',
    'editor.rotTitle': '90° Drehen (R)',
    'editor.eraseTitle': 'Radierer (E / Rechtsklick)',
    'editor.erase': '⌫ RADIERER',
    'editor.save': '💾 SPEICHERN',
    'editor.export': '📋 EXPORT',
    'editor.playtest': '▶ TESTEN',
    'editor.hint': 'Linksklick: Platzieren · Rechtsklick: Löschen · A/D oder Leertaste+Ziehen: Verschieben · Mausrad: Zoom · R: Drehen',

    // Editor Categories & Items
    'editor.cat.blocks': 'Blöcke',
    'editor.cat.spikes': 'Stacheln',
    'editor.cat.pads': 'Pads & Orbs',
    'editor.cat.portals': 'Portale',
    'editor.cat.speed': 'Tempo',

    'editor.item.block1': 'Standard',
    'editor.item.blockHalf': 'Halb',
    'editor.item.platform': 'Plattform',
    'editor.item.pillar': 'Säule',
    'editor.item.spike': 'Normal',
    'editor.item.smallSpike': 'Klein',
    'editor.item.ceilSpike': 'Umgekehrt',
    'editor.item.pad': 'Standard-Pad',
    'editor.item.highPad': 'Hoch-Pad',
    'editor.item.orbY': 'Gelber Orb',
    'editor.item.orbP': 'Pinker Orb',
    'editor.item.orbB': 'Blauer Orb',
    'editor.item.coin': 'Geheime Münze',
    'editor.item.pCube': 'Cube',
    'editor.item.pShip': 'Ship',
    'editor.item.pWave': 'Wave',
    'editor.item.pUfo': 'UFO',
    'editor.item.pBall': 'Ball',
    'editor.item.pRobot': 'Robot',
    'editor.item.pSpider': 'Spider',
    'editor.item.pGravUp': 'Grav. Umkehr',
    'editor.item.pGravDn': 'Grav. Normal',
    'editor.item.sp05': '0.5x Langsam',
    'editor.item.sp1': '1x Normal',
    'editor.item.sp2': '2x Schnell',
    'editor.item.sp3': '3x Sehr Schnell',
  },
};

let currentLang = loadStoredLang();
const listeners = new Set();

function loadStoredLang() {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && VALID_CODES.has(saved)) return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function getLang() {
  return currentLang;
}

export function setLang(code) {
  if (!VALID_CODES.has(code)) return currentLang;
  currentLang = code;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, code);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = code;
    }
  } catch {
    // ignore
  }
  for (const fn of listeners) fn(code);
  return currentLang;
}

export function onLangChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function t(key, params = {}) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  let str = dict[key] ?? TRANSLATIONS.en[key] ?? key;
  for (const [k, v] of Object.entries(params)) {
    str = str.replaceAll(`{${k}}`, String(v));
  }
  return str;
}
