import {
  ClientProfile,
  DesignRecipe,
  LearnedRule,
  PlatformKey,
  PlatformPreset,
  RecipePatch,
  SavedDesign,
} from '../types/studio';

export const PLATFORMS: Record<PlatformKey, PlatformPreset> = {
  instagram_feed: {
    key: 'instagram_feed',
    label: 'Instagram Feed',
    shortLabel: 'IG Feed',
    ratioLabel: '4:5',
    width: 1080,
    height: 1350,
    accent: '#FF5A36',
  },
  instagram_square: {
    key: 'instagram_square',
    label: 'Post Cuadrado',
    shortLabel: '1:1',
    ratioLabel: '1:1',
    width: 1080,
    height: 1080,
    accent: '#FFB800',
  },
  story_reels: {
    key: 'story_reels',
    label: 'Story / Reels',
    shortLabel: 'Story',
    ratioLabel: '9:16',
    width: 1080,
    height: 1920,
    accent: '#E84D8A',
  },
  youtube_thumb: {
    key: 'youtube_thumb',
    label: 'Miniatura YouTube',
    shortLabel: 'YouTube',
    ratioLabel: '16:9',
    width: 1280,
    height: 720,
    accent: '#2558FF',
  },
  tiktok_cover: {
    key: 'tiktok_cover',
    label: 'Portada TikTok',
    shortLabel: 'TikTok',
    ratioLabel: '9:16',
    width: 1080,
    height: 1920,
    accent: '#14A86B',
  },
};

export const PLATFORM_LIST: PlatformPreset[] = Object.values(PLATFORMS);

export const FONT_OPTIONS = [
  'Bricolage Grotesque',
  'Plus Jakarta Sans',
  'Fraunces',
  'JetBrains Mono',
];

export const INITIAL_CLIENTS: ClientProfile[] = [
  {
    id: 'client-bruma',
    name: 'Café Bruma',
    handle: '@cafebruma.ba',
    industry: 'Cafetería de especialidad',
    primaryColor: '#FF5A36',
    secondaryColor: '#FFB800',
    accentColor: '#1F1A17',
    fontFamily: 'Bricolage Grotesque',
    toneOfVoice: 'Cálido, cercano y sensorial. Frases cortas con onda porteña.',
    defaultHashtags: ['cafedeespecialidad', 'buenosaires', 'cafebruma', 'specialtycoffee', 'barista'],
    logoUrl: null,
    createdAt: '2026-11-10T12:00:00.000Z',
  },
  {
    id: 'client-marea',
    name: 'Marea Estudio',
    handle: '@marea.ceramica',
    industry: 'Diseño y cerámica artesanal',
    primaryColor: '#2558FF',
    secondaryColor: '#A8D8FF',
    accentColor: '#14213D',
    fontFamily: 'Fraunces',
    toneOfVoice: 'Editorial, calmo y estético. Prioriza procesos hechos a mano.',
    defaultHashtags: ['ceramicaartesanal', 'disenoargentino', 'hechoamano', 'mareaestudio', 'decoracion'],
    logoUrl: null,
    createdAt: '2026-11-18T12:00:00.000Z',
  },
  {
    id: 'client-pulso',
    name: 'Pulso Urbano',
    handle: '@pulsourbano.ok',
    industry: 'Indumentaria & streetwear',
    primaryColor: '#14A86B',
    secondaryColor: '#FFB800',
    accentColor: '#18181B',
    fontFamily: 'Bricolage Grotesque',
    toneOfVoice: 'Directo, enérgico y moderno. Llamados a la acción claros.',
    defaultHashtags: ['streetwearargentina', 'pulsourbano', 'modaurbana', 'nuevacoleccion', 'outfits'],
    logoUrl: null,
    createdAt: '2026-12-01T12:00:00.000Z',
  },
];

