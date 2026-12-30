import * as THREE from 'three';

const textureCache = new Map<string, THREE.Texture>();

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function getMarbleFloorTexture(): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture } {
  const key = 'marble-floor';
  if (textureCache.has(key) && textureCache.has(key + '-r')) {
    return {
      map: textureCache.get(key) as THREE.CanvasTexture,
      roughnessMap: textureCache.get(key + '-r') as THREE.CanvasTexture,
    };
  }

  const size = 1024;
  const [canvas, ctx] = createCanvas(size, size);
  const [rCanvas, rCtx] = createCanvas(size, size);
  const rand = seededRand(42);

  // Warm ivory marble base
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#F7F2E8');
  grad.addColorStop(0.5, '#F2EAE0');
  grad.addColorStop(1, '#F8F3EA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#383838'; // smooth glossy base
  rCtx.fillRect(0, 0, size, size);

  // Soft marble clouds
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 45 + rand() * 140;
    const cg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const tone = rand() > 0.45 ? '218, 204, 184' : '255, 252, 246';
    cg.addColorStop(0, `rgba(${tone}, ${0.08 + rand() * 0.1})`);
    cg.addColorStop(1, `rgba(${tone}, 0)`);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Delicate diagonal warm veins
  for (let v = 0; v < 26; v++) {
    let x = rand() * size;
    let y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    const isGold = rand() > 0.72;
    ctx.strokeStyle = isGold
      ? `rgba(201, 164, 107, ${0.14 + rand() * 0.14})`
      : `rgba(176, 158, 136, ${0.1 + rand() * 0.18})`;
    ctx.lineWidth = isGold ? 0.8 + rand() * 1.1 : 1.0 + rand() * 2.8;
    rCtx.strokeStyle = `rgba(130, 130, 130, 0.25)`;
    rCtx.lineWidth = ctx.lineWidth + 1;

    const steps = 16 + Math.floor(rand() * 18);
    const dir = rand() * Math.PI * 2;
    for (let s = 0; s < steps; s++) {
      x += Math.cos(dir + (rand() - 0.5) * 1.1) * (20 + rand() * 28);
      y += Math.sin(dir + (rand() - 0.5) * 1.1) * (20 + rand() * 28);
      ctx.lineTo(x, y);
      rCtx.lineTo(x, y);
    }
    ctx.stroke();
    rCtx.stroke();
  }

  // Subtle European 2x2 slab grid with champagne gold hairline inlay
  const step = size / 2;
  ctx.strokeStyle = 'rgba(196, 164, 114, 0.42)';
  ctx.lineWidth = 3;
  rCtx.strokeStyle = '#9E9E9E';
  rCtx.lineWidth = 5;
  for (let p = 0; p <= size; p += step) {
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(size, p);
    ctx.stroke();

    rCtx.beginPath();
    rCtx.moveTo(p, 0);
    rCtx.lineTo(p, size);
    rCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, p);
    rCtx.lineTo(size, p);
    rCtx.stroke();
  }

  // Tiny champagne diamond medallions at intersections
  for (let ix = 0; ix <= 2; ix++) {
    for (let iy = 0; iy <= 2; iy++) {
      const cx = ix * step;
      const cy = iy * step;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = '#C9A46B';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.fillStyle = '#EFE3CE';
      ctx.fillRect(-5, -5, 10, 10);
      ctx.restore();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(9, 13);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(9, 13);
  roughnessMap.anisotropy = 4;

  textureCache.set(key, map);
  textureCache.set(key + '-r', roughnessMap);
  return { map, roughnessMap };
}

export function getPlasterWallTexture(tint = '#F2EADE'): THREE.CanvasTexture {
  const key = `plaster-${tint}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const size = 512;
  const [canvas, ctx] = createCanvas(size, size);
  const rand = seededRand(tint.charCodeAt(1) * 31 + tint.charCodeAt(3));

  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, size, size);

  // Subtle Venetian plaster tonal washes
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 18 + rand() * 68;
    const alpha = 0.025 + rand() * 0.04;
    ctx.fillStyle = rand() > 0.5 ? `rgba(255,252,246,${alpha})` : `rgba(196,178,154,${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Fine museum canvas grain
  for (let i = 0; i < 1200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(130,110,90,0.03)';
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getWoodTexture(): THREE.CanvasTexture {
  const key = 'walnut-wood';
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 512);
  const rand = seededRand(99);
  ctx.fillStyle = '#5D4332';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 2) {
    const shade = Math.sin(y * 0.05) * 10 + (rand() - 0.5) * 12;
    ctx.fillStyle = `rgb(${93 + shade}, ${67 + shade * 0.8}, ${50 + shade * 0.6})`;
    ctx.fillRect(0, y, 512, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getPlaqueTexture(
  exhibitionNumber: string,
  title: string,
  date?: string
): THREE.CanvasTexture {
  const safeDate = date?.trim() || '';
  const key = `plaque-${exhibitionNumber}-${title}-${safeDate}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 160);
  // Warm ivory plaque card
  ctx.fillStyle = '#FBF7F0';
  ctx.fillRect(0, 0, 512, 160);

  // Double gold hairline border
  ctx.strokeStyle = '#C9A46B';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.strokeStyle = 'rgba(201, 164, 107, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 476, 124);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9A7843';
  ctx.font = '500 18px "Inter", sans-serif';
  ctx.fillText(`EXHIBITION Nº ${exhibitionNumber}`, 256, safeDate ? 52 : 62);

  ctx.fillStyle = '#2C221B';
  ctx.font = '600 30px "Cormorant Garamond", Georgia, serif';
  const safeTitle = title.length > 28 ? title.slice(0, 27) + '…' : title;
  ctx.fillText(`« ${safeTitle} »`, 256, safeDate ? 94 : 108);

  if (safeDate) {
    ctx.fillStyle = '#6B5642';
    ctx.font = 'italic 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(safeDate, 256, 126);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getRoomSignTexture(title: string, subtitle?: string, dark = false): THREE.CanvasTexture {
  const key = `sign-${title}-${subtitle ?? ''}-${dark}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(1024, 240);
  ctx.fillStyle = dark ? 'rgba(24, 20, 26, 0.92)' : '#F8F2E7';
  ctx.fillRect(0, 0, 1024, 240);

  ctx.strokeStyle = '#C9A46B';
  ctx.lineWidth = 5;
  ctx.strokeRect(14, 14, 996, 212);
  ctx.strokeStyle = 'rgba(201,164,107,0.4)';
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, 972, 188);

  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? '#F2DFBB' : '#2C221B';
  ctx.font = '500 44px "Cinzel", "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 512, subtitle ? 112 : 134);

  if (subtitle) {
    ctx.fillStyle = dark ? '#D4B483' : '#7E6448';
    ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(subtitle, 512, 166);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  textureCache.set(key, tex);
  return tex;
}

export function getNightWindowTexture(): THREE.CanvasTexture {
  const key = 'night-window';
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 1024);
  const rand = seededRand(2027);
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#0D1226');
  grad.addColorStop(0.55, '#1B223D');
  grad.addColorStop(1, '#3A2E35');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Soft moon glow
  const mg = ctx.createRadialGradient(340, 220, 10, 340, 220, 160);
  mg.addColorStop(0, 'rgba(255, 242, 210, 0.92)');
  mg.addColorStop(0.22, 'rgba(244, 219, 170, 0.45)');
  mg.addColorStop(1, 'rgba(244, 219, 170, 0)');
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(340, 220, 160, 0, Math.PI * 2);
  ctx.fill();

  // Stars & golden bokeh
  for (let i = 0; i < 200; i++) {
    const x = rand() * 512;
    const y = rand() * 880;
    const r = rand() > 0.92 ? 2.8 : 0.8 + rand() * 1.4;
    ctx.fillStyle =
      rand() > 0.45 ? `rgba(255,244,218,${0.4 + rand() * 0.6})` : `rgba(220,232,255,${0.3 + rand() * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant warm city silhouette
  ctx.fillStyle = 'rgba(18, 16, 24, 0.9)';
  ctx.fillRect(0, 880, 512, 144);
  for (let x = 0; x < 512; x += 28) {
    const h = 40 + rand() * 90;
    ctx.fillRect(x, 880 - h, 24, h);
    for (let wy = 880 - h + 10; wy < 870; wy += 16) {
      if (rand() > 0.55) {
        ctx.fillStyle = 'rgba(244, 210, 140, 0.65)';
        ctx.fillRect(x + 5, wy, 4, 6);
        ctx.fillRect(x + 14, wy, 4, 6);
        ctx.fillStyle = 'rgba(18, 16, 24, 0.9)';
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function getBookSpreadTexture(title: string, chapterNum: string): THREE.CanvasTexture {
  const key = `book-spread-${chapterNum}-${title}`;
  if (textureCache.has(key)) return textureCache.get(key) as THREE.CanvasTexture;

  const [canvas, ctx] = createCanvas(512, 340);
  // Warm cream parchment spread
  const bg = ctx.createLinearGradient(0, 0, 512, 0);
  bg.addColorStop(0, '#F5ECDA');
  bg.addColorStop(0.47, '#FAF4E8');
  bg.addColorStop(0.5, '#D9C8AA');
  bg.addColorStop(0.53, '#FAF4E8');
  bg.addColorStop(1, '#F5ECDA');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 340);

  // Ornamental gold frames
  ctx.strokeStyle = 'rgba(184, 144, 86, 0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 216, 300);
  ctx.strokeRect(276, 20, 216, 300);

  // Left page poetic heart + chapter
  ctx.textAlign = 'center';
  ctx.fillStyle = '#B89056';
  ctx.font = 'italic 22px "Cormorant Garamond", serif';
  ctx.fillText(`Chapitre ${chapterNum}`, 128, 110);
  ctx.fillStyle = '#C9988E';
  ctx.font = '48px serif';
  ctx.fillText('❦', 128, 175);
  ctx.fillStyle = '#6B5642';
  ctx.font = 'italic 16px "Cormorant Garamond", serif';
  ctx.fillText('Notre Histoire', 128, 224);

  // Right page title & delicate lines
  ctx.fillStyle = '#2C221B';
  ctx.font = '600 21px "Cormorant Garamond", serif';
  ctx.fillText(title, 384, 92);
  ctx.fillStyle = 'rgba(107, 86, 66, 0.35)';
  for (let i = 0; i < 8; i++) {
    const w = i === 7 ? 95 : 155 - (i % 3) * 14;
    ctx.fillRect(384 - w / 2, 126 + i * 20, w, 3.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}
