import {
  CanvasElement,
  ClientProfile,
  DesignRecipe,
  ImageCanvasElement,
  LineCanvasElement,
  PlatformKey,
  ShapeCanvasElement,
  StickerCanvasElement,
  TemplateVariant,
  TextCanvasElement,
} from '../types/studio';
import { applyPlatformLayout } from './platformLayouts';

export const ALL_FONTS = [
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Fraunces',
  'Bebas Neue',
  'Playfair Display',
  'Oswald',
  'Space Grotesk',
  'Montserrat',
  'DM Sans',
  'Syne',
  'Caveat',
  'JetBrains Mono',
];

let uidCounter = 1;
export function nextId(prefix = 'el'): string {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function makeImageEl(partial: Partial<ImageCanvasElement> & { src: string }): ImageCanvasElement {
  return {
    id: partial.id ?? nextId('img'),
    type: 'image',
    name: partial.name ?? 'Imagen',
    x: partial.x ?? 12,
    y: partial.y ?? 14,
    w: partial.w ?? 76,
    h: partial.h ?? 60,
    rotation: partial.rotation ?? 0,
    opacity: partial.opacity ?? 1,
    visible: partial.visible ?? true,
    locked: partial.locked ?? false,
    shadow: partial.shadow ?? true,
    src: partial.src,
    originalSrc: partial.originalSrc ?? partial.src,
    fit: partial.fit ?? 'cover',
    zoom: partial.zoom ?? 1,
    offsetX: partial.offsetX ?? 0,
    offsetY: partial.offsetY ?? 0,
    borderRadius: partial.borderRadius ?? 28,
    borderWidth: partial.borderWidth ?? 0,
    borderColor: partial.borderColor ?? '#FFFFFF',
    flipH: partial.flipH ?? false,
    flipV: partial.flipV ?? false,
    brightness: partial.brightness ?? 1,
    contrast: partial.contrast ?? 1,
    saturate: partial.saturate ?? 1,
    grayscale: partial.grayscale ?? 0,
    warmth: partial.warmth ?? 0,
    blur: partial.blur ?? 0,
    clipShape: partial.clipShape ?? null,
    maskGroupId: partial.maskGroupId ?? null,
  };
}

export function makeShapeEl(partial: Partial<ShapeCanvasElement> = {}): ShapeCanvasElement {
  return {
    id: partial.id ?? nextId('shp'),
    type: 'shape',
    name: partial.name ?? 'Forma',
    x: partial.x ?? 25,
    y: partial.y ?? 25,
    w: partial.w ?? 36,
    h: partial.h ?? 30,
    rotation: partial.rotation ?? 0,
    opacity: partial.opacity ?? 1,
    visible: partial.visible ?? true,
    locked: partial.locked ?? false,
    shadow: partial.shadow ?? false,
    shape: partial.shape ?? 'rounded',
    fill: partial.fill ?? '#FF5A36',
    stroke: partial.stroke ?? 'transparent',
    strokeWidth: partial.strokeWidth ?? 0,
    borderRadius: partial.borderRadius ?? 28,
    imageFill: partial.imageFill ?? null,
    maskGroupId: partial.maskGroupId ?? null,
  };
}

export function makeTextEl(partial: Partial<TextCanvasElement> = {}): TextCanvasElement {
  return {
    id: partial.id ?? nextId('txt'),
    type: 'text',
    name: partial.name ?? (partial.text?.slice(0, 18) || 'Texto'),
    x: partial.x ?? 9,
    y: partial.y ?? 74,
    w: partial.w ?? 82,
    h: partial.h ?? 14,
    rotation: partial.rotation ?? 0,
    opacity: partial.opacity ?? 1,
    visible: partial.visible ?? true,
    locked: partial.locked ?? false,
    shadow: partial.shadow ?? false,
    text: partial.text ?? 'Texto editable',
    fontFamily: partial.fontFamily ?? 'Bricolage Grotesque',
    fontSize: partial.fontSize ?? 68,
    fontWeight: partial.fontWeight ?? '800',
    fontStyle: partial.fontStyle ?? 'normal',
    underline: partial.underline ?? false,
    uppercase: partial.uppercase ?? false,
    align: partial.align ?? 'left',
    letterSpacing: partial.letterSpacing ?? 0,
    lineHeight: partial.lineHeight ?? 1.06,
    color: partial.color ?? '#FFFBF5',
    bgColor: partial.bgColor ?? 'transparent',
    bgPadding: partial.bgPadding ?? 16,
    bgRadius: partial.bgRadius ?? 22,
    strokeColor: partial.strokeColor ?? 'transparent',
    strokeWidth: partial.strokeWidth ?? 0,
    imageFill: partial.imageFill ?? null,
    maskGroupId: partial.maskGroupId ?? null,
  };
}

export function makeStickerEl(partial: Partial<StickerCanvasElement> = {}): StickerCanvasElement {
  return {
    id: partial.id ?? nextId('stk'),
    type: 'sticker',
    name: partial.name ?? 'Sticker',
    x: partial.x ?? 68,
    y: partial.y ?? 10,
    w: partial.w ?? 20,
    h: partial.h ?? 16,
    rotation: partial.rotation ?? 0,
    opacity: partial.opacity ?? 1,
    visible: partial.visible ?? true,
    locked: partial.locked ?? false,
    shadow: partial.shadow ?? false,
    sticker: partial.sticker ?? 'starburst',
    color: partial.color ?? '#FFB800',
    secondaryColor: partial.secondaryColor ?? '#1F1A17',
    label: partial.label ?? '',
    imageFill: partial.imageFill ?? null,
    maskGroupId: partial.maskGroupId ?? null,
  };
}

export function makeLineEl(partial: Partial<LineCanvasElement> = {}): LineCanvasElement {
  return {
    id: partial.id ?? nextId('ln'),
    type: 'line',
    name: partial.name ?? 'Línea',
    x: partial.x ?? 10,
    y: partial.y ?? 50,
    w: partial.w ?? 80,
    h: partial.h ?? 6,
    rotation: partial.rotation ?? 0,
    opacity: partial.opacity ?? 1,
    visible: partial.visible ?? true,
    locked: partial.locked ?? false,
    shadow: partial.shadow ?? false,
    lineStyle: partial.lineStyle ?? 'solid',
    color: partial.color ?? '#1F1A17',
    strokeWidth: partial.strokeWidth ?? 6,
  };
}

/**
 * 8 estructuras COMPLETAMENTE DISTINTAS para probar con la misma foto o varias fotos.
 */
export function buildDiverseTemplates(
  platform: PlatformKey,
  client: ClientProfile | undefined,
  photos: string[]
): TemplateVariant[] {
  const c1 = client?.primaryColor ?? '#FF5A36';
  const c2 = client?.secondaryColor ?? '#FFB800';
  const c3 = client?.accentColor ?? '#1F1A17';
  const brandName = client?.name ?? 'Tu Marca';
  const handle = client?.handle || '@estudio';
  const p1 = photos[0] ?? '';
  const p2 = photos[1] ?? p1;
  const p3 = photos[2] ?? p1;
  const sharedMaskId = 'tpl-mask-triple';

  const baseLogo = {
    visible: true,
    position: 'top-right' as const,
    scale: 0.13,
    opacity: 0.96,
    badgeBg: true,
  };

  const rawTemplates: TemplateVariant[] = [
    // 1. Editorial Portada (tipo revista)
    {
      id: 'tpl-editorial',
      name: 'Editorial Revista',
      tag: 'Portada',
      description: 'Fondo liso cálido, foto enmarcada central, marcas de encuadre y titular serif.',
      selectedForExport: true,
      recipe: {
        templateId: 'tpl-editorial',
        platform,
        background: { type: 'solid', color: '#FAF2E6', color2: c1, angle: 135, blur: 20, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.04, grain: 0.03, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeStickerEl({ name: 'Marcas encuadre', sticker: 'frame_corner', x: 5, y: 4, w: 90, h: 92, color: c3, opacity: 0.35 }),
          makeShapeEl({ name: 'Bloque acento', shape: 'rect', x: 0, y: 0, w: 100, h: 17, fill: c1, borderRadius: 0 }),
          makeTextEl({ name: 'Cabecera revista', text: brandName.toUpperCase(), x: 8, y: 5, w: 84, h: 8, fontFamily: 'Syne', fontSize: 54, fontWeight: '800', align: 'center', color: '#FFFBF5', letterSpacing: 4 }),
          makeImageEl({ name: 'Foto principal', src: p1, x: 11, y: 21, w: 78, h: 52, borderRadius: 16, borderWidth: 8, borderColor: '#FFFFFF', shadow: true }),
          makeStickerEl({ name: 'Cinta superior', sticker: 'tape', x: 37, y: 18, w: 26, h: 6, rotation: -3, color: '#F3DF9A' }),
          makeLineEl({ name: 'Separador', lineStyle: 'solid', x: 11, y: 76.5, w: 78, h: 2, color: c3, strokeWidth: 4 }),
          makeTextEl({ name: 'Titular serif', text: 'Edición especial', x: 11, y: 79, w: 78, h: 9, fontFamily: 'Fraunces', fontSize: 72, fontWeight: '700', fontStyle: 'italic', align: 'center', color: c3 }),
          makeTextEl({ name: 'Bajada mono', text: `${handle}  ·  NUEVO LANZAMIENTO`, x: 11, y: 89.5, w: 78, h: 5, fontFamily: 'JetBrains Mono', fontSize: 25, fontWeight: '400', align: 'center', color: c3, opacity: 0.72 }),
        ],
      },
    },

    // 2. Ventanas Múltiples (MÁSCARA COMPARTIDA con 3 formas revelando la misma foto!)
    {
      id: 'tpl-windows-mask',
      name: 'Máscara Triple',
      tag: 'Recorte',
      description: 'Tres formas (arco, círculo y píldora) compartiendo la misma imagen de fondo.',
      selectedForExport: true,
      recipe: {
        templateId: 'tpl-windows-mask',
        platform,
        background: { type: 'dots', color: '#141214', color2: '#FFFBF5', angle: 90, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.14 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.12, grain: 0.04, bottomScrim: 0 },
        logo: baseLogo,
        maskGroups: p1
          ? {
              [sharedMaskId]: {
                id: sharedMaskId,
                src: p1,
                zoom: 1.08,
                offsetX: 0,
                offsetY: 0,
                scope: 'selection',
                brightness: 1.04,
                contrast: 1.12,
                saturate: 1.14,
                grayscale: 0,
              },
            }
          : {},
        elements: [
          makeShapeEl({ name: 'Arco máscara', shape: 'arch', x: 8, y: 12, w: 46, h: 54, fill: c1, stroke: '#FFFBF5', strokeWidth: 4, maskGroupId: p1 ? sharedMaskId : null }),
          makeShapeEl({ name: 'Círculo máscara', shape: 'circle', x: 57, y: 14, w: 35, h: 28, fill: c2, stroke: '#FFFBF5', strokeWidth: 4, maskGroupId: p1 ? sharedMaskId : null }),
          makeShapeEl({ name: 'Píldora máscara', shape: 'rounded', x: 57, y: 46, w: 35, h: 20, borderRadius: 48, fill: c1, stroke: '#FFFBF5', strokeWidth: 4, maskGroupId: p1 ? sharedMaskId : null }),
          makeStickerEl({ name: 'Destellos', sticker: 'sparkles', x: 46, y: 6, w: 14, h: 12, color: c2, secondaryColor: c1 }),
          makeTextEl({ name: 'Título impacto', text: `NUEVO EN\n${brandName.toUpperCase()}`, x: 8, y: 71, w: 84, h: 18, fontFamily: 'Bebas Neue', fontSize: 108, fontWeight: '700', align: 'left', color: '#FFFBF5', lineHeight: 0.94, letterSpacing: 2 }),
          makeStickerEl({ name: 'Etiqueta', sticker: 'badge_ribbon', x: 8, y: 90, w: 40, h: 5.5, color: c2, secondaryColor: '#1F1A17', label: handle }),
        ],
      },
    },

    // 3. Collage Polaroid Multi-foto
    {
      id: 'tpl-polaroid-collage',
      name: 'Collage Polaroid',
      tag: 'Multi-foto',
      description: 'Papel grilla con dos fotos inclinadas, cinta adhesiva y nota manuscrita.',
      selectedForExport: true,
      recipe: {
        templateId: 'tpl-polaroid-collage',
        platform,
        background: { type: 'grid_paper', color: '#F6EFE3', color2: c3, angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.1 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.03, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Acento círculo', shape: 'circle', x: 56, y: 6, w: 40, h: 32, fill: c2, opacity: 0.85 }),
          makeImageEl({ name: 'Foto secundaria', src: p2, x: 42, y: 28, w: 50, h: 40, rotation: 7, borderRadius: 10, borderWidth: 16, borderColor: '#FFFFFF', shadow: true }),
          makeImageEl({ name: 'Foto principal', src: p1, x: 8, y: 14, w: 56, h: 48, rotation: -6, borderRadius: 10, borderWidth: 18, borderColor: '#FFFFFF', shadow: true }),
          makeStickerEl({ name: 'Cinta foto 1', sticker: 'tape', x: 24, y: 10, w: 24, h: 6, rotation: -12, color: '#F0DC9A' }),
          makeStickerEl({ name: 'Cinta foto 2', sticker: 'tape', x: 60, y: 25, w: 22, h: 5.5, rotation: 16, color: c1, opacity: 0.72 }),
          makeStickerEl({ name: 'Flecha curva', sticker: 'arrow_curved', x: 16, y: 67, w: 18, h: 12, rotation: 12, color: c3 }),
          makeTextEl({ name: 'Nota manuscrita', text: 'Momentos del estudio', x: 32, y: 71, w: 60, h: 12, fontFamily: 'Caveat', fontSize: 78, fontWeight: '700', color: c1, align: 'left', lineHeight: 0.96 }),
          makeTextEl({ name: 'Texto base', text: 'Subí 2 o 3 fotos distintas para armar tu propio collage.', x: 10, y: 86, w: 80, h: 8, fontFamily: 'DM Sans', fontSize: 30, fontWeight: '600', color: c3, align: 'left' }),
        ],
      },
    },

    // 4. Split Poster Diagonal / Alto Contraste
    {
      id: 'tpl-split-poster',
      name: 'Poster Dos Tonos',
      tag: 'Impacto',
      description: 'División cromática fuerte con foto inclinada, recorte circular y sello dentado.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-split-poster',
        platform,
        background: { type: 'split', color: c3, color2: c1, angle: 90, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.08, grain: 0.04, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeTextEl({ name: 'Titular gigante', text: 'DISEÑO QUE\nDESTACA', x: 7, y: 6, w: 86, h: 20, fontFamily: 'Oswald', fontSize: 96, fontWeight: '700', color: '#FFFBF5', align: 'left', lineHeight: 0.96 }),
          makeStickerEl({ name: 'Rayos énfasis', sticker: 'burst_lines', x: 74, y: 5, w: 20, h: 14, color: c2 }),
          makeImageEl({ name: 'Foto principal', src: p1, x: 10, y: 31, w: 68, h: 48, rotation: -3, borderRadius: 24, borderWidth: 10, borderColor: '#FFFBF5', shadow: true }),
          makeImageEl({ name: 'Foto detalle circular', src: p2, x: 60, y: 54, w: 33, h: 27, rotation: 5, clipShape: 'circle', borderWidth: 8, borderColor: c2, shadow: true }),
          makeStickerEl({ name: 'Sello NUEVO', sticker: 'starburst', x: 68, y: 24, w: 25, h: 20, rotation: 10, color: c2, secondaryColor: c3, label: 'NUEVO' }),
          makeTextEl({ name: 'Copy corto', text: handle, x: 8, y: 86, w: 50, h: 6, fontFamily: 'JetBrains Mono', fontSize: 30, fontWeight: '700', color: c3, bgColor: '#FFFBF5', bgPadding: 14, bgRadius: 40, align: 'left' }),
        ],
      },
    },

    // 5. Miniatura / Portada de Alto Impacto
    {
      id: 'tpl-youtube-punch',
      name: 'Portada Viral',
      tag: 'Click',
      description: 'Ideal para YouTube y Reels: foto a sangre, titular con pill y flecha directa.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-youtube-punch',
        platform,
        background: { type: 'solid', color: '#14110F', color2: c1, angle: 135, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.2, grain: 0.03, bottomScrim: 0.42 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeImageEl({ name: 'Foto fondo completa', src: p1, x: 0, y: 0, w: 100, h: 100, borderRadius: 0, shadow: false, contrast: 1.14, saturate: 1.14 }),
          makeShapeEl({ name: 'Placa sombra', shape: 'rect', x: 0, y: 54, w: 100, h: 46, fill: 'rgba(15,12,10,0.48)', borderRadius: 0 }),
          makeStickerEl({ name: 'Globo dato', sticker: 'speech_bubble', x: 8, y: 8, w: 34, h: 11, rotation: -4, color: c2, secondaryColor: '#1F1A17', label: 'PASO A PASO' }),
          makeTextEl({ name: 'Palabra clave 1', text: '3 CLAVES', x: 8, y: 59, w: 72, h: 13, fontFamily: 'Montserrat', fontSize: 82, fontWeight: '800', color: '#1F1A17', bgColor: c2, bgPadding: 16, bgRadius: 18, rotation: -2 }),
          makeTextEl({ name: 'Palabra clave 2', text: 'QUE CAMBIAN TODO', x: 8, y: 74, w: 86, h: 14, fontFamily: 'Bebas Neue', fontSize: 94, fontWeight: '700', color: '#FFFBF5', strokeColor: '#1F1A17', strokeWidth: 8, letterSpacing: 2 }),
          makeStickerEl({ name: 'Flecha énfasis', sticker: 'arrow_curved', x: 66, y: 40, w: 22, h: 15, rotation: 110, color: '#FFFBF5' }),
        ],
      },
    },

    // 6. Grilla de 3 Imágenes (Catálogo / Producto)
    {
      id: 'tpl-triptych-grid',
      name: 'Tríptico Catálogo',
      tag: '3 Fotos',
      description: 'Tres bloques limpios con barra vertical de marca y diseño ordenado.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-triptych-grid',
        platform,
        background: { type: 'gradient', color: '#FFFBF5', color2: '#EFE6D8', angle: 160, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Franja lateral', shape: 'rect', x: 0, y: 0, w: 4, h: 100, fill: c1, borderRadius: 0 }),
          makeTextEl({ name: 'Título catálogo', text: 'Selección de la semana', x: 10, y: 7, w: 82, h: 10, fontFamily: 'Space Grotesk', fontSize: 58, fontWeight: '700', color: c3, align: 'left' }),
          makeLineEl({ name: 'Línea superior', lineStyle: 'dashed', x: 10, y: 17, w: 82, h: 3, color: c1, strokeWidth: 4 }),
          makeImageEl({ name: 'Foto principal grande', src: p1, x: 10, y: 22, w: 48, h: 58, borderRadius: 22, shadow: true }),
          makeImageEl({ name: 'Foto derecha arriba', src: p2, x: 61, y: 22, w: 31, h: 27.5, borderRadius: 22, shadow: true }),
          makeImageEl({ name: 'Foto derecha abajo', src: p3, x: 61, y: 52.5, w: 31, h: 27.5, borderRadius: 22, shadow: true }),
          makeStickerEl({ name: 'Sello check', sticker: 'check_seal', x: 84, y: 6, w: 10, h: 8, color: '#14A86B', secondaryColor: '#FFFBF5' }),
          makeTextEl({ name: 'Pie de catálogo', text: `${brandName}  ·  ${handle}`, x: 10, y: 86, w: 82, h: 6, fontFamily: 'JetBrains Mono', fontSize: 27, fontWeight: '400', color: c3, opacity: 0.8 }),
        ],
      },
    },

    // 7. Tarjeta de Cita / Tip Editorial
    {
      id: 'tpl-quote-card',
      name: 'Cita & Tip',
      tag: 'Valor',
      description: 'Ideal para educar o compartir consejos: tipografía protagónica y foto circular.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-quote-card',
        platform,
        background: { type: 'gradient', color: c1, color2: c2, angle: 145, blur: 0, overlayColor: '#1F1A17', overlayOpacity: 0.08 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.06, grain: 0.04, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Tarjeta crema', shape: 'rounded', x: 7, y: 9, w: 86, h: 82, fill: '#FFFBF5', borderRadius: 42, shadow: true }),
          makeTextEl({ name: 'Comilla decorativa', text: '“', x: 13, y: 12, w: 18, h: 14, fontFamily: 'Playfair Display', fontSize: 180, fontWeight: '700', color: c1 }),
          makeTextEl({ name: 'Frase principal', text: 'Un buen diseño se nota cuando hace fácil leer, sentir y recordar tu marca.', x: 14, y: 27, w: 72, h: 36, fontFamily: 'Playfair Display', fontSize: 56, fontWeight: '700', fontStyle: 'italic', color: c3, lineHeight: 1.2 }),
          makeStickerEl({ name: 'Subrayado orgánico', sticker: 'scribble_underline', x: 14, y: 63, w: 46, h: 5, color: c2 }),
          makeImageEl({ name: 'Avatar / Producto', src: p1, x: 14, y: 72, w: 17, h: 13.5, clipShape: 'circle', borderWidth: 5, borderColor: c1, shadow: false }),
          makeTextEl({ name: 'Firma', text: brandName, x: 35, y: 74, w: 46, h: 6, fontFamily: 'Bricolage Grotesque', fontSize: 38, fontWeight: '800', color: c3 }),
          makeTextEl({ name: 'Handle firma', text: handle, x: 35, y: 80.5, w: 46, h: 5, fontFamily: 'JetBrains Mono', fontSize: 25, fontWeight: '400', color: '#6C6057' }),
        ],
      },
    },

    // 8. Blur Moderno & Mínimo
    {
      id: 'tpl-blur-modern',
      name: 'Blur Cinemático',
      tag: 'Rápida',
      description: 'La misma foto desenfocada atrás, encuadre flotante y sello minimalista.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-blur-modern',
        platform,
        background: { type: 'blur_image', color: '#1F1A17', color2: c1, angle: 135, blur: 32, overlayColor: '#1F1A17', overlayOpacity: 0.36 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.2, grain: 0.05, bottomScrim: 0.42 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeImageEl({ name: 'Foto protagonista', src: p1, x: 10, y: 12, w: 80, h: 60, borderRadius: 34, shadow: true, contrast: 1.08, saturate: 1.1 }),
          makeStickerEl({ name: 'Badge superior', sticker: 'badge_ribbon', x: 10, y: 5, w: 38, h: 5.2, color: '#FFFBF5', secondaryColor: '#1F1A17', label: handle }),
          makeTextEl({ name: 'Título moderno', text: `Lo nuevo de ${brandName}`, x: 10, y: 76, w: 80, h: 12, fontFamily: 'Bricolage Grotesque', fontSize: 66, fontWeight: '800', color: '#FFFBF5', shadow: true }),
          makeTextEl({ name: 'Subtítulo limpio', text: 'Deslizá o guardalo para verlo después', x: 10, y: 88, w: 80, h: 6, fontFamily: 'Plus Jakarta Sans', fontSize: 30, fontWeight: '600', color: 'rgba(255,251,245,0.88)' }),
        ],
      },
    },

    // 9. LIENZO EN BLANCO COMPLETAMENTE
    {
      id: 'tpl-blank',
      name: 'En Blanco',
      tag: 'Libre',
      description: 'Lienzo completamente vacío para diseñar desde cero a tu manera.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-blank',
        platform,
        background: { type: 'solid', color: '#FFFFFF', color2: '#FFFFFF', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0, bottomScrim: 0, fog: 0, glow: 0, lightLeak: 0, atmosphere: 0, sunRays: 0 },
        maskGroups: {},
        logo: { ...baseLogo, visible: false },
        elements: [],
      },
    },

    // 10. Neo-Brutalismo
    {
      id: 'tpl-neo-brutalist',
      name: 'Neo-Brutalismo',
      tag: 'Exótica',
      description: 'Bordes negros duros, sombras sólidas desplazadas y estética ácida moderna.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-neo-brutalist',
        platform,
        background: { type: 'grid_paper', color: '#E9FF59', color2: '#111111', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.14 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Sombra bloque', shape: 'rect', x: 11, y: 15, w: 80, h: 56, fill: '#111111', borderRadius: 0 }),
          makeImageEl({ name: 'Foto principal', src: p1, x: 8, y: 12, w: 80, h: 56, borderRadius: 0, borderWidth: 8, borderColor: '#111111', shadow: false }),
          makeShapeEl({ name: 'Sombra etiqueta', shape: 'rect', x: 9, y: 74, w: 82, h: 16, fill: '#111111', borderRadius: 0 }),
          makeShapeEl({ name: 'Caja texto', shape: 'rect', x: 7, y: 72, w: 82, h: 16, fill: '#FFFFFF', stroke: '#111111', strokeWidth: 8, borderRadius: 0 }),
          makeTextEl({ name: 'Titular duro', text: 'ROMPÉ EL MOLDE', x: 11, y: 76, w: 74, h: 9, fontFamily: 'Syne', fontSize: 60, fontWeight: '800', color: '#111111', align: 'center' }),
          makeStickerEl({ name: 'Sello pop', sticker: 'starburst', x: 72, y: 5, w: 22, h: 17, rotation: 10, color: '#FF5A36', secondaryColor: '#FFFFFF', label: 'HOT' }),
          makeStickerEl({ name: 'Cursor clic', sticker: 'cursor_click', x: 75, y: 58, w: 14, h: 12, color: '#FFFFFF', secondaryColor: '#111111' }),
        ],
      },
    },

    // 11. Y2K Retro Futura
    {
      id: 'tpl-y2k-chrome',
      name: 'Y2K Futura',
      tag: 'Exótica',
      description: 'Oscura cromática con anillos orbitales, destellos y tipografía ancha.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-y2k-chrome',
        platform,
        background: { type: 'gradient', color: '#1A103D', color2: '#4B2EFF', angle: 160, blur: 0, overlayColor: '#000', overlayOpacity: 0.1 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.2, grain: 0.05, bottomScrim: 0, glow: 0.55, lightLeak: 0.35, lightLeakColor: '#FF5AE5' },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Anillo orbital', shape: 'ring', x: 4, y: 18, w: 92, h: 58, rotation: -12, fill: '#E5E7FF', opacity: 0.45 }),
          makeImageEl({ name: 'Foto cápsula', src: p1, x: 16, y: 18, w: 68, h: 54, clipShape: 'pill', borderWidth: 8, borderColor: '#C4B5FD', shadow: true }),
          makeStickerEl({ name: 'Destellos Y2K', sticker: 'sparkles', x: 72, y: 12, w: 20, h: 16, color: '#FFFFFF', secondaryColor: '#F472B6' }),
          makeStickerEl({ name: 'Espiral', sticker: 'swirl', x: 7, y: 66, w: 18, h: 13, color: '#A5F3FC' }),
          makeTextEl({ name: 'Título Y2K', text: 'MODO 2026', x: 8, y: 76, w: 84, h: 12, fontFamily: 'Syne', fontSize: 72, fontWeight: '800', align: 'center', color: '#FFFFFF', letterSpacing: 3 }),
          makeTextEl({ name: 'Bajada', text: `${brandName.toUpperCase()}  //  EDITION`, x: 10, y: 88, w: 80, h: 5, fontFamily: 'JetBrains Mono', fontSize: 24, fontWeight: '700', align: 'center', color: '#F9A8D4' }),
        ],
      },
    },

    // 12. Ticket de Evento
    {
      id: 'tpl-event-ticket',
      name: 'Ticket Evento',
      tag: 'Exótica',
      description: 'Entrada gigante troquelada con código, fecha y foto incrustada.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-event-ticket',
        platform,
        background: { type: 'dots', color: '#1F1A17', color2: '#FFB800', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.22 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.14, grain: 0.04, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeStickerEl({ name: 'Ticket base', sticker: 'ticket', x: 7, y: 12, w: 86, h: 76, color: '#FFF4DA', secondaryColor: '#1F1A17', shadow: true }),
          makeImageEl({ name: 'Foto evento', src: p1, x: 34, y: 18, w: 52, h: 42, borderRadius: 18, borderWidth: 6, borderColor: '#1F1A17', shadow: false }),
          makeTextEl({ name: 'Número vertical', text: 'NO.\n042\nVIP', x: 10, y: 34, w: 20, h: 28, fontFamily: 'JetBrains Mono', fontSize: 38, fontWeight: '700', align: 'center', color: c1, lineHeight: 1.3 }),
          makeTextEl({ name: 'Título pase', text: 'ACCESO\nEXCLUSIVO', x: 34, y: 63, w: 52, h: 16, fontFamily: 'Bebas Neue', fontSize: 78, fontWeight: '700', color: '#1F1A17', lineHeight: 0.94 }),
          makeLineEl({ name: 'Separador ticket', lineStyle: 'dashed', x: 34, y: 79, w: 52, h: 2.5, color: '#1F1A17', strokeWidth: 4 }),
          makeTextEl({ name: 'Detalle fecha', text: `VÁLIDO HOY  ·  ${handle}`, x: 34, y: 81.5, w: 52, h: 5, fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: '700', color: '#6C6057' }),
        ],
      },
    },

    // 13. Poster de Cine con Neblina
    {
      id: 'tpl-cinema-poster',
      name: 'Poster de Cine',
      tag: 'Atmósfera',
      description: 'Estética cinematográfica a sangre con neblina, fuga de luz y créditos.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-cinema-poster',
        platform,
        background: { type: 'solid', color: '#0E0D10', color2: '#1F1A17', angle: 90, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.42, grain: 0.09, bottomScrim: 0.65, fog: 0.42, fogColor: '#D6E0EB', lightLeak: 0.28, lightLeakColor: '#FF7A2F' },
        maskGroups: {},
        logo: { ...baseLogo, visible: false },
        elements: [
          makeImageEl({ name: 'Fotograma', src: p1, x: 0, y: 0, w: 100, h: 100, borderRadius: 0, shadow: false, contrast: 1.16, saturate: 0.88 }),
          makeTextEl({ name: 'Tagline', text: 'U N A   H I S T O R I A   R E A L', x: 8, y: 7, w: 84, h: 5, fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: '400', align: 'center', color: '#FFFBF5', letterSpacing: 3 }),
          makeTextEl({ name: 'Título película', text: brandName.toUpperCase(), x: 8, y: 69, w: 84, h: 16, fontFamily: 'Bebas Neue', fontSize: 122, fontWeight: '700', align: 'center', color: '#FFFBF5', letterSpacing: 6 }),
          makeTextEl({ name: 'Créditos pie', text: 'DIRECCIÓN CREATIVA  ·  PRODUCCIÓN  ·  PRÓXIMAMENTE', x: 8, y: 88, w: 84, h: 5, fontFamily: 'JetBrains Mono', fontSize: 18, fontWeight: '400', align: 'center', color: 'rgba(255,251,245,0.78)', letterSpacing: 1.5 }),
        ],
      },
    },

    // 14. Recorte de Diario / Prensa
    {
      id: 'tpl-newspaper-clip',
      name: 'Recorte Diario',
      tag: 'Exótica',
      description: 'Papel antiguo, cabecera clásica serif, líneas dobles y foto blanco y negro.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-newspaper-clip',
        platform,
        background: { type: 'solid', color: '#EFE8DA', color2: '#EFE8DA', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.14, grain: 0.08, bottomScrim: 0 },
        maskGroups: {},
        logo: { ...baseLogo, visible: false },
        elements: [
          makeLineEl({ name: 'Doble línea top', lineStyle: 'double_line', x: 7, y: 6, w: 86, h: 3, color: '#1F1A17', strokeWidth: 4 }),
          makeTextEl({ name: 'Cabecera diario', text: 'EL ESTUDIO DIARIO', x: 7, y: 9.5, w: 86, h: 8, fontFamily: 'Playfair Display', fontSize: 66, fontWeight: '700', align: 'center', color: '#1F1A17' }),
          makeLineEl({ name: 'Línea sub', lineStyle: 'double_line', x: 7, y: 18, w: 86, h: 3, color: '#1F1A17', strokeWidth: 3 }),
          makeTextEl({ name: 'Fecha', text: `EDICIÓN ESPECIAL  ·  ${brandName.toUpperCase()}  ·  ${handle}`, x: 7, y: 21.5, w: 86, h: 4, fontFamily: 'JetBrains Mono', fontSize: 20, fontWeight: '700', align: 'center', color: '#4A4038' }),
          makeImageEl({ name: 'Foto prensa B&N', src: p1, x: 7, y: 27, w: 86, h: 46, borderRadius: 0, grayscale: 1, contrast: 1.24, shadow: false, borderWidth: 3, borderColor: '#1F1A17' }),
          makeTextEl({ name: 'Titular noticia', text: 'Un nuevo capítulo en el diseño digital', x: 7, y: 76, w: 86, h: 12, fontFamily: 'Fraunces', fontSize: 54, fontWeight: '700', fontStyle: 'italic', color: '#1F1A17', lineHeight: 1.08 }),
          makeTextEl({ name: 'Columna corta', text: 'Toda la identidad visual lista para publicar en segundos.', x: 7, y: 89, w: 86, h: 5, fontFamily: 'DM Sans', fontSize: 25, fontWeight: '600', color: '#4A4038' }),
        ],
      },
    },

    // 15. Corte Diagonal
    {
      id: 'tpl-diagonal-cut',
      name: 'Corte Diagonal',
      tag: 'Exótica',
      description: 'Recorte paralelogramo inclinado con dinamismo deportivo y flechas.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-diagonal-cut',
        platform,
        background: { type: 'gradient', color: '#111827', color2: c1, angle: 125, blur: 0, overlayColor: '#000', overlayOpacity: 0.1 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.12, grain: 0.04, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Franja paralela', shape: 'parallelogram', x: -6, y: 22, w: 112, h: 50, fill: c2, borderRadius: 0 }),
          makeImageEl({ name: 'Foto diagonal', src: p1, x: 4, y: 18, w: 92, h: 54, clipShape: 'parallelogram', borderWidth: 8, borderColor: '#FFFFFF', shadow: true }),
          makeTextEl({ name: 'Título velocidad', text: 'IMPACTO TOTAL', x: 8, y: 6, w: 84, h: 10, fontFamily: 'Oswald', fontSize: 78, fontWeight: '700', fontStyle: 'italic', color: '#FFFFFF' }),
          makeLineEl({ name: 'Zigzag base', lineStyle: 'zigzag', x: 8, y: 76, w: 46, h: 4, color: c2, strokeWidth: 6 }),
          makeTextEl({ name: 'Copy inferior', text: `${brandName} · Nueva línea`, x: 8, y: 82, w: 84, h: 8, fontFamily: 'Montserrat', fontSize: 42, fontWeight: '800', color: '#FFFFFF' }),
        ],
      },
    },

    // 16. Antes y Después
    {
      id: 'tpl-before-after',
      name: 'Antes / Después',
      tag: 'Útil',
      description: 'Comparación directa en dos paneles verticales con etiquetas claras.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-before-after',
        platform,
        background: { type: 'solid', color: '#FFFBF5', color2: '#FFFBF5', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeTextEl({ name: 'Título comp', text: 'Mirá el cambio', x: 8, y: 5, w: 84, h: 9, fontFamily: 'Bricolage Grotesque', fontSize: 64, fontWeight: '800', align: 'center', color: '#1F1A17' }),
          makeImageEl({ name: 'Foto Antes', src: p1, x: 5, y: 18, w: 43, h: 64, borderRadius: 20, grayscale: 0.65, brightness: 0.92, shadow: true }),
          makeImageEl({ name: 'Foto Después', src: p2, x: 52, y: 18, w: 43, h: 64, borderRadius: 20, contrast: 1.12, saturate: 1.16, shadow: true }),
          makeTextEl({ name: 'Pill Antes', text: 'ANTES', x: 14, y: 74, w: 25, h: 6, fontFamily: 'JetBrains Mono', fontSize: 28, fontWeight: '700', align: 'center', color: '#FFFBF5', bgColor: '#1F1A17', bgRadius: 30, bgPadding: 10 }),
          makeTextEl({ name: 'Pill Después', text: 'DESPUÉS', x: 59, y: 74, w: 29, h: 6, fontFamily: 'JetBrains Mono', fontSize: 28, fontWeight: '700', align: 'center', color: '#FFFBF5', bgColor: '#14A86B', bgRadius: 30, bgPadding: 10 }),
          makeLineEl({ name: 'Flecha centro', lineStyle: 'arrow_right', x: 42, y: 47, w: 16, h: 6, color: c1, strokeWidth: 8 }),
          makeTextEl({ name: 'Pie', text: `${brandName}  ·  ${handle}`, x: 8, y: 88, w: 84, h: 5, fontFamily: 'DM Sans', fontSize: 28, fontWeight: '700', align: 'center', color: '#6C6057' }),
        ],
      },
    },

    // 17. Atmósfera Neón
    {
      id: 'tpl-cyber-neon',
      name: 'Atmósfera Neón',
      tag: 'Atmósfera',
      description: 'Luces magenta y cobalto, brillos bokeh y anillo geométrico brillante.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-cyber-neon',
        platform,
        background: { type: 'gradient', color: '#0B0C1C', color2: '#1D1446', angle: 140, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.34, grain: 0.06, bottomScrim: 0.25, atmosphere: 0.34, atmosphereColor: '#E84D8A', lightLeak: 0.52, lightLeakColor: '#2558FF', glow: 0.65 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Halo exterior', shape: 'ring', x: 10, y: 12, w: 80, h: 64, fill: '#E84D8A', opacity: 0.65 }),
          makeImageEl({ name: 'Foto central', src: p1, x: 18, y: 19, w: 64, h: 50, clipShape: 'circle', borderWidth: 6, borderColor: '#38BDF8', shadow: true }),
          makeTextEl({ name: 'Título neón', text: 'NOCHE\nCREATIVA', x: 8, y: 74, w: 84, h: 16, fontFamily: 'Syne', fontSize: 68, fontWeight: '800', align: 'center', color: '#FFFFFF', lineHeight: 1.0 }),
          makeStickerEl({ name: 'Sol radial', sticker: 'sunburst_lines', x: 68, y: 6, w: 22, h: 18, color: '#38BDF8', opacity: 0.7 }),
        ],
      },
    },

    // 18. Bruma Botánica
    {
      id: 'tpl-botanical-mist',
      name: 'Bruma Botánica',
      tag: 'Atmósfera',
      description: 'Verde salvia calmado, neblina suave y arco editorial con serif.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-botanical-mist',
        platform,
        background: { type: 'solid', color: '#DDE6DC', color2: '#DDE6DC', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.06, grain: 0.03, bottomScrim: 0, fog: 0.44, fogColor: '#F7FAF6', sunRays: 0.25 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Arco fondo', shape: 'arch', x: 14, y: 14, w: 72, h: 66, fill: '#B7C8B5' }),
          makeImageEl({ name: 'Retrato arco', src: p1, x: 19, y: 18, w: 62, h: 58, clipShape: 'arch', borderWidth: 6, borderColor: '#FFFBF5', shadow: true }),
          makeStickerEl({ name: 'Ola suave', sticker: 'wave_band', x: 0, y: 80, w: 100, h: 20, color: '#2F4333', opacity: 0.92 }),
          makeTextEl({ name: 'Título calma', text: 'Calma visual', x: 10, y: 82, w: 80, h: 8, fontFamily: 'Fraunces', fontSize: 64, fontWeight: '700', fontStyle: 'italic', align: 'center', color: '#FFFBF5' }),
          makeTextEl({ name: 'Handle', text: handle, x: 10, y: 91, w: 80, h: 5, fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: '400', align: 'center', color: '#DDE6DC' }),
        ],
      },
    },

    // 19. Tira de Película
    {
      id: 'tpl-film-strip',
      name: 'Tira Película',
      tag: '3 Fotos',
      description: 'Secuencia vertical de 3 fotogramas analógicos sobre cinta oscura.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-film-strip',
        platform,
        background: { type: 'solid', color: '#181513', color2: '#181513', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.28, grain: 0.08, bottomScrim: 0, lightLeak: 0.22, lightLeakColor: '#FF7A2F' },
        maskGroups: {},
        logo: { ...baseLogo, visible: false },
        elements: [
          makeLineEl({ name: 'Perforación izq', lineStyle: 'dotted', x: 5, y: 4, w: 90, h: 2, color: '#FAF2E6', strokeWidth: 10, opacity: 0.4 }),
          makeImageEl({ name: 'Frame 01', src: p1, x: 12, y: 8, w: 76, h: 25, borderRadius: 6, borderWidth: 4, borderColor: '#2C2623', shadow: false }),
          makeImageEl({ name: 'Frame 02', src: p2, x: 12, y: 36, w: 76, h: 25, borderRadius: 6, borderWidth: 4, borderColor: '#2C2623', shadow: false }),
          makeImageEl({ name: 'Frame 03', src: p3, x: 12, y: 64, w: 76, h: 25, borderRadius: 6, borderWidth: 4, borderColor: '#2C2623', shadow: false }),
          makeLineEl({ name: 'Perforación der', lineStyle: 'dotted', x: 5, y: 92, w: 90, h: 2, color: '#FAF2E6', strokeWidth: 10, opacity: 0.4 }),
          makeTextEl({ name: 'Código film', text: `KODAK 400  ·  ${brandName.toUpperCase()}`, x: 12, y: 94.5, w: 76, h: 4, fontFamily: 'JetBrains Mono', fontSize: 19, fontWeight: '700', align: 'center', color: '#FFB800' }),
        ],
      },
    },

    // 20. Mosaico 4 Fotos
    {
      id: 'tpl-mosaic-quad',
      name: 'Mosaico 4 Fotos',
      tag: 'Multi-foto',
      description: 'Moodboard de 4 imágenes en grilla editorial con sello central.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-mosaic-quad',
        platform,
        background: { type: 'solid', color: '#FFFBF5', color2: '#FFFBF5', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeImageEl({ name: 'Cuadro 1', src: p1, x: 5, y: 5, w: 43, h: 43, borderRadius: 20, shadow: false }),
          makeImageEl({ name: 'Cuadro 2', src: p2, x: 52, y: 5, w: 43, h: 43, borderRadius: 20, shadow: false }),
          makeImageEl({ name: 'Cuadro 3', src: p3, x: 5, y: 52, w: 43, h: 43, borderRadius: 20, shadow: false }),
          makeImageEl({ name: 'Cuadro 4', src: p1, x: 52, y: 52, w: 43, h: 43, borderRadius: 20, grayscale: 0.4, shadow: false }),
          makeShapeEl({ name: 'Centro círculo', shape: 'circle', x: 31, y: 34, w: 38, h: 32, fill: '#1F1A17', stroke: '#FFFBF5', strokeWidth: 10, shadow: true }),
          makeTextEl({ name: 'Texto centro', text: 'MOOD\nBOARD', x: 33, y: 42, w: 34, h: 16, fontFamily: 'Syne', fontSize: 42, fontWeight: '800', align: 'center', color: '#FFFBF5', lineHeight: 1.05 }),
        ],
      },
    },

    // 21. Pop Corazón
    {
      id: 'tpl-heart-pop',
      name: 'Pop Corazón',
      tag: 'Exótica',
      description: 'Recorte en forma de corazón con rayos vibrantes y vibra divertida.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-heart-pop',
        platform,
        background: { type: 'dots', color: '#FFE9F1', color2: '#E84D8A', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.24 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeStickerEl({ name: 'Sol fondo', sticker: 'sunburst_lines', x: 10, y: 12, w: 80, h: 64, color: '#FF9EC2', opacity: 0.7 }),
          makeImageEl({ name: 'Foto corazón', src: p1, x: 12, y: 14, w: 76, h: 58, clipShape: 'heart', borderWidth: 10, borderColor: '#FFFBF5', shadow: true }),
          makeTextEl({ name: 'Título pop', text: 'Favorito del mes', x: 8, y: 74, w: 84, h: 11, fontFamily: 'Caveat', fontSize: 92, fontWeight: '700', align: 'center', color: '#D11E67' }),
          makeStickerEl({ name: 'Etiqueta precio', sticker: 'price_tag', x: 58, y: 10, w: 30, h: 10, rotation: 8, color: '#FFB800', secondaryColor: '#1F1A17', label: 'TOP 1' }),
        ],
      },
    },

    // 22. Anillo Solar (Hora Dorada)
    {
      id: 'tpl-solar-ring',
      name: 'Anillo Solar',
      tag: 'Atmósfera',
      description: 'Haces de sol cálidos, halo radial y estética dorada envolvente.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-solar-ring',
        platform,
        background: { type: 'gradient', color: '#FFF0C2', color2: '#FF884B', angle: 165, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.1, grain: 0.03, bottomScrim: 0, sunRays: 0.48, lightLeak: 0.45, lightLeakColor: '#FF8A3D', glow: 0.45 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeStickerEl({ name: 'Rayos sol', sticker: 'sunburst_lines', x: 14, y: 10, w: 72, h: 58, color: '#FFFBF5', opacity: 0.65 }),
          makeShapeEl({ name: 'Anillo dorado', shape: 'ring', x: 17, y: 13, w: 66, h: 52, fill: '#FFFBF5', opacity: 0.9 }),
          makeImageEl({ name: 'Foto solar', src: p1, x: 23, y: 18, w: 54, h: 42, clipShape: 'circle', shadow: true }),
          makeTextEl({ name: 'Título dorado', text: 'Edición\nDorada', x: 10, y: 69, w: 80, h: 20, fontFamily: 'Playfair Display', fontSize: 80, fontWeight: '700', fontStyle: 'italic', align: 'center', color: '#3E1E0C', lineHeight: 1.0 }),
        ],
      },
    },

    // 23. Oferta Flash
    {
      id: 'tpl-flash-promo',
      name: 'Oferta Flash',
      tag: 'Venta',
      description: 'Estructura pensada para promociones urgentes, precios y CTAs directos.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-flash-promo',
        platform,
        background: { type: 'solid', color: '#FF3E29', color2: '#FF3E29', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.1, grain: 0.03, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeLineEl({ name: 'Zigzag top', lineStyle: 'zigzag', x: 0, y: 6, w: 100, h: 4, color: '#FFE600', strokeWidth: 9 }),
          makeTextEl({ name: 'Titular oferta', text: 'SOLO POR 24HS', x: 8, y: 11, w: 84, h: 10, fontFamily: 'Bebas Neue', fontSize: 94, fontWeight: '700', align: 'center', color: '#FFE600', letterSpacing: 2 }),
          makeImageEl({ name: 'Producto promo', src: p1, x: 14, y: 24, w: 72, h: 46, borderRadius: 28, borderWidth: 10, borderColor: '#FFFBF5', shadow: true }),
          makeStickerEl({ name: 'Precio', sticker: 'price_tag', x: 56, y: 19, w: 36, h: 12, rotation: -8, color: '#FFE600', secondaryColor: '#1F1A17', label: '-30% OFF' }),
          makeTextEl({ name: 'CTA botón', text: 'COMPRAR AHORA', x: 16, y: 76, w: 68, h: 10, fontFamily: 'Montserrat', fontSize: 44, fontWeight: '800', align: 'center', color: '#1F1A17', bgColor: '#FFFBF5', bgPadding: 18, bgRadius: 50 }),
          makeLineEl({ name: 'Zigzag bot', lineStyle: 'zigzag', x: 0, y: 90, w: 100, h: 4, color: '#FFE600', strokeWidth: 9 }),
        ],
      },
    },

    // 24. Portada Podcast
    {
      id: 'tpl-podcast-cover',
      name: 'Portada Podcast',
      tag: 'Audio',
      description: 'Estilo episodio de audio o entrevista con corona y ondas sonoras.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-podcast-cover',
        platform,
        background: { type: 'split', color: '#10214B', color2: '#1B3A8A', angle: 90, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.16, grain: 0.04, bottomScrim: 0, glow: 0.25 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeStickerEl({ name: 'Badge episodio', sticker: 'badge_ribbon', x: 8, y: 6, w: 36, h: 5.5, color: '#FFB800', secondaryColor: '#10214B', label: 'EP. 18' }),
          makeImageEl({ name: 'Foto invitado', src: p1, x: 18, y: 16, w: 64, h: 48, borderRadius: 28, rotation: -2, borderWidth: 8, borderColor: '#FFFBF5', shadow: true }),
          makeStickerEl({ name: 'Corona', sticker: 'crown', x: 70, y: 9, w: 16, h: 11, rotation: 16, color: '#FFB800', secondaryColor: '#10214B' }),
          makeLineEl({ name: 'Onda sonora', lineStyle: 'wavy', x: 10, y: 69, w: 80, h: 4, color: '#FFB800', strokeWidth: 7 }),
          makeTextEl({ name: 'Título episodio', text: 'Ideas que construyen marcas reales', x: 10, y: 75, w: 80, h: 14, fontFamily: 'Bricolage Grotesque', fontSize: 54, fontWeight: '800', align: 'center', color: '#FFFBF5', lineHeight: 1.06 }),
          makeTextEl({ name: 'Plataforma', text: 'DISPONIBLE EN SPOTIFY & YOUTUBE', x: 10, y: 90, w: 80, h: 4, fontFamily: 'JetBrains Mono', fontSize: 20, fontWeight: '700', align: 'center', color: '#A8D8FF' }),
        ],
      },
    },

    // 25. Galería Triple Arcos
    {
      id: 'tpl-arch-gallery',
      name: 'Galería 3 Arcos',
      tag: '3 Fotos',
      description: 'Tres ventanas en arco verticales lado a lado con elegancia editorial.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-arch-gallery',
        platform,
        background: { type: 'solid', color: '#FBF4EA', color2: '#FBF4EA', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeTextEl({ name: 'Título galería', text: 'Nueva Colección', x: 8, y: 7, w: 84, h: 9, fontFamily: 'Playfair Display', fontSize: 64, fontWeight: '700', align: 'center', color: c3 }),
          makeImageEl({ name: 'Arco 1', src: p1, x: 5, y: 22, w: 28, h: 52, clipShape: 'arch', borderWidth: 4, borderColor: c1, shadow: true }),
          makeImageEl({ name: 'Arco 2', src: p2, x: 36, y: 18, w: 28, h: 56, clipShape: 'arch', borderWidth: 4, borderColor: c1, shadow: true }),
          makeImageEl({ name: 'Arco 3', src: p3, x: 67, y: 22, w: 28, h: 52, clipShape: 'arch', borderWidth: 4, borderColor: c1, shadow: true }),
          makeLineEl({ name: 'Doble base', lineStyle: 'double_line', x: 14, y: 80, w: 72, h: 3, color: c3, strokeWidth: 3 }),
          makeTextEl({ name: 'Pie', text: `${brandName.toUpperCase()}  ·  ${handle}`, x: 8, y: 85, w: 84, h: 5, fontFamily: 'JetBrains Mono', fontSize: 23, fontWeight: '400', align: 'center', color: c3 }),
        ],
      },
    },

    // 26. Plano Técnico (Blueprint)
    {
      id: 'tpl-blueprint-tech',
      name: 'Plano Técnico',
      tag: 'Exótica',
      description: 'Estilo arquitectura azul cobalto con grilla blanca y foto hexagonal.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-blueprint-tech',
        platform,
        background: { type: 'grid_paper', color: '#173F9C', color2: '#FFFFFF', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.22 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.14, grain: 0.03, bottomScrim: 0 },
        maskGroups: {},
        logo: { ...baseLogo, visible: false },
        elements: [
          makeStickerEl({ name: 'Esquinas plano', sticker: 'frame_corner', x: 5, y: 4, w: 90, h: 92, color: '#FFFFFF', opacity: 0.8 }),
          makeTextEl({ name: 'Etiqueta ref', text: 'FIG. 01  //  ESPECIFICACIÓN VISUAL', x: 10, y: 8, w: 80, h: 4, fontFamily: 'JetBrains Mono', fontSize: 22, fontWeight: '700', color: '#BFD8FF' }),
          makeImageEl({ name: 'Hexágono foto', src: p1, x: 17, y: 18, w: 66, h: 52, clipShape: 'hexagon', borderWidth: 6, borderColor: '#FFFFFF', shadow: false }),
          makeStickerEl({ name: 'Trama puntos', sticker: 'dots_cluster', x: 8, y: 66, w: 22, h: 12, color: '#FFB800', opacity: 0.9 }),
          makeTextEl({ name: 'Título técnico', text: 'DISEÑO CON\nESTRUCTURA', x: 10, y: 74, w: 80, h: 16, fontFamily: 'Space Grotesk', fontSize: 60, fontWeight: '700', color: '#FFFFFF', lineHeight: 1.04 }),
        ],
      },
    },

    // 27. Eje Cruzado Editorial
    {
      id: 'tpl-cross-editorial',
      name: 'Eje Cruzado',
      tag: 'Exótica',
      description: 'Recorte geométrico en cruz combinado con segunda foto y notas curvas.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-cross-editorial',
        platform,
        background: { type: 'solid', color: '#F3ECE1', color2: '#F3ECE1', angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.03, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeShapeEl({ name: 'Cruz decorativa', shape: 'cross', x: 8, y: 10, w: 84, h: 66, fill: c1, opacity: 0.92 }),
          makeImageEl({ name: 'Foto en cruz', src: p1, x: 14, y: 15, w: 72, h: 56, clipShape: 'cross', shadow: true }),
          makeStickerEl({ name: 'Espiral acento', sticker: 'swirl', x: 74, y: 62, w: 18, h: 14, color: c3 }),
          makeTextEl({ name: 'Título cruz', text: 'Enfoque 360', x: 10, y: 79, w: 80, h: 10, fontFamily: 'Syne', fontSize: 64, fontWeight: '800', align: 'center', color: c3 }),
          makeTextEl({ name: 'Sub', text: `${brandName} · ${handle}`, x: 10, y: 89, w: 80, h: 5, fontFamily: 'JetBrains Mono', fontSize: 23, fontWeight: '400', align: 'center', color: '#6C6057' }),
        ],
      },
    },

    // 28. Rombos Dúo
    {
      id: 'tpl-diamond-duo',
      name: 'Rombos Dúo',
      tag: 'Exótica',
      description: 'Dos fotografías recortadas en rombo flotando con patrón minimalista.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-diamond-duo',
        platform,
        background: { type: 'dots', color: '#FAF6F0', color2: c1, angle: 0, blur: 0, overlayColor: '#000', overlayOpacity: 0, patternOpacity: 0.2 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0, grain: 0.02, bottomScrim: 0 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeImageEl({ name: 'Rombo 1', src: p1, x: 8, y: 10, w: 54, h: 46, clipShape: 'diamond', borderWidth: 8, borderColor: '#FFFBF5', shadow: true }),
          makeImageEl({ name: 'Rombo 2', src: p2, x: 38, y: 36, w: 54, h: 46, clipShape: 'diamond', borderWidth: 8, borderColor: c2, shadow: true }),
          makeTextEl({ name: 'Título', text: 'DUO\nEDITION', x: 8, y: 66, w: 42, h: 20, fontFamily: 'Oswald', fontSize: 70, fontWeight: '700', color: c3, lineHeight: 0.96 }),
          makeTextEl({ name: 'Arriba derecha', text: handle, x: 56, y: 14, w: 36, h: 5, fontFamily: 'JetBrains Mono', fontSize: 24, fontWeight: '700', align: 'right', color: c1 }),
        ],
      },
    },

    // 29. Sueño Dorado (Neblina + Rayos + Fuga de luz)
    {
      id: 'tpl-golden-dream',
      name: 'Sueño Dorado',
      tag: 'Atmósfera',
      description: 'Neblina cálida, rayos de sol diagonales, fuga de luz y nota manuscrita.',
      selectedForExport: false,
      recipe: {
        templateId: 'tpl-golden-dream',
        platform,
        background: { type: 'gradient', color: '#FDE8CD', color2: '#F6B882', angle: 150, blur: 0, overlayColor: '#000', overlayOpacity: 0 },
        effects: { brightness: 1, contrast: 1, saturate: 1, warmth: 0, grayscale: 0, vignette: 0.08, grain: 0.04, bottomScrim: 0, fog: 0.34, fogColor: '#FFF7E8', lightLeak: 0.48, lightLeakColor: '#FF8C42', sunRays: 0.42, glow: 0.36 },
        maskGroups: {},
        logo: baseLogo,
        elements: [
          makeImageEl({ name: 'Foto soñada', src: p1, x: 10, y: 10, w: 80, h: 64, borderRadius: 48, shadow: true, warmth: 0.14 }),
          makeTextEl({ name: 'Nota manuscrita', text: 'Instantes que se quedan', x: 8, y: 76, w: 84, h: 12, fontFamily: 'Caveat', fontSize: 82, fontWeight: '700', align: 'center', color: '#4A2511' }),
          makeTextEl({ name: 'Pie', text: `${brandName}  ·  ${handle}`, x: 10, y: 89, w: 80, h: 5, fontFamily: 'DM Sans', fontSize: 24, fontWeight: '600', align: 'center', color: '#7A4628' }),
        ],
      },
    },
  ];

  // Aplicar las coordenadas nativas pre-definidas de cada formato (1:1, 9:16 Story, 9:16 TikTok, 16:9 YouTube)
  return rawTemplates.map((tpl) => ({
    ...tpl,
    recipe: {
      ...tpl.recipe,
      platform,
      elements: applyPlatformLayout(tpl.id, platform, tpl.recipe.elements),
    },
  }));
}

export function createBaseRecipe(
  client?: ClientProfile,
  platform: PlatformKey = 'instagram_feed',
  initialPhotos: string[] = []
): DesignRecipe {
  return buildDiverseTemplates(platform, client, initialPhotos)[0].recipe;
}

export function cloneElements(els: CanvasElement[]): CanvasElement[] {
  return els.map((e) => ({
    ...e,
    ...(e.animation ? { animation: { ...e.animation } } : {}),
    ...(e.type === 'shape' || e.type === 'text' || e.type === 'sticker'
      ? { imageFill: e.imageFill ? { ...e.imageFill } : null }
      : {}),
  })) as CanvasElement[];
}