export const INITIAL_RULES: LearnedRule[] = [
  {
    id: 'rule-bruma-warm',
    clientId: 'client-bruma',
    title: 'Editorial cálido con marco',
    instruction: 'Fondo degradado cálido, foto enmarcada con esquinas redondeadas, sombra suave y un toque de calidez.',
    summary: 'Marco suave + degradado cálido + calidez +0.16',
    platform: 'instagram_feed',
    recipePatch: {
      background: { type: 'gradient', color: '#FF5A36', color2: '#FFB800', angle: 140, overlayOpacity: 0.08 },
      image: { fit: 'frame', zoom: 1.04, borderRadius: 36, shadow: true, padding: 10, tilt: 0 },
      effects: { warmth: 0.16, contrast: 1.08, saturate: 1.12, grain: 0.04 },
    },
    timesUsed: 14,
    isPinned: true,
    createdAt: '2026-11-12T15:00:00.000Z',
  },
  {
    id: 'rule-marea-clean',
    clientId: 'client-marea',
    title: 'Grilla editorial limpia',
    instruction: 'Fondo tipo papel cuadriculado, foto centrada con borde blanco fino y sin exagerar filtros.',
    summary: 'Papel grilla + borde fino + contraste natural',
    platform: 'instagram_square',
    recipePatch: {
      background: { type: 'grid_paper', color: '#F6F2EA', color2: '#DCE5FF', overlayOpacity: 0 },
      image: { fit: 'frame', zoom: 1.0, borderRadius: 20, shadow: true, borderWidth: 10, borderColor: '#FFFFFF', padding: 11, tilt: -1.5 },
      effects: { brightness: 1.04, contrast: 1.05, saturate: 0.96, grain: 0.03 },
    },
    timesUsed: 9,
    isPinned: true,
    createdAt: '2026-11-22T15:00:00.000Z',
  },
  {
    id: 'rule-global-blur',
    clientId: null,
    title: 'Rescate con fondo blur',
    instruction: 'Ideal cuando la foto no coincide con la proporción de Story o Feed: fondo borroso de la misma foto.',
    summary: 'Fondo blur 26 + foto completa + sombra',
    platform: 'story_reels',
    recipePatch: {
      background: { type: 'blur_image', blur: 26, overlayColor: '#1F1A17', overlayOpacity: 0.34 },
      image: { fit: 'contain', zoom: 1.02, borderRadius: 28, shadow: true, padding: 8, tilt: 0 },
      effects: { contrast: 1.08, saturate: 1.08, vignette: 0.14 },
    },
    timesUsed: 21,
    isPinned: true,
    createdAt: '2026-11-05T15:00:00.000Z',
  },
];

export function createBaseRecipe(client?: ClientProfile, platform: PlatformKey = 'instagram_feed'): DesignRecipe {
  const primary = client?.primaryColor ?? '#FF5A36';
  const secondary = client?.secondaryColor ?? '#FFB800';
  const font = client?.fontFamily ?? 'Bricolage Grotesque';

  return {
    platform,
    background: {
      type: 'gradient',
      color: primary,
      color2: secondary,
      angle: 135,
      blur: 24,
      overlayColor: '#1F1A17',
      overlayOpacity: 0.15,
    },
    effects: {
      brightness: 1.02,
      contrast: 1.06,
      saturate: 1.08,
      warmth: 0.04,
      grayscale: 0,
      vignette: 0.1,
      grain: 0.03,
      bottomScrim: 0.25,
    },
    elements: [],
    maskGroups: {},
    image: {
      zoom: 1.05,
      fit: 'frame',
      offsetX: 0,
      offsetY: 0,
      borderRadius: 32,
      shadow: true,
      borderWidth: 0,
      borderColor: '#FFFFFF',
      tilt: 0,
      padding: 9,
    },
    layers: [
      {
        id: 'layer-title',
        role: 'title',
        text: client ? `Nuevo en ${client.name}` : 'Título de la publicación',
        x: 9,
        y: 80,
        fontSize: 64,
        fontFamily: font,
        color: '#FFFBF5',
        bgColor: 'transparent',
        align: 'left',
        uppercase: false,
        maxWidth: 82,
        visible: true,
      },
    ],
    logo: {
      visible: true,
      position: 'top-right',
      scale: 0.14,
      opacity: 0.96,
      badgeBg: true,
    },
  };
}

