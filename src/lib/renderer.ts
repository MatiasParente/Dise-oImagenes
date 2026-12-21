import JSZip from 'jszip';
import { applyPalette, GIFEncoder, quantize } from 'gifenc';
import {
  CanvasElement,
  ClientProfile,
  DesignRecipe,
  ImageCanvasElement,
  ImageFillConfig,
  LineCanvasElement,
  MaskGroupConfig,
  ShapeCanvasElement,
  ShapeKind,
  StickerCanvasElement,
  TextCanvasElement,
} from '../types/studio';
import { PLATFORMS } from './defaults';

// Caché en memoria de HTMLImageElement para que el arrastre en el lienzo sea ultra fluido
const imageCache = new Map<string, HTMLImageElement>();

export function getCachedImage(src?: string | null): HTMLImageElement | null {
  if (!src) return null;
  const cached = imageCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) return cached;
  return null;
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing && existing.complete && existing.naturalWidth > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = reject;
    img.src = src;
  });
}

export async function preloadRecipeImages(
  recipe: DesignRecipe,
  extraUrls: (string | null | undefined)[] = []
): Promise<Map<string, HTMLImageElement>> {
  const urls = new Set<string>();
  for (const u of extraUrls) if (u) urls.add(u);
  for (const el of recipe.elements ?? []) {
    if (el.type === 'image' && el.src) urls.add(el.src);
    if ((el.type === 'shape' || el.type === 'text' || el.type === 'sticker') && el.imageFill?.src) {
      urls.add(el.imageFill.src);
    }
  }
  for (const mg of Object.values(recipe.maskGroups ?? {})) {
    if (mg.src) urls.add(mg.src);
  }

  await Promise.all(
    Array.from(urls).map((u) =>
      loadImageElement(u).catch(() => null)
    )
  );
  return imageCache;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function traceShapePath(
  ctx: CanvasRenderingContext2D,
  shape: ShapeKind,
  x: number,
  y: number,
  w: number,
  h: number,
  borderRadius = 24
) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  if (shape === 'circle') {
    ctx.beginPath();
    ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.closePath();
  } else if (shape === 'rounded') {
    roundRectPath(ctx, x, y, w, h, borderRadius);
  } else if (shape === 'triangle') {
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (shape === 'diamond') {
    ctx.beginPath();
    ctx.moveTo(cx, y);
    ctx.lineTo(x + w, cy);
    ctx.lineTo(cx, y + h);
    ctx.lineTo(x, cy);
    ctx.closePath();
  } else if (shape === 'star') {
    const spikes = 5;
    const outerX = w / 2;
    const outerY = h / 2;
    const innerX = outerX * 0.44;
    const innerY = outerY * 0.44;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rx = i % 2 === 0 ? outerX : innerX;
      const ry = i % 2 === 0 ? outerY : innerY;
      const angle = (i * Math.PI) / spikes - Math.PI / 2;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shape === 'hexagon') {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3 - Math.PI / 6;
      const px = cx + Math.cos(angle) * (w / 2);
      const py = cy + Math.sin(angle) * (h / 2);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shape === 'arch') {
    const r = Math.min(w / 2, h * 0.65);
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, cx, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
  } else if (shape === 'blob') {
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.04);
    ctx.bezierCurveTo(x + w * 0.92, y - h * 0.02, x + w * 1.04, y + h * 0.36, x + w * 0.92, cy + h * 0.1);
    ctx.bezierCurveTo(x + w * 0.86, y + h * 0.98, x + w * 0.45, y + h * 1.04, x + w * 0.18, y + h * 0.82);
    ctx.bezierCurveTo(x - w * 0.05, y + h * 0.62, x + w * 0.02, y + h * 0.14, cx, y + h * 0.04);
    ctx.closePath();
  } else if (shape === 'pentagon') {
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i * 2 * Math.PI) / 5 - Math.PI / 2;
      const px = cx + Math.cos(a) * (w / 2);
      const py = cy + Math.sin(a) * (h / 2);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shape === 'parallelogram') {
    const skew = w * 0.18;
    ctx.beginPath();
    ctx.moveTo(x + skew, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w - skew, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
  } else if (shape === 'pill') {
    roundRectPath(ctx, x, y, w, h, Math.min(w, h) / 2);
  } else if (shape === 'cross') {
    const t = 0.32;
    ctx.beginPath();
    ctx.moveTo(x + w * t, y);
    ctx.lineTo(x + w * (1 - t), y);
    ctx.lineTo(x + w * (1 - t), y + h * t);
    ctx.lineTo(x + w, y + h * t);
    ctx.lineTo(x + w, y + h * (1 - t));
    ctx.lineTo(x + w * (1 - t), y + h * (1 - t));
    ctx.lineTo(x + w * (1 - t), y + h);
    ctx.lineTo(x + w * t, y + h);
    ctx.lineTo(x + w * t, y + h * (1 - t));
    ctx.lineTo(x, y + h * (1 - t));
    ctx.lineTo(x, y + h * t);
    ctx.lineTo(x + w * t, y + h * t);
    ctx.closePath();
  } else if (shape === 'heart') {
    ctx.beginPath();
    ctx.moveTo(cx, y + h * 0.92);
    ctx.bezierCurveTo(x + w * 0.08, y + h * 0.62, x - w * 0.02, y + h * 0.25, x + w * 0.25, y + h * 0.12);
    ctx.bezierCurveTo(x + w * 0.4, y + h * 0.04, cx, y + h * 0.18, cx, y + h * 0.28);
    ctx.bezierCurveTo(cx, y + h * 0.18, x + w * 0.6, y + h * 0.04, x + w * 0.75, y + h * 0.12);
    ctx.bezierCurveTo(x + w * 1.02, y + h * 0.25, x + w * 0.92, y + h * 0.62, cx, y + h * 0.92);
    ctx.closePath();
  } else if (shape === 'ring') {
    const outerRx = w / 2;
    const outerRy = h / 2;
    const innerScale = 0.62;
    ctx.beginPath();
    ctx.ellipse(cx, cy, outerRx, outerRy, 0, 0, Math.PI * 2);
    ctx.moveTo(cx + outerRx * innerScale, cy);
    ctx.ellipse(cx, cy, outerRx * innerScale, outerRy * innerScale, 0, 0, Math.PI * 2, true);
    ctx.closePath();
  } else {
    if (borderRadius > 0) roundRectPath(ctx, x, y, w, h, borderRadius);
    else {
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.closePath();
    }
  }
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);

  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  } else {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  }

  const dx = x + (w - drawW) / 2 + (offsetX / 100) * w;
  const dy = y + (h - drawH) / 2 + (offsetY / 100) * h;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawContainImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / Math.max(1, h);

  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawW = w * zoom;
    drawH = drawW / imgRatio;
  } else {
    drawH = h * zoom;
    drawW = drawH * imgRatio;
  }
  const dx = x + (w - drawW) / 2 + (offsetX / 100) * w;
  const dy = y + (h - drawH) / 2 + (offsetY / 100) * h;
  ctx.drawImage(img, dx, dy, drawW, drawH);
}

