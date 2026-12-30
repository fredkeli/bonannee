import * as THREE from 'three';

const dataUrlCache = new Map<string, string>();
const textureCache = new Map<string, THREE.CanvasTexture>();

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seeded(seed: number): () => number {
  let s = (seed % 2147483647) || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Draws a museum-quality romantic painting on a Canvas so every frame in the
 * museum looks bespoke and poetic before the user replaces it with real photos.
 */
function renderRomanticArt(
  canvas: HTMLCanvasElement,
  theme: string,
  palette: [string, string, string],
  seedStr: string
): void {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const rand = seeded(hashString(theme + seedStr));
  const [c1, c2, c3] = palette;

  // Painterly gradient sky/backdrop
  const bg = ctx.createLinearGradient(0, 0, w * 0.2, h);
  bg.addColorStop(0, c1);
  bg.addColorStop(0.55, c2);
  bg.addColorStop(1, c3);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Luminous atmospheric glow
  const gx = w * (0.3 + rand() * 0.4);
  const gy = h * (0.28 + rand() * 0.28);
  const glow = ctx.createRadialGradient(gx, gy, 10, gx, gy, w * 0.55);
  glow.addColorStop(0, 'rgba(255, 246, 228, 0.72)');
  glow.addColorStop(0.35, 'rgba(255, 232, 200, 0.24)');
  glow.addColorStop(1, 'rgba(255, 232, 200, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Soft impressionist brush clouds
  for (let i = 0; i < 24; i++) {
    const cx = rand() * w;
    const cy = rand() * h * 0.75;
    const rx = 50 + rand() * 140;
    const ry = 18 + rand() * 48;
    ctx.fillStyle = `rgba(255, 248, 238, ${0.06 + rand() * 0.12})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Theme-specific romantic silhouette composition
  if (
    theme === 'sunset-couple' ||
    theme === 'beach-sunset' ||
    theme === 'horizon' ||
    theme === 'meadow' ||
    theme === 'new-dawn'
  ) {
    // Glowing sun disc
    ctx.fillStyle = 'rgba(255, 248, 228, 0.92)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.56, w * 0.13, 0, Math.PI * 2);
    ctx.fill();

    // Horizon water / hills
    ctx.fillStyle = c3;
    ctx.globalAlpha = 0.75;
    ctx.fillRect(0, h * 0.68, w, h * 0.32);
    ctx.globalAlpha = 1;

    // Shimmering reflection on water
    if (theme === 'beach-sunset' || theme === 'horizon') {
      for (let i = 0; i < 22; i++) {
        const y = h * 0.69 + i * 7;
        const rw = (w * 0.24) * (1 - i / 28) + rand() * 30;
        ctx.fillStyle = `rgba(255, 240, 210, ${0.5 - i * 0.018})`;
        ctx.fillRect(w * 0.5 - rw / 2, y, rw, 3);
      }
    }

    // Two delicate silhouettes standing close
    drawCoupleSilhouette(ctx, w * 0.5, h * 0.84, w * 0.16, 'rgba(38, 28, 24, 0.86)');
  } else if (theme === 'paris') {
    // Soft romantic Eiffel silhouette & rooftops
    ctx.fillStyle = 'rgba(56, 42, 46, 0.78)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5, h * 0.16);
    ctx.quadraticCurveTo(w * 0.515, h * 0.48, w * 0.6, h * 0.78);
    ctx.lineTo(w * 0.555, h * 0.78);
    ctx.quadraticCurveTo(w * 0.5, h * 0.63, w * 0.445, h * 0.78);
    ctx.lineTo(w * 0.4, h * 0.78);
    ctx.quadraticCurveTo(w * 0.485, h * 0.48, w * 0.5, h * 0.16);
    ctx.fill();
    // Rooftops
    for (let x = 0; x < w; x += 48) {
      const rh = 70 + rand() * 75;
      ctx.fillRect(x, h - rh, 52, rh);
    }
    drawBokehLights(ctx, w, h, 38, rand, '255,232,188');
  } else if (theme === 'starfield' || theme === 'moonlight' || theme === 'winter-gold' || theme === 'city-lights') {
    // Crescent / full moon
    ctx.fillStyle = 'rgba(255, 245, 218, 0.94)';
    ctx.beginPath();
    ctx.arc(w * 0.7, h * 0.28, w * 0.085, 0, Math.PI * 2);
    ctx.fill();
    // Twinkling stars
    drawBokehLights(ctx, w, h * 0.72, 70, rand, '255,244,218');
    // Soft foreground hills / skyline
    ctx.fillStyle = 'rgba(18, 16, 26, 0.85)';
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.74);
    ctx.quadraticCurveTo(w * 0.3, h * 0.65, w * 0.55, h * 0.75);
    ctx.quadraticCurveTo(w * 0.8, h * 0.82, w, h * 0.7);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    // Warm golden fairy glow line
    if (theme === 'city-lights' || theme === 'winter-gold') {
      drawBokehLights(ctx, w, h, 40, rand, '232,196,120');
    }
  } else if (theme === 'bouquet' || theme === 'blossoms' || theme === 'rose-gold') {
    // Painterly botanical blush & ivory floral cluster
    for (let i = 0; i < 42; i++) {
      const x = w * 0.2 + rand() * w * 0.6;
      const y = h * 0.2 + rand() * h * 0.6;
      const r = 16 + rand() * 34;
      const hue = i % 3 === 0 ? '#FDF6EE' : i % 3 === 1 ? '#E6B9B4' : '#C9988F';
      ctx.fillStyle = hue;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Delicate stems / gold leaves
    ctx.strokeStyle = 'rgba(201, 164, 107, 0.75)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 10; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.92);
      ctx.quadraticCurveTo(w * (0.3 + rand() * 0.4), h * 0.62, w * (0.25 + rand() * 0.5), h * (0.28 + rand() * 0.3));
      ctx.stroke();
    }
  } else if (theme === 'cafe' || theme === 'candles' || theme === 'champagne' || theme === 'warm-home') {
    // Intimate warm bokeh interior + two delicate vessels / glasses silhouette
    drawBokehLights(ctx, w, h, 48, rand, '255,222,164');
    ctx.fillStyle = 'rgba(42, 30, 22, 0.78)';
    ctx.fillRect(0, h * 0.74, w, h * 0.26);
    // Two silhouettes (cups / champagne flutes / candles)
    ctx.fillStyle = 'rgba(255, 240, 210, 0.88)';
    if (theme === 'champagne') {
      // Two clinking flutes
      ctx.save();
      ctx.translate(w * 0.46, h * 0.52);
      ctx.rotate(0.18);
      ctx.fillRect(-16, -65, 32, 85);
      ctx.fillRect(-3, 20, 6, 85);
      ctx.fillRect(-24, 102, 48, 6);
      ctx.restore();
      ctx.save();
      ctx.translate(w * 0.54, h * 0.52);
      ctx.rotate(-0.18);
      ctx.fillRect(-16, -65, 32, 85);
      ctx.fillRect(-3, 20, 6, 85);
      ctx.fillRect(-24, 102, 48, 6);
      ctx.restore();
    } else if (theme === 'candles') {
      for (const ox of [-58, 0, 58]) {
        const ch = ox === 0 ? 115 : 85;
        ctx.fillStyle = '#F7ECDA';
        ctx.fillRect(w * 0.5 + ox - 14, h * 0.74 - ch, 28, ch);
        const fg = ctx.createRadialGradient(w * 0.5 + ox, h * 0.74 - ch - 18, 2, w * 0.5 + ox, h * 0.74 - ch - 18, 56);
        fg.addColorStop(0, 'rgba(255, 242, 196, 0.95)');
        fg.addColorStop(0.3, 'rgba(244, 186, 98, 0.55)');
        fg.addColorStop(1, 'rgba(244, 186, 98, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(w * 0.5 + ox, h * 0.74 - ch - 18, 56, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Two coffee cups with rising steam curls
      for (const ox of [-64, 64]) {
        ctx.fillStyle = 'rgba(250, 242, 230, 0.92)';
        ctx.beginPath();
        ctx.roundRect(w * 0.5 + ox - 30, h * 0.62, 60, 50, [4, 4, 24, 24]);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,250,240,0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + ox, h * 0.58);
        ctx.bezierCurveTo(w * 0.5 + ox - 14, h * 0.51, w * 0.5 + ox + 14, h * 0.44, w * 0.5 + ox, h * 0.36);
        ctx.stroke();
      }
    }
  } else if (theme === 'rain-umbrella') {
    // Diagonal gentle rain streaks
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 95; i++) {
      const rx = rand() * w;
      const ry = rand() * h;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 14, ry + 44);
      ctx.stroke();
    }
    // Warm amber reflections
    drawBokehLights(ctx, w, h, 26, rand, '244,204,132');
    // Romantic umbrella silhouette
    ctx.fillStyle = 'rgba(42, 34, 32, 0.85)';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.54, w * 0.2, Math.PI, 0, false);
    ctx.closePath();
    ctx.fill();
    drawCoupleSilhouette(ctx, w * 0.5, h * 0.84, w * 0.14, 'rgba(34, 28, 28, 0.82)');
  } else if (theme === 'autumn') {
    // Golden forest canopy & warm falling leaves
    for (let i = 0; i < 80; i++) {
      ctx.fillStyle = rand() > 0.4 ? 'rgba(204,126,64,0.68)' : 'rgba(232,188,92,0.65)';
      ctx.beginPath();
      ctx.ellipse(rand() * w, rand() * h, 7 + rand() * 14, 4 + rand() * 8, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    drawCoupleSilhouette(ctx, w * 0.5, h * 0.84, w * 0.15, 'rgba(48, 30, 22, 0.86)');
  } else if (theme === 'golden-rings' || theme === 'golden-portrait' || theme === 'letter' || theme === 'archway') {
    // Sculptural European architectural arch + radiant gold motif
    ctx.strokeStyle = 'rgba(201, 164, 107, 0.85)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, w * 0.26, Math.PI, 0, false);
    ctx.lineTo(w * 0.76, h * 0.84);
    ctx.lineTo(w * 0.24, h * 0.84);
    ctx.closePath();
    ctx.stroke();

    if (theme === 'golden-rings') {
      ctx.strokeStyle = '#F6E2B3';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w * 0.45, h * 0.54, w * 0.095, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w * 0.55, h * 0.54, w * 0.095, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      drawCoupleSilhouette(ctx, w * 0.5, h * 0.82, w * 0.16, 'rgba(54, 40, 30, 0.82)');
    }
    drawBokehLights(ctx, w, h, 30, rand, '255,236,190');
  } else {
    // Dreamy artistic abstract mountain/canal/fairy-light painting
    ctx.fillStyle = c3;
    ctx.globalAlpha = 0.55;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.68);
    ctx.quadraticCurveTo(w * 0.25, h * 0.5, w * 0.52, h * 0.66);
    ctx.quadraticCurveTo(w * 0.78, h * 0.45, w, h * 0.62);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
    drawBokehLights(ctx, w, h, 44, rand, '255,238,202');
    drawCoupleSilhouette(ctx, w * 0.5, h * 0.86, w * 0.13, 'rgba(38, 28, 26, 0.82)');
  }

  // Subtle fine-art matte inner vignette & oil grain
  const vig = ctx.createRadialGradient(w / 2, h / 2, w * 0.26, w / 2, h / 2, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(28, 20, 14, 0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Delicate champagne inner border line
  ctx.strokeStyle = 'rgba(255, 245, 224, 0.45)';
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
}

function drawCoupleSilhouette(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  color: string
): void {
  ctx.save();
  ctx.fillStyle = color;
  // Person A (left)
  const ax = cx - scale * 0.26;
  ctx.beginPath();
  ctx.arc(ax, baseY - scale * 1.48, scale * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(ax - scale * 0.22, baseY - scale * 1.24, scale * 0.44, scale * 1.24, [16, 16, 0, 0]);
  ctx.fill();

  // Person B (right, slightly leaning in)
  const bx = cx + scale * 0.22;
  ctx.beginPath();
  ctx.arc(bx, baseY - scale * 1.38, scale * 0.165, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(bx - scale * 0.18, baseY - scale * 1.15);
  ctx.lineTo(bx + scale * 0.18, baseY - scale * 1.15);
  ctx.lineTo(bx + scale * 0.34, baseY);
  ctx.lineTo(bx - scale * 0.34, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBokehLights(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  count: number,
  rand: () => number,
  rgb: string
): void {
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 2 + rand() * 14;
    const alpha = 0.12 + rand() * 0.42;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    g.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function getPhotoArtDataUrl(
  theme: string,
  palette: [string, string, string],
  seedStr: string
): string {
  const key = `${theme}-${palette.join(',')}-${seedStr}`;
  if (dataUrlCache.has(key)) return dataUrlCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 480;
  renderRomanticArt(canvas, theme, palette, seedStr);
  const url = canvas.toDataURL('image/jpeg', 0.86);
  dataUrlCache.set(key, url);
  return url;
}

export function getPhotoArtTexture(
  theme: string,
  palette: [string, string, string],
  seedStr: string
): THREE.CanvasTexture {
  const key = `${theme}-${palette.join(',')}-${seedStr}`;
  if (textureCache.has(key)) return textureCache.get(key)!;

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  renderRomanticArt(canvas, theme, palette, seedStr);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}
