/**
 * Utilidades de procesamiento de imagen en el navegador:
 * - Quitar fondo (detección automática desde los bordes + tolerancia + suavizado + cuentagotas).
 * - Recortar imagen con proporción libre o fija.
 * - Redimensionado rápido de imágenes pesadas al subirlas.
 */

export interface RemoveBgColor {
  id: string;
  r: number;
  g: number;
  b: number;
}

export interface RemoveBgOptions {
  mode: 'edges' | 'color' | 'light' | 'dark' | 'manual';
  tolerance: number; // 5..120
  feather: number; // 0..40
  contiguous: boolean; // si es true, solo borra conectado desde el borde
  sampleColor?: { r: number; g: number; b: number };
  sampleColors?: RemoveBgColor[]; // múltiples colores para eliminar a la vez
}

function colorDist(
  r1: number,
  g1: number,
  b1: number,
  r2: number,
  g2: number,
  b2: number
): number {
  const dr = r1 - r2;
  const dg = g1 - g2;
  const db = b1 - b2;
  // Distancia perceptual aproximada
  return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
}

function getTargetColorsFromEdges(data: Uint8ClampedArray, w: number, h: number): { r: number; g: number; b: number }[] {
  const samples: { r: number; g: number; b: number }[] = [];
  const stepX = Math.max(1, Math.floor(w / 14));
  const stepY = Math.max(1, Math.floor(h / 14));

  const pushPixel = (x: number, y: number) => {
    const idx = (y * w + x) * 4;
    if (data[idx + 3] < 20) return;
    samples.push({ r: data[idx], g: data[idx + 1], b: data[idx + 2] });
  };

  for (let x = 0; x < w; x += stepX) {
    pushPixel(x, 0);
    pushPixel(x, h - 1);
  }
  for (let y = 0; y < h; y += stepY) {
    pushPixel(0, y);
    pushPixel(w - 1, y);
  }

  // Agrupar colores similares para capturar fondos degradados o levemente variados
  const clusters: { r: number; g: number; b: number; count: number }[] = [];
  for (const s of samples) {
    const existing = clusters.find((c) => colorDist(c.r, c.g, c.b, s.r, s.g, s.b) < 28);
    if (existing) {
      const n = existing.count;
      existing.r = (existing.r * n + s.r) / (n + 1);
      existing.g = (existing.g * n + s.g) / (n + 1);
      existing.b = (existing.b * n + s.b) / (n + 1);
      existing.count += 1;
    } else {
      clusters.push({ ...s, count: 1 });
    }
  }
  clusters.sort((a, b) => b.count - a.count);
  return clusters.slice(0, 4).map(({ r, g, b }) => ({ r, g, b }));
}

export async function removeBackgroundClient(
  src: string,
  options: RemoveBgOptions,
  maxDimension = 1200
): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return src;
  ctx.drawImage(img, 0, 0, w, h);

  const imageData = ctx.getImageData(0, 0, w, h);
  const data = imageData.data;

  let targets: { r: number; g: number; b: number }[] = [];
  if (options.mode === 'manual') {
    targets = [];
  } else if (options.mode === 'light') {
    targets = [{ r: 255, g: 255, b: 255 }, { r: 242, g: 240, b: 235 }];
  } else if (options.mode === 'dark') {
    targets = [{ r: 15, g: 15, b: 18 }, { r: 32, g: 30, b: 34 }];
  } else if (options.mode === 'color') {
    if (options.sampleColors && options.sampleColors.length > 0) {
      targets = options.sampleColors.map(({ r, g, b }) => ({ r, g, b }));
    } else if (options.sampleColor) {
      targets = [options.sampleColor];
    }
  } else {
    const edgeColors = getTargetColorsFromEdges(data, w, h);
    const extraColors = (options.sampleColors ?? []).map(({ r, g, b }) => ({ r, g, b }));
    targets = [...edgeColors, ...extraColors];
  }

  if (targets.length === 0) return canvas.toDataURL('image/png');

  const tol = options.tolerance;
  const feather = Math.max(1, options.feather);
  const minDistAt = (idx: number) => {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    let best = Infinity;
    for (const t of targets) {
      const d = colorDist(r, g, b, t.r, t.g, t.b);
      if (d < best) best = d;
    }
    return best;
  };

  if (options.contiguous) {
    // Flood-fill desde todos los bordes de la imagen
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;

    const tryPush = (x: number, y: number) => {
      if (x < 0 || x >= w || y < 0 || y >= h) return;
      const p = y * w + x;
      if (visited[p]) return;
      const d = minDistAt(p * 4);
      if (d <= tol + feather) {
        visited[p] = 1;
        queue[tail++] = p;
      }
    };

    for (let x = 0; x < w; x++) {
      tryPush(x, 0);
      tryPush(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      tryPush(0, y);
      tryPush(w - 1, y);
    }

    while (head < tail) {
      const p = queue[head++];
      const idx = p * 4;
      const d = minDistAt(idx);
      if (d <= tol) {
        data[idx + 3] = 0;
      } else {
        const alphaFactor = Math.min(1, (d - tol) / feather);
        data[idx + 3] = Math.round(data[idx + 3] * alphaFactor);
      }

      const x = p % w;
      const y = (p - x) / w;
      if (x > 0) tryPush(x - 1, y);
      if (x < w - 1) tryPush(x + 1, y);
      if (y > 0) tryPush(x, y - 1);
      if (y < h - 1) tryPush(x, y + 1);
    }
  } else {
    // Reemplazo global por color
    for (let p = 0; p < w * h; p++) {
      const idx = p * 4;
      const d = minDistAt(idx);
      if (d <= tol) {
        data[idx + 3] = 0;
      } else if (d < tol + feather) {
        const alphaFactor = (d - tol) / feather;
        data[idx + 3] = Math.round(data[idx + 3] * alphaFactor);
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL('image/png');
}

export interface CropRect {
  x: number; // 0..1
  y: number; // 0..1
  w: number; // 0..1
  h: number; // 0..1
}

export async function cropImageClient(src: string, crop: CropRect): Promise<string> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = src;
  });

  const sx = Math.max(0, Math.round(crop.x * img.naturalWidth));
  const sy = Math.max(0, Math.round(crop.y * img.naturalHeight));
  const sw = Math.max(1, Math.round(crop.w * img.naturalWidth));
  const sh = Math.max(1, Math.round(crop.h * img.naturalHeight));

  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return src;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  return canvas.toDataURL('image/png');
}

