import {
  CanvasElement,
  ClientProfile,
  DesignRecipe,
  ExportedRecipeFile,
  PlatformKey,
} from '../types/studio';
import {
  makeImageEl,
  makeLineEl,
  makeShapeEl,
  makeStickerEl,
  makeTextEl,
  nextId,
} from './templates';

const VALID_PLATFORMS: PlatformKey[] = [
  'instagram_feed',
  'instagram_square',
  'story_reels',
  'youtube_thumb',
  'tiktok_cover',
];

export function exportRecipeToJsonString(
  recipe: DesignRecipe,
  meta: { name: string; caption?: string; hashtags?: string[] }
): string {
  // Mantiene imágenes data:URL si existen, o deja placeholders si pesan demasiado?
  // Las conservamos para que al re-importar vuelva TODO exacto.
  const payload: ExportedRecipeFile = {
    version: 2,
    exportedAt: new Date().toISOString(),
    name: meta.name || 'estructura-estudio',
    platform: recipe.platform,
    caption: meta.caption,
    hashtags: meta.hashtags,
    recipe,
  };
  return JSON.stringify(payload, null, 2);
}

export function downloadRecipeJsonFile(
  recipe: DesignRecipe,
  meta: { name: string; caption?: string; hashtags?: string[] }
) {
  const json = exportRecipeToJsonString(recipe, meta);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug = (meta.name || 'estructura')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  a.href = url;
  a.download = `${slug || 'estructura'}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function hydrateElement(
  raw: Record<string, unknown>,
  availablePhotos: string[],
  imgCursor: { value: number }
): CanvasElement {
  const type = String(raw.type || 'shape');
  const common = {
    id: typeof raw.id === 'string' && raw.id ? raw.id : nextId(type.slice(0, 3)),
    name: typeof raw.name === 'string' ? raw.name : 'Elemento',
    x: typeof raw.x === 'number' ? raw.x : 12,
    y: typeof raw.y === 'number' ? raw.y : 14,
    w: typeof raw.w === 'number' ? raw.w : 40,
    h: typeof raw.h === 'number' ? raw.h : 20,
    rotation: typeof raw.rotation === 'number' ? raw.rotation : 0,
    opacity: typeof raw.opacity === 'number' ? raw.opacity : 1,
    visible: raw.visible !== false,
    locked: Boolean(raw.locked),
    shadow: Boolean(raw.shadow),
    animation: raw.animation as CanvasElement['animation'],
    maskGroupId: typeof raw.maskGroupId === 'string' ? raw.maskGroupId : null,
  };

  if (type === 'image') {
    const rawSrc = typeof raw.src === 'string' ? raw.src : '';
    const isValidImg =
      rawSrc.startsWith('data:image/') ||
      rawSrc.startsWith('http://') ||
      rawSrc.startsWith('https://') ||
      rawSrc.startsWith('/');
    const fallbackSrc =
      availablePhotos[imgCursor.value % Math.max(1, availablePhotos.length)] || '';
    imgCursor.value += 1;
    const finalSrc = isValidImg ? rawSrc : fallbackSrc;
    return makeImageEl({
      ...common,
      ...(raw as Record<string, unknown>),
      src: finalSrc,
      originalSrc: isValidImg ? (typeof raw.originalSrc === 'string' ? raw.originalSrc : finalSrc) : finalSrc,
    });
  }

  if (type === 'text') {
    return makeTextEl({
      ...common,
      ...(raw as Record<string, unknown>),
      text: typeof raw.text === 'string' ? raw.text : 'Texto importado',
    });
  }

  if (type === 'sticker') {
    return makeStickerEl({
      ...common,
      ...(raw as Record<string, unknown>),
    });
  }

  if (type === 'line') {
    return makeLineEl({
      ...common,
      ...(raw as Record<string, unknown>),
    });
  }

  return makeShapeEl({
    ...common,
    ...(raw as Record<string, unknown>),
  });
}

export function parseImportedRecipeJson(
  rawText: string,
  availablePhotos: string[]
): {
  recipe: DesignRecipe;
  name?: string;
  caption?: string;
  hashtags?: string[];
} {
  // Permitir pegar JSON envuelto en ```json ... ```
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '');

  const parsed = JSON.parse(cleaned) as Record<string, unknown>;
  const rootRecipe = (
    parsed.recipe && typeof parsed.recipe === 'object' ? parsed.recipe : parsed
  ) as Record<string, unknown>;

  const platformCandidate = String(rootRecipe.platform || parsed.platform || 'instagram_feed') as PlatformKey;
  const platform: PlatformKey = VALID_PLATFORMS.includes(platformCandidate)
    ? platformCandidate
    : 'instagram_feed';

  const bgRaw = (rootRecipe.background && typeof rootRecipe.background === 'object'
    ? rootRecipe.background
    : {}) as Record<string, unknown>;

  const effRaw = (rootRecipe.effects && typeof rootRecipe.effects === 'object'
    ? rootRecipe.effects
    : {}) as Record<string, unknown>;

  const logoRaw = (rootRecipe.logo && typeof rootRecipe.logo === 'object'
    ? rootRecipe.logo
    : {}) as Record<string, unknown>;

  const imgCursor = { value: 0 };
  const rawElements = Array.isArray(rootRecipe.elements) ? rootRecipe.elements : [];
  const elements = rawElements
    .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
    .map((item) => hydrateElement(item, availablePhotos, imgCursor));

  // Hidratar maskGroups reemplazando placeholders por fotos subidas
  const maskGroups: DesignRecipe['maskGroups'] = {};
  if (rootRecipe.maskGroups && typeof rootRecipe.maskGroups === 'object') {
    for (const [gid, groupVal] of Object.entries(rootRecipe.maskGroups as Record<string, unknown>)) {
      if (!groupVal || typeof groupVal !== 'object') continue;
      const g = groupVal as Record<string, unknown>;
      const rawSrc = typeof g.src === 'string' ? g.src : '';
      const valid = rawSrc.startsWith('data:image/') || rawSrc.startsWith('http');
      maskGroups[gid] = {
        id: gid,
        src: valid ? rawSrc : availablePhotos[0] || '',
        zoom: typeof g.zoom === 'number' ? g.zoom : 1,
        offsetX: typeof g.offsetX === 'number' ? g.offsetX : 0,
        offsetY: typeof g.offsetY === 'number' ? g.offsetY : 0,
        scope: g.scope === 'canvas' ? 'canvas' : 'selection',
        brightness: typeof g.brightness === 'number' ? g.brightness : 1,
        contrast: typeof g.contrast === 'number' ? g.contrast : 1,
        saturate: typeof g.saturate === 'number' ? g.saturate : 1,
        grayscale: typeof g.grayscale === 'number' ? g.grayscale : 0,
      };
    }
  }

  const recipe: DesignRecipe = {
    platform,
    background: {
      type: (bgRaw.type as DesignRecipe['background']['type']) || 'solid',
      color: typeof bgRaw.color === 'string' ? bgRaw.color : '#FAF2E6',
      color2: typeof bgRaw.color2 === 'string' ? bgRaw.color2 : '#FF5A36',
      angle: typeof bgRaw.angle === 'number' ? bgRaw.angle : 135,
      blur: typeof bgRaw.blur === 'number' ? bgRaw.blur : 24,
      overlayColor: typeof bgRaw.overlayColor === 'string' ? bgRaw.overlayColor : '#1F1A17',
      overlayOpacity: typeof bgRaw.overlayOpacity === 'number' ? bgRaw.overlayOpacity : 0,
      patternOpacity: typeof bgRaw.patternOpacity === 'number' ? bgRaw.patternOpacity : 0.12,
    },
    effects: {
      brightness: typeof effRaw.brightness === 'number' ? effRaw.brightness : 1,
      contrast: typeof effRaw.contrast === 'number' ? effRaw.contrast : 1,
      saturate: typeof effRaw.saturate === 'number' ? effRaw.saturate : 1,
      warmth: typeof effRaw.warmth === 'number' ? effRaw.warmth : 0,
      grayscale: typeof effRaw.grayscale === 'number' ? effRaw.grayscale : 0,
      vignette: typeof effRaw.vignette === 'number' ? effRaw.vignette : 0.04,
      grain: typeof effRaw.grain === 'number' ? effRaw.grain : 0.02,
      bottomScrim: typeof effRaw.bottomScrim === 'number' ? effRaw.bottomScrim : 0,
    },
    elements,
    maskGroups,
    logo: {
      visible: logoRaw.visible !== false,
      position: (logoRaw.position as DesignRecipe['logo']['position']) || 'top-right',
      scale: typeof logoRaw.scale === 'number' ? logoRaw.scale : 0.13,
      opacity: typeof logoRaw.opacity === 'number' ? logoRaw.opacity : 0.96,
      badgeBg: logoRaw.badgeBg !== false,
    },
  };

  return {
    recipe,
    name: typeof parsed.name === 'string' ? parsed.name : undefined,
    caption: typeof parsed.caption === 'string' ? parsed.caption : undefined,
    hashtags: Array.isArray(parsed.hashtags)
      ? parsed.hashtags.map((t) => String(t).replace(/^#/, ''))
      : undefined,
  };
}

export function buildExternalAiPromptTemplate(client?: ClientProfile, platform: PlatformKey = 'instagram_feed'): string {
  return `Actuá como director de arte. Devolveme ÚNICAMENTE un JSON válido (sin markdown ni texto extra) para importar en mi estudio de diseño de redes sociales.

Cliente: ${client?.name || 'Mi marca'} (${client?.handle || '@cuenta'})
Colores de marca: primario ${client?.primaryColor || '#FF5A36'}, secundario ${client?.secondaryColor || '#FFB800'}, acento ${client?.accentColor || '#1F1A17'}
Formato objetivo: ${platform}

Usá exactamente esta estructura (coordenadas x, y, w, h en porcentajes de 0 a 100):
{
  "name": "Nombre del diseño",
  "caption": "Copy humano listo para redes",
  "hashtags": ["tag1", "tag2", "tag3"],
  "recipe": {
    "platform": "${platform}",
    "background": { "type": "solid|gradient|split|grid_paper|dots|blur_image", "color": "#FAF2E6", "color2": "#FF5A36", "angle": 135, "blur": 24, "overlayOpacity": 0 },
    "effects": { "vignette": 0.05, "grain": 0.03, "bottomScrim": 0 },
    "elements": [
      { "type": "shape", "name": "Bloque", "shape": "rect|rounded|circle|triangle|diamond|star|arch|hexagon|blob|pentagon|parallelogram|pill|cross|heart|ring", "x": 0, "y": 0, "w": 100, "h": 18, "fill": "#FF5A36", "stroke": "transparent", "strokeWidth": 0, "borderRadius": 0 },
      { "type": "image", "name": "Foto 1", "src": "{{FOTO_1}}", "x": 10, "y": 22, "w": 80, "h": 52, "borderRadius": 24, "shadow": true },
      { "type": "text", "name": "Título", "text": "Tu titular", "fontFamily": "Bricolage Grotesque|Bebas Neue|Fraunces|Playfair Display|Oswald|Caveat|Montserrat|Syne|Space Grotesk|DM Sans|JetBrains Mono", "fontSize": 68, "fontWeight": "800", "fontStyle": "normal", "align": "left", "color": "#1F1A17", "bgColor": "transparent", "x": 10, "y": 78, "w": 80, "h": 12 },
      { "type": "sticker", "name": "Sello", "sticker": "starburst|tape|arrow_curved|sparkles|burst_lines|check_seal|frame_corner|speech_bubble|scribble_underline|badge_ribbon|crown|wave_band|price_tag|swirl|dots_cluster|sunburst_lines|ticket|cursor_click", "x": 70, "y": 14, "w": 22, "h": 16, "color": "#FFB800", "secondaryColor": "#1F1A17", "label": "NUEVO" },
      { "type": "line", "name": "Separador", "lineStyle": "solid|dashed|dotted|arrow_right|double_arrow|wavy|zigzag|double_line", "x": 10, "y": 75, "w": 80, "h": 4, "color": "#1F1A17", "strokeWidth": 5 }
    ]
  }
}

Idea que quiero diseñar: [Describí acá tu publicación]`;
}