function hexToRgba(hex: string, alpha: number): string {
  if (!hex || hex === 'transparent') return 'rgba(0,0,0,0)';
  const clean = hex.replace('#', '');
  if (clean.length !== 6 && clean.length !== 3) return `rgba(31,26,23,${alpha})`;
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

function buildFilter(opts: {
  brightness?: number;
  contrast?: number;
  saturate?: number;
  grayscale?: number;
  warmth?: number;
  blur?: number;
}): string {
  const parts: string[] = [
    `brightness(${opts.brightness ?? 1})`,
    `contrast(${opts.contrast ?? 1})`,
    `saturate(${opts.saturate ?? 1})`,
  ];
  if ((opts.grayscale ?? 0) > 0) parts.push(`grayscale(${opts.grayscale})`);
  if ((opts.warmth ?? 0) > 0) parts.push(`sepia(${Math.min(0.65, opts.warmth ?? 0)})`);
  if ((opts.blur ?? 0) > 0) parts.push(`blur(${opts.blur}px)`);
  return parts.join(' ');
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const next = `${current} ${words[i]}`;
      if (ctx.measureText(next).width <= maxWidth) {
        current = next;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

function getElementPixelBox(el: CanvasElement, w: number, h: number) {
  return {
    x: (el.x / 100) * w,
    y: (el.y / 100) * h,
    w: (el.w / 100) * w,
    h: (el.h / 100) * h,
  };
}

function computeAnimationTransform(
  el: CanvasElement,
  animTimeSec: number | undefined,
  w: number,
  h: number
): { opacity: number; tx: number; ty: number; scale: number; rotDeg: number } {
  const anim = el.animation;
  if (animTimeSec === undefined || !anim || anim.preset === 'none') {
    return { opacity: 1, tx: 0, ty: 0, scale: 1, rotDeg: 0 };
  }

  const delay = Math.max(0, anim.delay ?? 0);
  const dur = Math.max(0.25, anim.duration ?? 0.9);
  const localT = animTimeSec - delay;

  // Ease-out cubic
  const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const easeBack = (t: number) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  if (anim.preset === 'float') {
    return {
      opacity: 1,
      tx: 0,
      ty: Math.sin((animTimeSec / dur) * Math.PI * 2) * h * 0.016,
      scale: 1,
      rotDeg: Math.sin((animTimeSec / dur) * Math.PI * 2) * 1.4,
    };
  }
  if (anim.preset === 'pulse') {
    const s = 1 + Math.sin((animTimeSec / dur) * Math.PI * 2) * 0.055;
    return { opacity: 1, tx: 0, ty: 0, scale: s, rotDeg: 0 };
  }
  if (anim.preset === 'wiggle') {
    return {
      opacity: 1,
      tx: 0,
      ty: 0,
      scale: 1,
      rotDeg: Math.sin((animTimeSec / dur) * Math.PI * 2) * 5,
    };
  }
  if (anim.preset === 'spin_slow') {
    return {
      opacity: 1,
      tx: 0,
      ty: 0,
      scale: 1,
      rotDeg: (animTimeSec / Math.max(1.5, dur * 3)) * 360,
    };
  }

  // Animaciones de entrada
  const p = clamp01(localT / dur);
  const e = easeOut(p);

  if (anim.preset === 'fade') {
    return { opacity: e, tx: 0, ty: 0, scale: 1, rotDeg: 0 };
  }
  if (anim.preset === 'pop') {
    const s = localT <= 0 ? 0.01 : Math.max(0.01, easeBack(p));
    return { opacity: Math.min(1, p * 2.2), tx: 0, ty: 0, scale: s, rotDeg: 0 };
  }
  if (anim.preset === 'slide_up') {
    return { opacity: e, tx: 0, ty: (1 - e) * h * 0.14, scale: 1, rotDeg: 0 };
  }
  if (anim.preset === 'slide_down') {
    return { opacity: e, tx: 0, ty: -(1 - e) * h * 0.14, scale: 1, rotDeg: 0 };
  }
  if (anim.preset === 'slide_left') {
    return { opacity: e, tx: (1 - e) * w * 0.18, ty: 0, scale: 1, rotDeg: 0 };
  }
  if (anim.preset === 'slide_right') {
    return { opacity: e, tx: -(1 - e) * w * 0.18, ty: 0, scale: 1, rotDeg: 0 };
  }
  return { opacity: 1, tx: 0, ty: 0, scale: 1, rotDeg: 0 };
}

function withElementTransform(
  ctx: CanvasRenderingContext2D,
  el: CanvasElement,
  w: number,
  h: number,
  drawFn: (box: { x: number; y: number; w: number; h: number }) => void,
  animTimeSec?: number
) {
  const box = getElementPixelBox(el, w, h);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const a = computeAnimationTransform(el, animTimeSec, w, h);
  ctx.save();
  ctx.globalAlpha *= Math.max(0, Math.min(1, (el.opacity ?? 1) * a.opacity));
  if (el.rotation || a.tx || a.ty || a.scale !== 1 || a.rotDeg) {
    ctx.translate(cx + a.tx, cy + a.ty);
    if (el.rotation || a.rotDeg) ctx.rotate(((el.rotation + a.rotDeg) * Math.PI) / 180);
    if (a.scale !== 1) ctx.scale(a.scale, a.scale);
    ctx.translate(-cx, -cy);
  }
  drawFn(box);
  ctx.restore();
}

function drawFillImageInsideClip(
  ctx: CanvasRenderingContext2D,
  fill: ImageFillConfig,
  box: { x: number; y: number; w: number; h: number },
  canvasW: number,
  canvasH: number,
  images: Map<string, HTMLImageElement>
) {
  const img = images.get(fill.src) ?? getCachedImage(fill.src);
  if (!img) return;
  ctx.save();
  ctx.filter = buildFilter({
    brightness: fill.brightness,
    contrast: fill.contrast,
    saturate: fill.saturate,
    grayscale: fill.grayscale,
  });
  if (fill.mode === 'canvas') {
    drawCoverImage(ctx, img, 0, 0, canvasW, canvasH, fill.zoom || 1, fill.offsetX || 0, fill.offsetY || 0);
  } else {
    drawCoverImage(ctx, img, box.x, box.y, box.w, box.h, fill.zoom || 1, fill.offsetX || 0, fill.offsetY || 0);
  }
  ctx.restore();
}

function drawImageElement(
  ctx: CanvasRenderingContext2D,
  el: ImageCanvasElement,
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  images: Map<string, HTMLImageElement>,
  animTimeSec?: number
) {
  const img = images.get(el.src) ?? getCachedImage(el.src);
  withElementTransform(ctx, el, canvasW, canvasH, (box) => {
    const r = Math.max(0, el.borderRadius * baseUnit);
    const clipFn = () => {
      if (el.clipShape) traceShapePath(ctx, el.clipShape, box.x, box.y, box.w, box.h, r);
      else roundRectPath(ctx, box.x, box.y, box.w, box.h, r);
    };

    // Sombra suave exterior
    if (el.shadow) {
      ctx.save();
      ctx.shadowColor = 'rgba(20, 15, 12, 0.28)';
      ctx.shadowBlur = 34 * baseUnit;
      ctx.shadowOffsetY = 14 * baseUnit;
      clipFn();
      ctx.fillStyle = el.borderWidth > 0 ? el.borderColor || '#FFFFFF' : 'rgba(255,255,255,0.01)';
      if (img) ctx.fill();
      ctx.restore();
    }

    // Borde editorial
    if (el.borderWidth > 0) {
      const bw = el.borderWidth * baseUnit;
      ctx.save();
      if (el.clipShape) {
        traceShapePath(ctx, el.clipShape, box.x - bw, box.y - bw, box.w + bw * 2, box.h + bw * 2, r + bw * 0.4);
      } else {
        roundRectPath(ctx, box.x - bw, box.y - bw, box.w + bw * 2, box.h + bw * 2, r + bw * 0.4);
      }
      ctx.fillStyle = el.borderColor || '#FFFFFF';
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    clipFn();
    ctx.clip();

    if (img) {
      ctx.save();
      if (el.flipH || el.flipV) {
        const cx = box.x + box.w / 2;
        const cy = box.y + box.h / 2;
        ctx.translate(cx, cy);
        ctx.scale(el.flipH ? -1 : 1, el.flipV ? -1 : 1);
        ctx.translate(-cx, -cy);
      }
      ctx.filter = buildFilter({
        brightness: el.brightness,
        contrast: el.contrast,
        saturate: el.saturate,
        grayscale: el.grayscale,
        warmth: el.warmth,
        blur: el.blur * baseUnit,
      });
      if (el.fit === 'contain') {
        drawContainImage(ctx, img, box.x, box.y, box.w, box.h, el.zoom || 1, el.offsetX || 0, el.offsetY || 0);
      } else {
        drawCoverImage(ctx, img, box.x, box.y, box.w, box.h, el.zoom || 1, el.offsetX || 0, el.offsetY || 0);
      }
      ctx.restore();

      if (el.warmth < -0.01) {
        ctx.fillStyle = `rgba(37,88,255,${Math.min(0.26, Math.abs(el.warmth) * 0.45)})`;
        ctx.fillRect(box.x, box.y, box.w, box.h);
      }
    } else {
      ctx.fillStyle = 'rgba(255,251,245,0.28)';
      ctx.fillRect(box.x, box.y, box.w, box.h);
      ctx.strokeStyle = 'rgba(31,26,23,0.35)';
      ctx.setLineDash([8 * baseUnit, 8 * baseUnit]);
      ctx.lineWidth = Math.max(1.5, 2.5 * baseUnit);
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      ctx.setLineDash([]);
      ctx.fillStyle = '#1F1A17';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.max(11, Math.round(24 * baseUnit))}px "Bricolage Grotesque", sans-serif`;
      ctx.fillText('Subir imagen', box.x + box.w / 2, box.y + box.h / 2);
    }
    ctx.restore();
  }, animTimeSec);
}

function drawShapeElement(
  ctx: CanvasRenderingContext2D,
  el: ShapeCanvasElement,
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  images: Map<string, HTMLImageElement>,
  maskMode = false,
  animTimeSec?: number
) {
  withElementTransform(ctx, el, canvasW, canvasH, (box) => {
    const r = el.borderRadius * baseUnit;
    if (!maskMode && el.shadow) {
      ctx.save();
      ctx.shadowColor = 'rgba(20, 15, 12, 0.22)';
      ctx.shadowBlur = 28 * baseUnit;
      ctx.shadowOffsetY = 12 * baseUnit;
      traceShapePath(ctx, el.shape, box.x, box.y, box.w, box.h, r);
      ctx.fillStyle = maskMode ? '#000' : el.fill === 'transparent' ? 'rgba(0,0,0,0)' : el.fill;
      ctx.fill();
      ctx.restore();
    }

    traceShapePath(ctx, el.shape, box.x, box.y, box.w, box.h, r);

    if (maskMode) {
      ctx.fillStyle = '#000000';
      ctx.fill();
      return;
    }

    if (el.imageFill?.src) {
      ctx.save();
      ctx.clip();
      drawFillImageInsideClip(ctx, el.imageFill, box, canvasW, canvasH, images);
      ctx.restore();
    } else if (el.fill && el.fill !== 'transparent') {
      ctx.fillStyle = el.fill;
      ctx.fill();
    }

    if (el.strokeWidth > 0 && el.stroke && el.stroke !== 'transparent') {
      traceShapePath(ctx, el.shape, box.x, box.y, box.w, box.h, r);
      ctx.strokeStyle = el.stroke;
      ctx.lineWidth = el.strokeWidth * baseUnit;
      ctx.stroke();
    }
  }, animTimeSec);
}

function drawTextElement(
  ctx: CanvasRenderingContext2D,
  el: TextCanvasElement,
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  images: Map<string, HTMLImageElement>,
  maskMode = false,
  animTimeSec?: number,
  padX = 0,
  padY = 0
) {
  withElementTransform(ctx, el, canvasW, canvasH, (box) => {
    const fontSize = Math.max(8, Math.round(el.fontSize * baseUnit));
    const displayText = el.uppercase ? el.text.toUpperCase() : el.text;

    ctx.font = `${el.fontStyle} ${el.fontWeight} ${fontSize}px "${el.fontFamily}", sans-serif`;
    ctx.textBaseline = 'top';
    ctx.textAlign = el.align;

    if ('letterSpacing' in ctx && el.letterSpacing) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(el.letterSpacing * baseUnit).toFixed(2)}px`;
    }

    const lines = wrapTextLines(ctx, displayText || ' ', Math.max(20, box.w));
    const lineH = fontSize * (el.lineHeight || 1.12);

    if (!maskMode && el.bgColor && el.bgColor !== 'transparent') {
      const pad = (el.bgPadding ?? 16) * baseUnit;
      const rad = (el.bgRadius ?? 20) * baseUnit;
      const maxLineW = Math.min(box.w, Math.max(10, ...lines.map((l) => ctx.measureText(l).width)));
      let bgX = box.x - pad;
      if (el.align === 'center') bgX = box.x + (box.w - maxLineW) / 2 - pad;
      else if (el.align === 'right') bgX = box.x + box.w - maxLineW - pad;
      const bgH = lines.length * lineH - (lineH - fontSize) + pad * 1.4;
      const bgW = maxLineW + pad * 2;
      ctx.save();
      if (el.shadow) {
        ctx.shadowColor = 'rgba(20,15,12,0.18)';
        ctx.shadowBlur = 18 * baseUnit;
        ctx.shadowOffsetY = 8 * baseUnit;
      }
      ctx.fillStyle = el.bgColor;
      roundRectPath(ctx, bgX, box.y - pad * 0.55, bgW, bgH, rad);
      ctx.fill();
      ctx.restore();
    }

    const drawTextOps = (targetCtx: CanvasRenderingContext2D, fillStyle: string) => {
      targetCtx.font = ctx.font;
      targetCtx.textBaseline = 'top';
      targetCtx.textAlign = el.align;
      if ('letterSpacing' in targetCtx && el.letterSpacing) {
        (targetCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(el.letterSpacing * baseUnit).toFixed(2)}px`;
      }
      const tx = el.align === 'center' ? box.x + box.w / 2 : el.align === 'right' ? box.x + box.w : box.x;
      lines.forEach((line, idx) => {
        const ly = box.y + idx * lineH;
        if (!maskMode && el.strokeWidth > 0 && el.strokeColor && el.strokeColor !== 'transparent') {
          targetCtx.strokeStyle = el.strokeColor;
          targetCtx.lineWidth = el.strokeWidth * baseUnit * 2;
          targetCtx.lineJoin = 'round';
          targetCtx.strokeText(line, tx, ly);
        }
        targetCtx.fillStyle = fillStyle;
        targetCtx.fillText(line, tx, ly);

        if (el.underline) {
          const mw = targetCtx.measureText(line).width;
          const ux = el.align === 'center' ? tx - mw / 2 : el.align === 'right' ? tx - mw : tx;
          targetCtx.fillRect(ux, ly + fontSize * 1.03, mw, Math.max(1.5, fontSize * 0.075));
        }
      });
    };

    if (maskMode) {
      drawTextOps(ctx, '#000000');
      return;
    }

    if (el.imageFill?.src) {
      const off = document.createElement('canvas');
      off.width = canvasW + padX * 2;
      off.height = canvasH + padY * 2;
      const octx = off.getContext('2d');
      if (octx) {
        octx.translate(padX, padY);
        drawTextOps(octx, '#000000');
        octx.globalCompositeOperation = 'source-in';
        drawFillImageInsideClip(octx, el.imageFill, box, canvasW, canvasH, images);
        ctx.drawImage(off, -padX, -padY);
      }
      return;
    }

    ctx.save();
    if (el.shadow && (!el.bgColor || el.bgColor === 'transparent')) {
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 16 * baseUnit;
      ctx.shadowOffsetY = 5 * baseUnit;
    }
    drawTextOps(ctx, el.color);
    ctx.restore();
  }, animTimeSec);
}

function traceStickerVector(
  ctx: CanvasRenderingContext2D,
  el: StickerCanvasElement,
  box: { x: number; y: number; w: number; h: number },
  baseUnit: number,
  maskMode = false
) {
  const { x, y, w, h } = box;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const col = maskMode ? '#000000' : el.color;
  const col2 = maskMode ? '#000000' : el.secondaryColor || '#FFFBF5';

  ctx.save();
  if (el.sticker === 'starburst') {
    const spikes = 16;
    const rxOuter = w * 0.5;
    const ryOuter = h * 0.5;
    const rxInner = w * 0.4;
    const ryInner = h * 0.4;
    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rx = i % 2 === 0 ? rxOuter : rxInner;
      const ry = i % 2 === 0 ? ryOuter : ryInner;
      const a = (i * Math.PI) / spikes;
      const px = cx + Math.cos(a) * rx;
      const py = cy + Math.sin(a) * ry;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    if (!maskMode && el.label) {
      ctx.fillStyle = col2;
      ctx.font = `800 ${Math.max(9, Math.round(Math.min(w, h) * 0.19))}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.label.toUpperCase(), cx, cy);
    }
  } else if (el.sticker === 'tape') {
    ctx.fillStyle = maskMode ? '#000000' : hexToRgba(el.color || '#F3E5B5', 0.78);
    ctx.beginPath();
    ctx.moveTo(x + w * 0.03, y);
    ctx.lineTo(x + w * 0.97, y + h * 0.04);
    ctx.lineTo(x + w, y + h * 0.25);
    ctx.lineTo(x + w * 0.96, y + h * 0.5);
    ctx.lineTo(x + w, y + h * 0.78);
    ctx.lineTo(x + w * 0.95, y + h);
    ctx.lineTo(x + w * 0.04, y + h * 0.95);
    ctx.lineTo(x, y + h * 0.65);
    ctx.lineTo(x + w * 0.04, y + h * 0.35);
    ctx.closePath();
    ctx.fill();
  } else if (el.sticker === 'arrow_curved') {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.09);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.78);
    ctx.quadraticCurveTo(x + w * 0.38, y + h * 0.08, x + w * 0.88, y + h * 0.42);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.68, y + h * 0.16);
    ctx.lineTo(x + w * 0.9, y + h * 0.43);
    ctx.lineTo(x + w * 0.6, y + h * 0.56);
    ctx.stroke();
  } else if (el.sticker === 'sparkles') {
    const drawFourPoint = (px: number, py: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(px, py - s);
      ctx.quadraticCurveTo(px + s * 0.18, py - s * 0.18, px + s, py);
      ctx.quadraticCurveTo(px + s * 0.18, py + s * 0.18, px, py + s);
      ctx.quadraticCurveTo(px - s * 0.18, py + s * 0.18, px - s, py);
      ctx.quadraticCurveTo(px - s * 0.18, py - s * 0.18, px, py - s);
      ctx.closePath();
      ctx.fill();
    };
    ctx.fillStyle = col;
    drawFourPoint(x + w * 0.42, y + h * 0.52, Math.min(w, h) * 0.4);
    ctx.fillStyle = col2;
    drawFourPoint(x + w * 0.78, y + h * 0.24, Math.min(w, h) * 0.2);
    drawFourPoint(x + w * 0.76, y + h * 0.78, Math.min(w, h) * 0.13);
  } else if (el.sticker === 'burst_lines') {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.08);
    ctx.lineCap = 'round';
    const rays = [
      [0.2, 0.8, 0.05, 0.5],
      [0.36, 0.55, 0.26, 0.12],
      [0.62, 0.52, 0.7, 0.1],
      [0.78, 0.72, 0.96, 0.44],
    ];
    for (const [x1, y1, x2, y2] of rays) {
      ctx.beginPath();
      ctx.moveTo(x + w * x1, y + h * y1);
      ctx.lineTo(x + w * x2, y + h * y2);
      ctx.stroke();
    }
  } else if (el.sticker === 'check_seal') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(cx, cy, w * 0.46, h * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!maskMode) {
      ctx.strokeStyle = col2;
      ctx.lineWidth = Math.max(2.5, Math.min(w, h) * 0.11);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.29, y + h * 0.52);
      ctx.lineTo(x + w * 0.44, y + h * 0.67);
      ctx.lineTo(x + w * 0.73, y + h * 0.36);
      ctx.stroke();
    }
  } else if (el.sticker === 'frame_corner') {
    const len = Math.min(w, h) * 0.2;
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, 6 * baseUnit);
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(x, y + len); ctx.lineTo(x, y); ctx.lineTo(x + len, y);
    ctx.moveTo(x + w - len, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + len);
    ctx.moveTo(x, y + h - len); ctx.lineTo(x, y + h); ctx.lineTo(x + len, y + h);
    ctx.moveTo(x + w - len, y + h); ctx.lineTo(x + w, y + h); ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  } else if (el.sticker === 'speech_bubble') {
    const bodyH = h * 0.78;
    ctx.fillStyle = col;
    roundRectPath(ctx, x, y, w, bodyH, Math.min(w, bodyH) * 0.32);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22, y + bodyH - 2);
    ctx.lineTo(x + w * 0.16, y + h);
    ctx.lineTo(x + w * 0.42, y + bodyH - 2);
    ctx.closePath();
    ctx.fill();
    if (!maskMode && el.label) {
      ctx.fillStyle = col2;
      ctx.font = `700 ${Math.max(10, Math.round(bodyH * 0.34))}px "Bricolage Grotesque", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.label, cx, y + bodyH / 2);
    }
  } else if (el.sticker === 'scribble_underline') {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, h * 0.22);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.02, y + h * 0.6);
    ctx.quadraticCurveTo(x + w * 0.28, y + h * 0.18, x + w * 0.55, y + h * 0.54);
    ctx.quadraticCurveTo(x + w * 0.78, y + h * 0.85, x + w * 0.98, y + h * 0.34);
    ctx.stroke();
  } else if (el.sticker === 'badge_ribbon') {
    roundRectPath(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = col;
    ctx.fill();
    if (!maskMode) {
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.arc(x + h * 0.52, cy, h * 0.16, 0, Math.PI * 2);
      ctx.fill();
      if (el.label) {
        ctx.font = `700 ${Math.max(9, Math.round(h * 0.42))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(el.label.toUpperCase(), x + h * 0.9, cy + 1);
      }
    }
  } else if (el.sticker === 'crown') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.08, y + h * 0.88);
    ctx.lineTo(x + w * 0.16, y + h * 0.2);
    ctx.lineTo(x + w * 0.36, y + h * 0.52);
    ctx.lineTo(cx, y + h * 0.1);
    ctx.lineTo(x + w * 0.64, y + h * 0.52);
    ctx.lineTo(x + w * 0.84, y + h * 0.2);
    ctx.lineTo(x + w * 0.92, y + h * 0.88);
    ctx.closePath();
    ctx.fill();
  } else if (el.sticker === 'wave_band') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y + h * 0.5);
    ctx.quadraticCurveTo(x + w * 0.2, y, x + w * 0.38, y + h * 0.5);
    ctx.quadraticCurveTo(x + w * 0.56, y + h, x + w * 0.74, y + h * 0.48);
    ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.1, x + w, y + h * 0.45);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
  } else if (el.sticker === 'price_tag') {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.06, y + h * 0.12);
    ctx.lineTo(x + w * 0.72, y + h * 0.12);
    ctx.lineTo(x + w * 0.96, cy);
    ctx.lineTo(x + w * 0.72, y + h * 0.88);
    ctx.lineTo(x + w * 0.06, y + h * 0.88);
    ctx.closePath();
    ctx.fill();
    if (!maskMode) {
      ctx.fillStyle = col2;
      ctx.beginPath();
      ctx.arc(x + w * 0.22, cy, Math.min(w, h) * 0.1, 0, Math.PI * 2);
      ctx.fill();
      if (el.label) {
        ctx.font = `800 ${Math.max(9, Math.round(h * 0.32))}px "Bricolage Grotesque", sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(el.label, x + w * 0.32, cy + 1);
      }
    }
  } else if (el.sticker === 'swirl') {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.09);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + w * 0.18, y + h * 0.84);
    ctx.bezierCurveTo(x + w * 0.05, y + h * 0.1, x + w * 0.92, y + h * 0.05, x + w * 0.84, y + h * 0.56);
    ctx.bezierCurveTo(x + w * 0.78, y + h * 0.92, x + w * 0.38, y + h * 0.88, x + w * 0.42, y + h * 0.52);
    ctx.bezierCurveTo(x + w * 0.45, y + h * 0.3, x + w * 0.68, y + h * 0.32, x + w * 0.63, y + h * 0.52);
    ctx.stroke();
  } else if (el.sticker === 'dots_cluster') {
    ctx.fillStyle = col;
    const cols = 4;
    const rows = 3;
    const r = Math.max(2, Math.min(w / cols, h / rows) * 0.26);
    for (let c = 0; c < cols; c++) {
      for (let ro = 0; ro < rows; ro++) {
        ctx.beginPath();
        ctx.arc(x + ((c + 0.5) / cols) * w, y + ((ro + 0.5) / rows) * h, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (el.sticker === 'sunburst_lines') {
    ctx.strokeStyle = col;
    ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.06);
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const rad = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(rad) * w * 0.16, cy + Math.sin(rad) * h * 0.16);
      ctx.lineTo(cx + Math.cos(rad) * w * 0.48, cy + Math.sin(rad) * h * 0.48);
      ctx.stroke();
    }
  } else if (el.sticker === 'ticket') {
    ctx.fillStyle = col;
    const nr = Math.min(w, h) * 0.14;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, cy - nr);
    ctx.arc(x + w, cy, nr, -Math.PI / 2, Math.PI / 2, true);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x, cy + nr);
    ctx.arc(x, cy, nr, Math.PI / 2, -Math.PI / 2, true);
    ctx.closePath();
    ctx.fill();
    if (!maskMode) {
      ctx.strokeStyle = col2;
      ctx.setLineDash([6 * baseUnit, 5 * baseUnit]);
      ctx.lineWidth = Math.max(1.5, 3 * baseUnit);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.28, y + h * 0.12);
      ctx.lineTo(x + w * 0.28, y + h * 0.88);
      ctx.stroke();
      ctx.setLineDash([]);
      if (el.label) {
        ctx.fillStyle = col2;
        ctx.font = `800 ${Math.max(9, Math.round(h * 0.34))}px "JetBrains Mono", monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(el.label.toUpperCase(), x + w * 0.62, cy + 1);
      }
    }
  } else if (el.sticker === 'cursor_click') {
    ctx.fillStyle = col2;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.32, y + h * 0.24);
    ctx.lineTo(x + w * 0.32, y + h * 0.9);
    ctx.lineTo(x + w * 0.5, y + h * 0.7);
    ctx.lineTo(x + w * 0.68, y + h * 0.95);
    ctx.lineTo(x + w * 0.78, y + h * 0.87);
    ctx.lineTo(x + w * 0.6, y + h * 0.63);
    ctx.lineTo(x + w * 0.84, y + h * 0.6);
    ctx.closePath();
    ctx.fill();
    if (!maskMode) {
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.065);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.22, y + h * 0.16); ctx.lineTo(x + w * 0.1, y + h * 0.06);
      ctx.moveTo(x + w * 0.4, y + h * 0.12); ctx.lineTo(x + w * 0.4, y + h * 0.02);
      ctx.moveTo(x + w * 0.16, y + h * 0.34); ctx.lineTo(x + w * 0.04, y + h * 0.34);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawStickerElement(
  ctx: CanvasRenderingContext2D,
  el: StickerCanvasElement,
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  images: Map<string, HTMLImageElement>,
  maskMode = false,
  animTimeSec?: number,
  padX = 0,
  padY = 0
) {
  withElementTransform(ctx, el, canvasW, canvasH, (box) => {
    if (!maskMode && el.shadow) {
      ctx.save();
      ctx.shadowColor = 'rgba(20,15,12,0.22)';
      ctx.shadowBlur = 18 * baseUnit;
      ctx.shadowOffsetY = 8 * baseUnit;
      traceStickerVector(ctx, el, box, baseUnit, false);
      ctx.restore();
      return;
    }
    if (!maskMode && el.imageFill?.src) {
      const off = document.createElement('canvas');
      off.width = canvasW + padX * 2;
      off.height = canvasH + padY * 2;
      const octx = off.getContext('2d');
      if (octx) {
        octx.translate(padX, padY);
        traceStickerVector(octx, el, box, baseUnit, true);
        octx.globalCompositeOperation = 'source-in';
        drawFillImageInsideClip(octx, el.imageFill, box, canvasW, canvasH, images);
        ctx.drawImage(off, -padX, -padY);
      }
      return;
    }
    traceStickerVector(ctx, el, box, baseUnit, maskMode);
  }, animTimeSec);
}