export function applyRecipePatch(base: DesignRecipe, patch: RecipePatch): DesignRecipe {
  const baseElements = Array.isArray(base.elements) ? base.elements : [];
  let nextElements = patch.elements
    ? patch.elements.map((el) => ({ ...el }))
    : baseElements.map((el) => ({ ...el }));

  if (patch.addElements && patch.addElements.length > 0) {
    nextElements = [...nextElements, ...patch.addElements.map((el) => ({ ...el }))];
  }

  return {
    ...base,
    platform: patch.platform ?? base.platform,
    background: { ...base.background, ...(patch.background ?? {}) },
    effects: { ...base.effects, ...(patch.effects ?? {}) },
    elements: nextElements,
    maskGroups: patch.maskGroups
      ? { ...(base.maskGroups ?? {}), ...patch.maskGroups }
      : { ...(base.maskGroups ?? {}) },
    logo: { ...base.logo, ...(patch.logo ?? {}) },
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Crea posters SVG nítidos y coloridos para el portafolio inicial
 * (sin depender de fotos externas que puedan fallar al cargar).
 */
function makeEditorialPosterSvg(opts: {
  bg1: string;
  bg2: string;
  accent: string;
  ink: string;
  kicker: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  shape: 'circles' | 'arch' | 'blocks' | 'stripes' | 'waves' | 'diagonal';
}): string {
  const w = 800;
  const h = 1000;

  let artwork = '';
  if (opts.shape === 'circles') {
    artwork = `
      <circle cx="${w * 0.68}" cy="${h * 0.42}" r="${w * 0.3}" fill="${opts.accent}" opacity="0.95"/>
      <circle cx="${w * 0.34}" cy="${h * 0.46}" r="${w * 0.22}" fill="${opts.bg2}" opacity="0.92"/>
      <circle cx="${w * 0.56}" cy="${h * 0.5}" r="${w * 0.13}" fill="${opts.ink}"/>
      <rect x="${w * 0.12}" y="${h * 0.18}" width="${w * 0.76}" height="${h * 0.46}" rx="28" fill="none" stroke="${opts.ink}" stroke-width="4" stroke-dasharray="10 10" opacity="0.24"/>
    `;
  } else if (opts.shape === 'arch') {
    artwork = `
      <path d="M ${w * 0.18} ${h * 0.64} V ${h * 0.36} A ${w * 0.32} ${w * 0.32} 0 0 1 ${w * 0.82} ${h * 0.36} V ${h * 0.64} Z" fill="${opts.bg2}"/>
      <circle cx="${w * 0.5}" cy="${h * 0.38}" r="${w * 0.15}" fill="${opts.accent}"/>
      <rect x="${w * 0.32}" y="${h * 0.52}" width="${w * 0.36}" height="${h * 0.12}" rx="60" fill="${opts.ink}"/>
    `;
  } else if (opts.shape === 'blocks') {
    artwork = `
      <rect x="${w * 0.12}" y="${h * 0.2}" width="${w * 0.44}" height="${h * 0.34}" rx="24" fill="${opts.accent}"/>
      <rect x="${w * 0.42}" y="${h * 0.32}" width="${w * 0.46}" height="${h * 0.3}" rx="24" fill="${opts.bg2}"/>
      <circle cx="${w * 0.28}" cy="${h * 0.52}" r="${w * 0.12}" fill="${opts.ink}"/>
      <rect x="${w * 0.54}" y="${h * 0.2}" width="${w * 0.3}" height="${h * 0.08}" rx="99" fill="${opts.ink}"/>
    `;
  } else if (opts.shape === 'stripes') {
    artwork = `
      <g transform="rotate(-12 ${w / 2} ${h * 0.43})">
        <rect x="${-w * 0.1}" y="${h * 0.26}" width="${w * 1.2}" height="${h * 0.075}" fill="${opts.accent}"/>
        <rect x="${-w * 0.1}" y="${h * 0.38}" width="${w * 1.2}" height="${h * 0.075}" fill="${opts.bg2}"/>
        <rect x="${-w * 0.1}" y="${h * 0.5}" width="${w * 1.2}" height="${h * 0.075}" fill="${opts.ink}" opacity="0.9"/>
      </g>
      <circle cx="${w * 0.5}" cy="${h * 0.42}" r="${w * 0.18}" fill="#FFFBF5" stroke="${opts.ink}" stroke-width="8"/>
      <circle cx="${w * 0.5}" cy="${h * 0.42}" r="${w * 0.075}" fill="${opts.accent}"/>
    `;
  } else if (opts.shape === 'waves') {
    artwork = `
      <path d="M 0 ${h * 0.46} Q ${w * 0.25} ${h * 0.29} ${w * 0.5} ${h * 0.46} T ${w} ${h * 0.46} L ${w} ${h * 0.66} L 0 ${h * 0.66} Z" fill="${opts.bg2}"/>
      <path d="M 0 ${h * 0.55} Q ${w * 0.25} ${h * 0.39} ${w * 0.5} ${h * 0.55} T ${w} ${h * 0.55} L ${w} ${h * 0.66} L 0 ${h * 0.66} Z" fill="${opts.accent}"/>
      <circle cx="${w * 0.72}" cy="${h * 0.28}" r="${w * 0.12}" fill="${opts.ink}"/>
    `;
  } else {
    artwork = `
      <polygon points="${w * 0.14},${h * 0.58} ${w * 0.5},${h * 0.2} ${w * 0.86},${h * 0.58}" fill="${opts.bg2}"/>
      <circle cx="${w * 0.5}" cy="${h * 0.46}" r="${w * 0.16}" fill="${opts.accent}"/>
      <rect x="${w * 0.18}" y="${h * 0.55}" width="${w * 0.64}" height="${h * 0.045}" rx="12" fill="${opts.ink}"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <rect width="${w}" height="${h}" fill="${opts.bg1}"/>
    <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1.6" fill="${opts.ink}" opacity="0.1"/>
    </pattern>
    <rect width="${w}" height="${h}" fill="url(#dots)"/>
    ${artwork}
    <text x="${w * 0.08}" y="${h * 0.765}" font-family="system-ui, -apple-system, sans-serif" font-size="72" font-weight="800" letter-spacing="-2.4" fill="${opts.ink}">${escapeXml(opts.titleLine1)}</text>
    <text x="${w * 0.08}" y="${h * 0.85}" font-family="Georgia, serif" font-style="italic" font-size="66" font-weight="600" fill="${opts.ink}">${escapeXml(opts.titleLine2)}</text>
    <text x="${w * 0.08}" y="${h * 0.915}" font-family="system-ui, -apple-system, sans-serif" font-size="25" font-weight="600" opacity="0.78" fill="${opts.ink}">${escapeXml(opts.subtitle)}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const INITIAL_DESIGNS: SavedDesign[] = [
  {
    id: 'design-bruma-01',
    clientId: 'client-bruma',
    clientName: 'Café Bruma',
    title: 'Temporada de Cold Brew',
    platform: 'instagram_feed',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#FFF2DC',
      bg2: '#FFB800',
      accent: '#FF5A36',
      ink: '#1F1A17',
      kicker: 'IG FEED 4:5',
      titleLine1: 'Cold Brew',
      titleLine2: 'de verano',
      subtitle: 'Tostado suave · Palermo Viejo',
      shape: 'circles',
    }),
    caption: 'Volvió el frío que mejor acompaña la tarde. Nuestro cold brew macerado 18 horas ya está listo en barra, con notas de cacao y naranja.',
    hashtags: ['cafedeespecialidad', 'coldbrew', 'cafebruma', 'palermo', 'buenosaires'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[0], 'instagram_feed'),
    isPublished: true,
    createdAt: '2026-12-10T14:00:00.000Z',
  },
  {
    id: 'design-marea-02',
    clientId: 'client-marea',
    clientName: 'Marea Estudio',
    title: 'Serie Tazas de Gres',
    platform: 'instagram_square',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#EBF2FF',
      bg2: '#2558FF',
      accent: '#FFB800',
      ink: '#14213D',
      kicker: 'POST 1:1',
      titleLine1: 'Hecho a mano',
      titleLine2: 'en torno lento',
      subtitle: 'Nueva tanda de 24 piezas únicas',
      shape: 'arch',
    }),
    caption: 'Cada taza pasa por tres procesos antes de llegar a tu mesa. Piezas numeradas, esmalte mate y mucho tiempo de taller.',
    hashtags: ['ceramicaartesanal', 'mareaestudio', 'hechoamano', 'disenoargentino', 'objetos'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[1], 'instagram_square'),
    isPublished: true,
    createdAt: '2026-12-12T10:30:00.000Z',
  },
  {
    id: 'design-pulso-03',
    clientId: 'client-pulso',
    clientName: 'Pulso Urbano',
    title: 'Drop Nocturno 04',
    platform: 'story_reels',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#E8FBF2',
      bg2: '#14A86B',
      accent: '#FF5A36',
      ink: '#16201B',
      kicker: 'STORY 9:16',
      titleLine1: 'Drop 04',
      titleLine2: 'ya disponible',
      subtitle: 'Stock limitado en tienda online',
      shape: 'stripes',
    }),
    caption: 'Ya podés ver la colección cápsula completa en nuestra web. Cortes oversize, algodón pesado y paleta nueva para esta temporada.',
    hashtags: ['pulsourbano', 'streetwearargentina', 'nuevacoleccion', 'drop04', 'modaurbana'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[2], 'story_reels'),
    isPublished: true,
    createdAt: '2026-12-14T18:15:00.000Z',
  },
  {
    id: 'design-yt-04',
    clientId: 'client-bruma',
    clientName: 'Café Bruma',
    title: 'Cómo calibrar espresso en casa',
    platform: 'youtube_thumb',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#FFE9E1',
      bg2: '#2558FF',
      accent: '#FFB800',
      ink: '#1F1A17',
      kicker: 'YOUTUBE 16:9',
      titleLine1: 'Espresso en casa',
      titleLine2: 'sin complicarte',
      subtitle: 'Guía práctica en 6 minutos',
      shape: 'blocks',
    }),
    caption: 'En este video te mostramos los tres ajustes que cambian por completo tu espresso casero: molienda, dosis y tiempo de extracción.',
    hashtags: ['espresso', 'baristaencasa', 'cafebruma', 'guiadecafe', 'youtube'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[0], 'youtube_thumb'),
    isPublished: true,
    createdAt: '2026-12-16T09:00:00.000Z',
  },
  {
    id: 'design-tiktok-05',
    clientId: 'client-marea',
    clientName: 'Marea Estudio',
    title: 'Proceso de esmaltado',
    platform: 'tiktok_cover',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#FFF0F5',
      bg2: '#E84D8A',
      accent: '#2558FF',
      ink: '#1F1A17',
      kicker: 'TIKTOK 9:16',
      titleLine1: 'Del barro',
      titleLine2: 'al color final',
      subtitle: 'Detrás de escena en el taller',
      shape: 'waves',
    }),
    caption: 'Así preparamos el esmalte que le da brillo y textura a cada pieza antes de entrar al horno a 1220 grados.',
    hashtags: ['procesocreativo', 'ceramica', 'taller', 'mareaestudio', 'tiktokargentina'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[1], 'tiktok_cover'),
    isPublished: true,
    createdAt: '2026-12-18T11:45:00.000Z',
  },
  {
    id: 'design-pulso-06',
    clientId: 'client-pulso',
    clientName: 'Pulso Urbano',
    title: 'Lookbook Editorial',
    platform: 'instagram_feed',
    imageUrl: makeEditorialPosterSvg({
      bg1: '#FEF7D4',
      bg2: '#14A86B',
      accent: '#E84D8A',
      ink: '#18181B',
      kicker: 'CARRUSEL 4:5',
      titleLine1: 'Color en',
      titleLine2: 'la calle',
      subtitle: 'Edición fotográfica & arte',
      shape: 'diagonal',
    }),
    caption: 'Combinamos prendas neutras con acentos fuertes para armar tres looks distintos usando la misma campera base.',
    hashtags: ['lookbook', 'streetwear', 'outfitsdiarios', 'pulsourbano', 'estilourbano'],
    recipe: createBaseRecipe(INITIAL_CLIENTS[2], 'instagram_feed'),
    isPublished: true,
    createdAt: '2026-12-19T16:20:00.000Z',
  },
];