export async function readFileAsResizedDataUrl(file: File, maxDim = 1600): Promise<string> {
  const raw = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = reject;
    el.src = raw;
  });

  if (Math.max(img.naturalWidth, img.naturalHeight) <= maxDim) return raw;
  const scale = maxDim / Math.max(img.naturalWidth, img.naturalHeight);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.naturalWidth * scale);
  canvas.height = Math.round(img.naturalHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return raw;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return file.type === 'image/png'
    ? canvas.toDataURL('image/png')
    : canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Imágenes demo variadas (SVG data URLs) para probar collages, múltiples imágenes y máscaras.
 */
export function makeDemoPhotoDataUrl(variant: 'coffee' | 'abstract' | 'studio'): string {
  if (variant === 'coffee') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FFE6C7"/>
          <stop offset="55%" stop-color="#FF9A62"/>
          <stop offset="100%" stop-color="#4A2511"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="1500" fill="url(#bg)"/>
      <circle cx="920" cy="300" r="240" fill="#FFB800" opacity="0.88"/>
      <ellipse cx="600" cy="1120" rx="370" ry="90" fill="#2A160B" opacity="0.4"/>
      <rect x="330" y="610" width="540" height="480" rx="46" fill="#FFFBF5"/>
      <path d="M870 700 h90 a90 90 0 0 1 0 190 h-90" fill="none" stroke="#FFFBF5" stroke-width="58" stroke-linecap="round"/>
      <ellipse cx="600" cy="610" rx="270" ry="62" fill="#E8D8C8"/>
      <ellipse cx="600" cy="610" rx="225" ry="46" fill="#6F3E1E"/>
      <path d="M510 470 Q540 390 500 320 M610 450 Q645 365 600 295 M700 475 Q730 400 695 335" fill="none" stroke="#FFFBF5" stroke-width="26" stroke-linecap="round" opacity="0.72"/>
      <circle cx="380" cy="1180" r="46" fill="#1F1A17"/>
      <circle cx="840" cy="1210" r="32" fill="#FFB800"/>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  if (variant === 'studio') {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1200" width="1200" height="1200">
      <rect width="1200" height="1200" fill="#E8EEFF"/>
      <circle cx="310" cy="300" r="210" fill="#2558FF"/>
      <circle cx="880" cy="880" r="260" fill="#E84D8A" opacity="0.85"/>
      <rect x="260" y="340" width="680" height="520" rx="40" fill="#1F1A17"/>
      <circle cx="600" cy="600" r="190" fill="#FFB800"/>
      <circle cx="600" cy="600" r="105" fill="#FFFBF5"/>
      <circle cx="600" cy="600" r="46" fill="#FF5A36"/>
      <rect x="330" y="405" width="120" height="36" rx="18" fill="#14A86B"/>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500" width="1200" height="1500">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#FFE0B2"/>
        <stop offset="48%" stop-color="#FF7F5C"/>
        <stop offset="100%" stop-color="#2558FF"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="1500" fill="url(#sky)"/>
    <circle cx="860" cy="360" r="195" fill="#FFB800"/>
    <path d="M0 980 Q320 790 640 940 T1200 880 V1500 H0 Z" fill="#1F1A17" opacity="0.28"/>
    <path d="M0 1120 Q420 960 820 1100 T1200 1040 V1500 H0 Z" fill="#14A86B" opacity="0.45"/>
    <rect x="240" y="540" width="720" height="560" rx="48" fill="#FFFBF5"/>
    <circle cx="600" cy="820" r="185" fill="#FF5A36"/>
    <circle cx="600" cy="820" r="115" fill="#FFB800"/>
    <circle cx="600" cy="820" r="56" fill="#1F1A17"/>
    <rect x="350" y="610" width="210" height="44" rx="22" fill="#1F1A17"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