function drawLineElement(
  ctx: CanvasRenderingContext2D,
  el: LineCanvasElement,
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  animTimeSec?: number
) {
  withElementTransform(ctx, el, canvasW, canvasH, (box) => {
    const cy = box.y + box.h / 2;
    const lw = Math.max(1.5, el.strokeWidth * baseUnit);
    ctx.strokeStyle = el.color;
    ctx.fillStyle = el.color;
    ctx.lineWidth = lw;
    ctx.lineCap = 'round';
    if (el.lineStyle === 'dashed') ctx.setLineDash([lw * 3, lw * 2.2]);
    else if (el.lineStyle === 'dotted') ctx.setLineDash([lw * 0.6, lw * 2.2]);
    else ctx.setLineDash([]);

    const headSize = lw * 3.2;
    const startX = el.lineStyle === 'double_arrow' ? box.x + headSize : box.x;
    const endX = el.lineStyle === 'arrow_right' || el.lineStyle === 'double_arrow' ? box.x + box.w - headSize : box.x + box.w;

    ctx.beginPath();
    if (el.lineStyle === 'wavy') {
      const waves = 6;
      const amp = Math.max(lw * 1.4, box.h * 0.34);
      ctx.moveTo(box.x, cy);
      for (let i = 0; i < waves; i++) {
        const x1 = box.x + ((i + 0.5) / waves) * box.w;
        const x2 = box.x + ((i + 1) / waves) * box.w;
        const dir = i % 2 === 0 ? -1 : 1;
        ctx.quadraticCurveTo(x1, cy + dir * amp, x2, cy);
      }
      ctx.stroke();
      return;
    }
    if (el.lineStyle === 'zigzag') {
      const peaks = 10;
      const amp = Math.max(lw * 1.2, box.h * 0.36);
      ctx.lineJoin = 'round';
      ctx.moveTo(box.x, cy + amp * 0.6);
      for (let i = 1; i <= peaks; i++) {
        const px = box.x + (i / peaks) * box.w;
        const py = i % 2 === 1 ? cy - amp * 0.6 : cy + amp * 0.6;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      return;
    }
    if (el.lineStyle === 'double_line') {
      const gap = Math.max(lw * 1.1, box.h * 0.22);
      ctx.moveTo(box.x, cy - gap);
      ctx.lineTo(box.x + box.w, cy - gap);
      ctx.moveTo(box.x, cy + gap);
      ctx.lineTo(box.x + box.w, cy + gap);
      ctx.stroke();
      return;
    }
    ctx.moveTo(startX, cy);
    ctx.lineTo(endX, cy);
    ctx.stroke();
    ctx.setLineDash([]);

    if (el.lineStyle === 'arrow_right' || el.lineStyle === 'double_arrow') {
      ctx.beginPath();
      ctx.moveTo(box.x + box.w, cy);
      ctx.lineTo(box.x + box.w - headSize * 1.25, cy - headSize * 0.85);
      ctx.lineTo(box.x + box.w - headSize * 1.25, cy + headSize * 0.85);
      ctx.closePath();
      ctx.fill();
    }
    if (el.lineStyle === 'double_arrow') {
      ctx.beginPath();
      ctx.moveTo(box.x, cy);
      ctx.lineTo(box.x + headSize * 1.25, cy - headSize * 0.85);
      ctx.lineTo(box.x + headSize * 1.25, cy + headSize * 0.85);
      ctx.closePath();
      ctx.fill();
    }
  }, animTimeSec);
}

function drawMaskGroup(
  ctx: CanvasRenderingContext2D,
  group: MaskGroupConfig,
  members: CanvasElement[],
  canvasW: number,
  canvasH: number,
  baseUnit: number,
  images: Map<string, HTMLImageElement>,
  padX = 0,
  padY = 0
) {
  const img = images.get(group.src) ?? getCachedImage(group.src);
  if (!img || members.length === 0) return;

  const off = document.createElement('canvas');
  off.width = canvasW + padX * 2;
  off.height = canvasH + padY * 2;
  const octx = off.getContext('2d');
  if (!octx) return;
  octx.translate(padX, padY);

  // 1. Dibujar todas las formas/textos/stickers del grupo como silueta alfa unificada
  let minX = canvasW + padX;
  let minY = canvasH + padY;
  let maxX = -padX;
  let maxY = -padY;
  for (const m of members) {
    if (!m.visible) continue;
    const bx = (m.x / 100) * canvasW;
    const by = (m.y / 100) * canvasH;
    const bw = (m.w / 100) * canvasW;
    const bh = (m.h / 100) * canvasH;
    minX = Math.min(minX, bx);
    minY = Math.min(minY, by);
    maxX = Math.max(maxX, bx + bw);
    maxY = Math.max(maxY, by + bh);

    if (m.type === 'shape') drawShapeElement(octx, m, canvasW, canvasH, baseUnit, images, true);
    else if (m.type === 'text') drawTextElement(octx, m, canvasW, canvasH, baseUnit, images, true);
    else if (m.type === 'sticker') drawStickerElement(octx, m, canvasW, canvasH, baseUnit, images, true);
  }

  // 2. Componer la misma imagen compartida dentro de TODOS los elementos seleccionados
  octx.globalCompositeOperation = 'source-in';
  octx.filter = buildFilter({
    brightness: group.brightness,
    contrast: group.contrast,
    saturate: group.saturate,
    grayscale: group.grayscale,
  });

  if (group.scope === 'selection' && maxX > minX && maxY > minY) {
    drawCoverImage(octx, img, minX, minY, maxX - minX, maxY - minY, group.zoom || 1, group.offsetX || 0, group.offsetY || 0);
  } else {
    drawCoverImage(octx, img, 0, 0, canvasW, canvasH, group.zoom || 1, group.offsetX || 0, group.offsetY || 0);
  }

  // 3. Dibujar resultado en el lienzo principal (con sombra suave si alguno la tiene)
  ctx.save();
  if (members.some((m) => m.shadow)) {
    ctx.shadowColor = 'rgba(20,15,12,0.24)';
    ctx.shadowBlur = 28 * baseUnit;
    ctx.shadowOffsetY = 12 * baseUnit;
  }
  ctx.drawImage(off, -padX, -padY);
  ctx.restore();

  // 4. Trazar bordes opcionales de las formas encima para acabado limpio
  for (const m of members) {
    if (!m.visible) continue;
    if (m.type === 'shape' && m.strokeWidth > 0 && m.stroke && m.stroke !== 'transparent') {
      withElementTransform(ctx, m, canvasW, canvasH, (box) => {
        traceShapePath(ctx, m.shape, box.x, box.y, box.w, box.h, m.borderRadius * baseUnit);
        ctx.strokeStyle = m.stroke;
        ctx.lineWidth = m.strokeWidth * baseUnit;
        ctx.stroke();
      });
    }
  }
}

export interface RenderOptions {
  scale?: number;
  client?: ClientProfile;
  sourceImage?: HTMLImageElement | null;
  logoImage?: HTMLImageElement | null;
  images?: Map<string, HTMLImageElement>;
  animTimeSec?: number;
  // Margen lateral/vertical tipo escritorio (en proporción al tamaño del lienzo)
  // Solo se usa en el editor interactivo; al exportar/descargar NO se pasa y todo fuera del recuadro se recorta.
  pasteboardPad?: { x: number; y: number };
}

/**
 * Normaliza recetas viejas al nuevo formato basado en elementos.
 */
export function normalizeRecipe(recipe: DesignRecipe): DesignRecipe {
  if (Array.isArray(recipe.elements)) {
    return {
      ...recipe,
      maskGroups: recipe.maskGroups ?? {},
    };
  }
  return {
    ...recipe,
    elements: [],
    maskGroups: {},
  };
}

export function renderDesignToCanvas(
  canvas: HTMLCanvasElement,
  rawRecipe: DesignRecipe,
  opts: RenderOptions = {}
) {
  const recipe = normalizeRecipe(rawRecipe);
  const preset = PLATFORMS[recipe.platform];
  const scale = opts.scale ?? 1;
  const w = Math.round(preset.width * scale);
  const h = Math.round(preset.height * scale);
  const padX = opts.pasteboardPad ? Math.round(w * opts.pasteboardPad.x) : 0;
  const padY = opts.pasteboardPad ? Math.round(h * opts.pasteboardPad.y) : 0;
  const fullW = w + padX * 2;
  const fullH = h + padY * 2;

  if (canvas.width !== fullW || canvas.height !== fullH) {
    canvas.width = fullW;
    canvas.height = fullH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const images = opts.images ?? imageCache;
  const baseUnit = w / 1080;
  ctx.clearRect(0, 0, fullW, fullH);

  ctx.save();
  ctx.translate(padX, padY);

  // Sombra de la hoja / estructura sobre el escritorio
  if (opts.pasteboardPad) {
    ctx.save();
    ctx.shadowColor = 'rgba(31, 26, 23, 0.22)';
    ctx.shadowBlur = 32 * baseUnit;
    ctx.shadowOffsetY = 12 * baseUnit;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // 1. FONDO DEL LIENZO (recortado estrictamente al área de la estructura)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  const bg = recipe.background;
  const firstImgEl = recipe.elements.find((e): e is ImageCanvasElement => e.type === 'image' && Boolean(e.src));
  const bgImg = opts.sourceImage ?? (firstImgEl ? images.get(firstImgEl.src) ?? getCachedImage(firstImgEl.src) : null);

  if (bg.type === 'blur_image' && bgImg) {
    ctx.save();
    ctx.filter = `blur(${Math.max(4, bg.blur * baseUnit)}px) saturate(1.15)`;
    drawCoverImage(ctx, bgImg, -w * 0.08, -h * 0.08, w * 1.16, h * 1.16, 1.14, 0, 0);
    ctx.restore();
    if (bg.overlayOpacity > 0) {
      ctx.fillStyle = hexToRgba(bg.overlayColor || '#1F1A17', bg.overlayOpacity);
      ctx.fillRect(0, 0, w, h);
    }
  } else if (bg.type === 'gradient') {
    const rad = ((bg.angle - 90) * Math.PI) / 180;
    const cx = w / 2;
    const cy = h / 2;
    const len = Math.sqrt(w * w + h * h) / 2;
    const grad = ctx.createLinearGradient(
      cx - Math.cos(rad) * len,
      cy - Math.sin(rad) * len,
      cx + Math.cos(rad) * len,
      cy + Math.sin(rad) * len
    );
    grad.addColorStop(0, bg.color);
    grad.addColorStop(1, bg.color2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    if (bg.overlayOpacity > 0) {
      ctx.fillStyle = hexToRgba(bg.overlayColor || '#1F1A17', bg.overlayOpacity);
      ctx.fillRect(0, 0, w, h);
    }
  } else if (bg.type === 'split') {
    ctx.fillStyle = bg.color;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = bg.color2;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);
  } else if (bg.type === 'grid_paper') {
    ctx.fillStyle = bg.color || '#FAF3E7';
    ctx.fillRect(0, 0, w, h);
    const step = Math.max(16, Math.round(44 * baseUnit));
    ctx.strokeStyle = hexToRgba(bg.color2 || '#1F1A17', bg.patternOpacity ?? 0.11);
    ctx.lineWidth = Math.max(1, 1.4 * baseUnit);
    ctx.beginPath();
    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  } else if (bg.type === 'dots') {
    ctx.fillStyle = bg.color || '#FFFBF5';
    ctx.fillRect(0, 0, w, h);
    const step = Math.max(18, Math.round(38 * baseUnit));
    ctx.fillStyle = hexToRgba(bg.color2 || '#1F1A17', bg.patternOpacity ?? 0.16);
    for (let x = step / 2; x < w; x += step) {
      for (let y = step / 2; y < h; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1.2, 2.8 * baseUnit), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    ctx.fillStyle = bg.color || '#1F1A17';
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // 2. ELEMENTOS EN ORDEN DE CAPAS (sin recortar en modo escritorio para poder dejar cosas a mano al costado)
  const renderedMaskGroups = new Set<string>();
  for (const el of recipe.elements) {
    if (!el.visible) continue;
    if (el.maskGroupId && recipe.maskGroups[el.maskGroupId]) {
      if (renderedMaskGroups.has(el.maskGroupId)) continue;
      renderedMaskGroups.add(el.maskGroupId);
      const groupMembers = recipe.elements.filter((m) => m.maskGroupId === el.maskGroupId && m.visible);
      drawMaskGroup(ctx, recipe.maskGroups[el.maskGroupId], groupMembers, w, h, baseUnit, images, padX, padY);
      continue;
    }

    if (el.type === 'image') drawImageElement(ctx, el, w, h, baseUnit, images, opts.animTimeSec);
    else if (el.type === 'shape') drawShapeElement(ctx, el, w, h, baseUnit, images, false, opts.animTimeSec);
    else if (el.type === 'text') drawTextElement(ctx, el, w, h, baseUnit, images, false, opts.animTimeSec, padX, padY);
    else if (el.type === 'sticker') drawStickerElement(ctx, el, w, h, baseUnit, images, false, opts.animTimeSec, padX, padY);
    else if (el.type === 'line') drawLineElement(ctx, el, w, h, baseUnit, opts.animTimeSec);
  }

  // 3. EFECTOS GLOBALES Y ATMOSFÉRICOS (recortados al área de la estructura)
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, h);
  ctx.clip();
  const fx = recipe.effects;

  // Baño de atmósfera (color wash ambiental suave)
  if ((fx.atmosphere ?? 0) > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = hexToRgba(fx.atmosphereColor || '#FF8A5B', Math.min(0.85, (fx.atmosphere ?? 0) * 1.15));
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
    ctx.save();
    ctx.fillStyle = hexToRgba(fx.atmosphereColor || '#FF8A5B', (fx.atmosphere ?? 0) * 0.22);
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Haces de luz diagonales (sun rays)
  if ((fx.sunRays ?? 0) > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayAlpha = (fx.sunRays ?? 0) * 0.45;
    for (let i = 0; i < 4; i++) {
      const startX = w * (-0.15 + i * 0.28);
      const rayGrad = ctx.createLinearGradient(startX, 0, startX + w * 0.4, h);
      rayGrad.addColorStop(0, `rgba(255, 244, 214, ${rayAlpha})`);
      rayGrad.addColorStop(0.55, `rgba(255, 224, 178, ${rayAlpha * 0.35})`);
      rayGrad.addColorStop(1, 'rgba(255, 224, 178, 0)');
      ctx.fillStyle = rayGrad;
      ctx.beginPath();
      ctx.moveTo(startX, 0);
      ctx.lineTo(startX + w * (0.1 + (i % 2) * 0.06), 0);
      ctx.lineTo(startX + w * 0.52, h);
      ctx.lineTo(startX + w * 0.24, h);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Neblina / Bruma (fog en bandas suaves arriba/abajo y centro)
  if ((fx.fog ?? 0) > 0.01) {
    const fCol = fx.fogColor || '#F4F7FB';
    const fAmt = fx.fog ?? 0;
    const botFog = ctx.createLinearGradient(0, h * 0.32, 0, h);
    botFog.addColorStop(0, hexToRgba(fCol, 0));
    botFog.addColorStop(0.55, hexToRgba(fCol, fAmt * 0.42));
    botFog.addColorStop(1, hexToRgba(fCol, fAmt * 0.88));
    ctx.fillStyle = botFog;
    ctx.fillRect(0, h * 0.32, w, h * 0.68);

    const driftX = opts.animTimeSec !== undefined ? Math.sin(opts.animTimeSec * 0.8) * w * 0.05 : 0;
    const puffCenters = [
      [w * 0.2 + driftX, h * 0.72, w * 0.48],
      [w * 0.78 - driftX, h * 0.64, w * 0.45],
      [w * 0.5 + driftX * 0.6, h * 0.22, w * 0.42],
    ];
    for (const [px, py, pr] of puffCenters) {
      const pGrad = ctx.createRadialGradient(px, py, 0, px, py, pr);
      pGrad.addColorStop(0, hexToRgba(fCol, fAmt * 0.32));
      pGrad.addColorStop(1, hexToRgba(fCol, 0));
      ctx.fillStyle = pGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // Fuga de luz lateral (light leak cálido o frío)
  if ((fx.lightLeak ?? 0) > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const llCol = fx.lightLeakColor || '#FF7A2F';
    const llAmt = fx.lightLeak ?? 0;
    const l1 = ctx.createRadialGradient(w * 0.04, h * 0.14, 0, w * 0.04, h * 0.14, w * 0.78);
    l1.addColorStop(0, hexToRgba(llCol, llAmt * 0.85));
    l1.addColorStop(0.45, hexToRgba(llCol, llAmt * 0.3));
    l1.addColorStop(1, hexToRgba(llCol, 0));
    ctx.fillStyle = l1;
    ctx.fillRect(0, 0, w, h);

    const l2 = ctx.createRadialGradient(w * 0.96, h * 0.86, 0, w * 0.96, h * 0.86, w * 0.68);
    l2.addColorStop(0, hexToRgba('#FFD166', llAmt * 0.65));
    l2.addColorStop(1, 'rgba(255,209,102,0)');
    ctx.fillStyle = l2;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Brillos suaves y destellos bokeh (glow)
  if ((fx.glow ?? 0) > 0.01) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const gAmt = fx.glow ?? 0;
    const orbs = 18;
    for (let i = 0; i < orbs; i++) {
      const rx = ((i * 5381 + 17) % 97) / 97;
      const ry = ((i * 3571 + 29) % 89) / 89;
      const phase = opts.animTimeSec !== undefined ? Math.sin(opts.animTimeSec * 2 + i) * 0.3 + 0.7 : 1;
      const ox = rx * w;
      const oy = ry * h;
      const isSpark = i % 3 === 0;
      const r = (isSpark ? 18 : 42 + (i % 5) * 18) * baseUnit;
      const orbGrad = ctx.createRadialGradient(ox, oy, 0, ox, oy, r);
      orbGrad.addColorStop(0, `rgba(255, 250, 232, ${gAmt * (isSpark ? 0.78 : 0.34) * phase})`);
      orbGrad.addColorStop(1, 'rgba(255, 250, 232, 0)');
      ctx.fillStyle = orbGrad;
      ctx.beginPath();
      ctx.arc(ox, oy, r, 0, Math.PI * 2);
      ctx.fill();

      if (isSpark) {
        const s = Math.max(4, 14 * baseUnit * phase);
        ctx.fillStyle = `rgba(255, 252, 240, ${gAmt * 0.88 * phase})`;
        ctx.beginPath();
        ctx.moveTo(ox, oy - s);
        ctx.quadraticCurveTo(ox + s * 0.14, oy - s * 0.14, ox + s, oy);
        ctx.quadraticCurveTo(ox + s * 0.14, oy + s * 0.14, ox, oy + s);
        ctx.quadraticCurveTo(ox - s * 0.14, oy + s * 0.14, ox - s, oy);
        ctx.quadraticCurveTo(ox - s * 0.14, oy - s * 0.14, ox, oy - s);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  if (fx.bottomScrim > 0) {
    const scrimGrad = ctx.createLinearGradient(0, h * 0.52, 0, h);
    scrimGrad.addColorStop(0, 'rgba(18, 14, 12, 0)');
    scrimGrad.addColorStop(1, `rgba(18, 14, 12, ${fx.bottomScrim})`);
    ctx.fillStyle = scrimGrad;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);
  }

  if (fx.vignette > 0) {
    const vGrad = ctx.createRadialGradient(w / 2, h / 2, w * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(1, `rgba(15,12,10,${fx.vignette})`);
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, w, h);
  }

  if (fx.grain > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(255,255,255,${fx.grain * 0.25})`;
    const specks = Math.min(320, Math.round(fx.grain * 2200));
    for (let i = 0; i < specks; i++) {
      const rx = ((i * 7919) % 997) / 997;
      const ry = ((i * 6271) % 991) / 991;
      ctx.fillRect(rx * w, ry * h, Math.max(1, 2 * baseUnit), Math.max(1, 2 * baseUnit));
    }
    ctx.restore();
  }

  // 4. LOGO DEL CLIENTE
  if (recipe.logo.visible && opts.logoImage) {
    const lw = w * recipe.logo.scale;
    const ratio = opts.logoImage.naturalWidth / Math.max(1, opts.logoImage.naturalHeight);
    const lh = lw / ratio;
    const margin = w * 0.055;
    let lx = margin;
    let ly = margin;
    if (recipe.logo.position === 'top-right') {
      lx = w - lw - margin;
    } else if (recipe.logo.position === 'bottom-left') {
      ly = h - lh - margin;
    } else if (recipe.logo.position === 'bottom-right') {
      lx = w - lw - margin;
      ly = h - lh - margin;
    }
    ctx.save();
    ctx.globalAlpha = recipe.logo.opacity;
    if (recipe.logo.badgeBg) {
      const p = 14 * baseUnit;
      roundRectPath(ctx, lx - p, ly - p, lw + p * 2, lh + p * 2, 18 * baseUnit);
      ctx.fillStyle = 'rgba(255, 251, 245, 0.94)';
      ctx.fill();
    }
    ctx.drawImage(opts.logoImage, lx, ly, lw, lh);
    ctx.restore();
  }
  ctx.restore(); // fin del clip de efectos/logo al recuadro de la estructura

  // En modo escritorio, atenuar sutilmente todo lo que está afuera del recuadro para indicar que NO se descarga
  if (opts.pasteboardPad) {
    ctx.save();
    ctx.fillStyle = 'rgba(244, 237, 226, 0.44)';
    ctx.beginPath();
    ctx.rect(-padX, -padY, fullW, fullH);
    ctx.rect(0, 0, w, h);
    ctx.fill('evenodd');

    ctx.strokeStyle = 'rgba(31, 26, 23, 0.35)';
    ctx.lineWidth = Math.max(1.5, 2.5 * baseUnit);
    ctx.strokeRect(0, 0, w, h);
    ctx.restore();
  }

  ctx.restore(); // fin del translate(padX, padY)
}

export async function exportRecipeDataUrl(
  recipe: DesignRecipe,
  opts: Omit<RenderOptions, 'scale'>,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/png',
  quality = 0.92,
  scale = 1
): Promise<string> {
  await preloadRecipeImages(recipe);
  const canvas = document.createElement('canvas');
  renderDesignToCanvas(canvas, recipe, { ...opts, scale });
  return canvas.toDataURL(format, quality);
}

export async function downloadSingleImage(
  recipe: DesignRecipe,
  opts: Omit<RenderOptions, 'scale'>,
  filenameBase: string,
  format: 'png' | 'jpg' | 'webp' = 'png'
) {
  await preloadRecipeImages(recipe);
  const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
  const canvas = document.createElement('canvas');
  renderDesignToCanvas(canvas, recipe, { ...opts, scale: 1 });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.93));
  if (!blob) return;

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(filenameBase)}-${recipe.platform}.${format}`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadVariantsZip(
  items: { name: string; recipe: DesignRecipe }[],
  opts: Omit<RenderOptions, 'scale'>,
  folderName: string,
  format: 'png' | 'jpg' | 'webp' = 'png'
) {
  const zip = new JSZip();
  const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    await preloadRecipeImages(item.recipe);
    const canvas = document.createElement('canvas');
    renderDesignToCanvas(canvas, item.recipe, { ...opts, scale: 1 });
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, mime, 0.92));
    if (blob) {
      zip.file(`${i + 1}-${slugify(item.name)}-${item.recipe.platform}.${format}`, blob);
    }
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(folderName)}-pack.zip`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function downloadAnimatedVideo(
  recipe: DesignRecipe,
  opts: Omit<RenderOptions, 'scale' | 'animTimeSec'>,
  filenameBase: string,
  durationSec = 4,
  fps = 30
): Promise<boolean> {
  if (typeof MediaRecorder === 'undefined') return false;
  await preloadRecipeImages(recipe);

  const canvas = document.createElement('canvas');
  const scale = 0.67; // 720p aprox, fluido y nítido para Reels/Stories/Posts
  renderDesignToCanvas(canvas, recipe, { ...opts, scale, animTimeSec: 0 });

  const stream = canvas.captureStream(fps);
  const mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

  const recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_500_000 });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const done = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start();
  const start = performance.now();
  const totalMs = durationSec * 1000;

  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsed = performance.now() - start;
      renderDesignToCanvas(canvas, recipe, { ...opts, scale, animTimeSec: elapsed / 1000 });
      if (elapsed >= totalMs) {
        resolve();
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  await done;

  const blob = new Blob(chunks, { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(filenameBase)}-${recipe.platform}.webm`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return true;
}

export async function downloadAnimatedGif(
  recipe: DesignRecipe,
  opts: Omit<RenderOptions, 'scale' | 'animTimeSec'>,
  filenameBase: string,
  durationSec = 3,
  fps = 12
): Promise<Blob> {
  await preloadRecipeImages(recipe);
  const canvas = document.createElement('canvas');
  const scale = 0.44; // ~480px: liviano, rápido y nítido para compartir en redes/Telegram
  renderDesignToCanvas(canvas, recipe, { ...opts, scale, animTimeSec: 0 });

  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  const encoder = GIFEncoder();
  const frameCount = Math.max(8, Math.round(durationSec * fps));
  const delayMs = Math.round(1000 / fps);

  for (let i = 0; i < frameCount; i++) {
    const t = (i / frameCount) * durationSec;
    renderDesignToCanvas(canvas, recipe, { ...opts, scale, animTimeSec: t });
    const data = ctx.getImageData(0, 0, w, h).data;
    const palette = quantize(data, 128);
    const index = applyPalette(data, palette);
    encoder.writeFrame(index, w, h, { palette, delay: delayMs, repeat: 0 });
  }

  encoder.finish();
  const bytes = encoder.bytes();
  const blob = new Blob([bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer], {
    type: 'image/gif',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slugify(filenameBase)}-${recipe.platform}.gif`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return blob;
}

export async function downloadCarouselSlidesZip(
  slides: { name: string; recipe: DesignRecipe }[],
  opts: Omit<RenderOptions, 'scale'>,
  folderName: string,
  format: 'png' | 'jpg' | 'webp' = 'png'
) {
  return downloadVariantsZip(slides, opts, `${folderName}-carrusel`, format);
}

/**
 * Divide una foto panorámica o normal en 2 placas continuas (izquierda y derecha)
 * para subir a Instagram como carrusel continuo sin cortes.
 */
export async function splitImageIntoTwoSlides(src: string): Promise<{ left: string; right: string }> {
  const img = await loadImageElement(src);
  const halfW = Math.max(1, Math.floor(img.naturalWidth / 2));
  const h = img.naturalHeight;

  const makeHalf = (sx: number) => {
    const c = document.createElement('canvas');
    c.width = halfW;
    c.height = h;
    const ctx = c.getContext('2d')!;
    ctx.drawImage(img, sx, 0, halfW, h, 0, 0, halfW, h);
    return c.toDataURL('image/png');
  };

  return { left: makeHalf(0), right: makeHalf(halfW) };
}

function slugify(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'diseno';
}
