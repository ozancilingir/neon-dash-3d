// IconKit.js — 6 Geometry Dash cube patterns + Primary/Secondary color palettes + localStorage persistence.

const STORAGE_KEY = 'nd3d-icon-kit';

export const ICON_PATTERNS = [
  { id: 'classic', label: 'Classic' },
  { id: 'smiley', label: 'Smiley' },
  { id: 'visor', label: 'Visor' },
  { id: 'star', label: 'Star' },
  { id: 'xcross', label: 'Cross' },
  { id: 'diamond', label: 'Diamond' },
];

export const COLOR_PALETTE = [
  '#44ee22', // GD Green
  '#00ddff', // Cyan
  '#ffe122', // Yellow
  '#ff8811', // Orange
  '#ff2255', // Red
  '#dd33ff', // Magenta
  '#3377ff', // Royal Blue
  '#ffffff', // White
  '#22ffaa', // Mint
  '#242633', // Charcoal
];

export function loadIconKit() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.pattern && parsed.primary && parsed.secondary) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return { pattern: 'classic', primary: '#44ee22', secondary: '#00ddff' };
}

export function saveIconKit(kit) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(kit));
  } catch {
    // ignore
  }
}

/**
 * Draws a crisp, authentic Geometry Dash cube face onto a 2D canvas context.
 */
export function drawCubeFace(ctx, size, { pattern, primary, secondary }) {
  const s = size;
  const b = Math.round(s * 0.065); // thick black outer border

  ctx.clearRect(0, 0, s, s);

  // Outer black border
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, s, s);

  // Primary fill
  ctx.fillStyle = primary;
  ctx.fillRect(b, b, s - b * 2, s - b * 2);

  // Subtle top bevel highlight
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(b, b, s - b * 2, Math.round(s * 0.08));

  const drawBox = (x, y, w, h, fill = secondary) => {
    ctx.fillStyle = '#000000';
    ctx.fillRect(x - b * 0.55, y - b * 0.55, w + b * 1.1, h + b * 1.1);
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };

  switch (pattern) {
    case 'smiley': {
      // Two square eyes + wide arcade smile
      drawBox(s * 0.22, s * 0.22, s * 0.18, s * 0.18);
      drawBox(s * 0.6, s * 0.22, s * 0.18, s * 0.18);
      drawBox(s * 0.22, s * 0.58, s * 0.56, s * 0.16);
      break;
    }
    case 'visor': {
      // Sleek cyber visor + chin stripe
      drawBox(s * 0.15, s * 0.24, s * 0.7, s * 0.24);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(s * 0.2, s * 0.28, s * 0.24, s * 0.07);
      drawBox(s * 0.3, s * 0.64, s * 0.4, s * 0.11);
      break;
    }
    case 'star': {
      // 4-point arcade star
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.beginPath();
      const outer = s * 0.36;
      const inner = s * 0.14;
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.lineWidth = b * 1.1;
      ctx.strokeStyle = '#000000';
      ctx.stroke();
      ctx.fillStyle = secondary;
      ctx.fill();
      ctx.restore();
      break;
    }
    case 'xcross': {
      // Bold diagonal X
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.rotate(Math.PI / 4);
      drawBox(-s * 0.34, -s * 0.09, s * 0.68, s * 0.18);
      drawBox(-s * 0.09, -s * 0.34, s * 0.18, s * 0.68);
      ctx.fillStyle = secondary;
      ctx.fillRect(-s * 0.34, -s * 0.09, s * 0.68, s * 0.18);
      ctx.restore();
      break;
    }
    case 'diamond': {
      // Rotated nested diamond + corner dots
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.rotate(Math.PI / 4);
      drawBox(-s * 0.24, -s * 0.24, s * 0.48, s * 0.48);
      drawBox(-s * 0.1, -s * 0.1, s * 0.2, s * 0.2, primary);
      ctx.restore();
      drawBox(s * 0.15, s * 0.15, s * 0.1, s * 0.1);
      drawBox(s * 0.75, s * 0.15, s * 0.1, s * 0.1);
      drawBox(s * 0.15, s * 0.75, s * 0.1, s * 0.1);
      drawBox(s * 0.75, s * 0.75, s * 0.1, s * 0.1);
      break;
    }
    case 'classic':
    default: {
      // Iconic GD square-in-square
      drawBox(s * 0.22, s * 0.22, s * 0.56, s * 0.56);
      drawBox(s * 0.36, s * 0.36, s * 0.28, s * 0.28, primary);
      break;
    }
  }
}

export function renderCubeDataUrl(kit, size = 128) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  drawCubeFace(c.getContext('2d'), size, kit);
  return c.toDataURL();
}
