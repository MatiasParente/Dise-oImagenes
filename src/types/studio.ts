export type PlatformKey =
  | 'instagram_feed'
  | 'instagram_square'
  | 'story_reels'
  | 'youtube_thumb'
  | 'tiktok_cover';

export interface PlatformPreset {
  key: PlatformKey;
  label: string;
  shortLabel: string;
  ratioLabel: string;
  width: number;
  height: number;
  accent: string;
}

export type BackgroundType = 'blur_image' | 'solid' | 'gradient' | 'split' | 'grid_paper' | 'dots';
export type TextAlign = 'left' | 'center' | 'right';

export interface BackgroundConfig {
  type: BackgroundType;
  color: string;
  color2: string;
  angle: number;
  blur: number;
  overlayColor: string;
  overlayOpacity: number;
  patternOpacity?: number;
}

export interface EffectsConfig {
  brightness: number; // 0.5 to 1.5
  contrast: number; // 0.5 to 1.6
  saturate: number; // 0 to 2
  warmth: number; // -0.4 to 0.4
  grayscale: number; // 0 to 1
  vignette: number; // 0 to 0.7
  grain: number; // 0 to 0.25
  bottomScrim: number; // 0 to 0.85
  // Efectos atmosféricos (neblina, brillos, fuga de luz, clima de color)
  fog?: number; // 0 to 0.85
  fogColor?: string;
  glow?: number; // 0 to 0.85 (bokeh / brillos suaves)
  lightLeak?: number; // 0 to 0.8
  lightLeakColor?: string;
  atmosphere?: number; // 0 to 0.6 (baño de color ambiental)
  atmosphereColor?: string;
  sunRays?: number; // 0 to 0.5 (haces de luz diagonales)
}

export interface ImageFillConfig {
  src: string;
  zoom: number;
  offsetX: number; // -50 to 50 %
  offsetY: number; // -50 to 50 %
  mode: 'element' | 'canvas'; // element = solo dentro del recorte, canvas = alineada al lienzo compartido
  brightness?: number;
  contrast?: number;
  saturate?: number;
  grayscale?: number;
}

export type ShapeKind =
  | 'rect'
  | 'rounded'
  | 'circle'
  | 'triangle'
  | 'diamond'
  | 'star'
  | 'arch'
  | 'hexagon'
  | 'blob'
  | 'pentagon'
  | 'parallelogram'
  | 'pill'
  | 'cross'
  | 'heart'
  | 'ring';

export type StickerKind =
  | 'starburst'
  | 'tape'
  | 'arrow_curved'
  | 'sparkles'
  | 'burst_lines'
  | 'check_seal'
  | 'frame_corner'
  | 'speech_bubble'
  | 'scribble_underline'
  | 'badge_ribbon'
  | 'crown'
  | 'wave_band'
  | 'price_tag'
  | 'swirl'
  | 'dots_cluster'
  | 'sunburst_lines'
  | 'ticket'
  | 'cursor_click';

export type LineStyle =
  | 'solid'
  | 'dashed'
  | 'dotted'
  | 'arrow_right'
  | 'double_arrow'
  | 'wavy'
  | 'zigzag'
  | 'double_line';

export type ElementType = 'image' | 'shape' | 'text' | 'sticker' | 'line';

export type AnimationPreset =
  | 'none'
  | 'fade'
  | 'pop'
  | 'slide_up'
  | 'slide_down'
  | 'slide_left'
  | 'slide_right'
  | 'float'
  | 'pulse'
  | 'wiggle'
  | 'spin_slow';

export interface ElementAnimation {
  preset: AnimationPreset;
  duration: number; // segundos (0.3..3)
  delay: number; // segundos (0..3)
}

export interface BaseCanvasElement {
  id: string;
  type: ElementType;
  name: string;
  // Porcentajes del lienzo (0..100). x, y = esquina superior izquierda antes de rotar.
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number; // grados
  opacity: number; // 0..1
  visible: boolean;
  locked: boolean;
  shadow: boolean;
  // Animación opcional para vista previa en vivo y exportación a video
  animation?: ElementAnimation;
  // Grupo de máscara compartida para múltiples elementos con el mismo fondo de imagen
  maskGroupId?: string | null;
}

export interface ImageCanvasElement extends BaseCanvasElement {
  type: 'image';
  src: string;
  originalSrc?: string;
  fit: 'cover' | 'contain';
  zoom: number;
  offsetX: number; // -50..50 %
  offsetY: number; // -50..50 %
  borderRadius: number; // px relativo a 1080
  borderWidth: number;
  borderColor: string;
  flipH: boolean;
  flipV: boolean;
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
  warmth: number;
  blur: number;
  clipShape?: ShapeKind | null;
}

export interface ShapeCanvasElement extends BaseCanvasElement {
  type: 'shape';
  shape: ShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
  borderRadius: number; // para rect / rounded
  imageFill?: ImageFillConfig | null;
}

export interface TextCanvasElement extends BaseCanvasElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number; // px relativo a 1080 ancho
  fontWeight: '400' | '600' | '700' | '800';
  fontStyle: 'normal' | 'italic';
  underline: boolean;
  uppercase: boolean;
  align: TextAlign;
  letterSpacing: number; // px relativo a 1080
  lineHeight: number; // multiplicador
  color: string;
  bgColor: string; // transparent o color pill
  bgPadding: number;
  bgRadius: number;
  strokeColor: string;
  strokeWidth: number;
  imageFill?: ImageFillConfig | null;
}

export interface StickerCanvasElement extends BaseCanvasElement {
  type: 'sticker';
  sticker: StickerKind;
  color: string;
  secondaryColor: string;
  label?: string;
  imageFill?: ImageFillConfig | null;
}

export interface LineCanvasElement extends BaseCanvasElement {
  type: 'line';
  lineStyle: LineStyle;
  color: string;
  strokeWidth: number;
}

export type CanvasElement =
  | ImageCanvasElement
  | ShapeCanvasElement
  | TextCanvasElement
  | StickerCanvasElement
  | LineCanvasElement;

export interface MaskGroupConfig {
  id: string;
  src: string;
  zoom: number;
  offsetX: number;
  offsetY: number;
  scope: 'selection' | 'canvas';
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
}

export type LogoPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface LogoConfig {
  visible: boolean;
  position: LogoPosition;
  scale: number; // 0.08 to 0.32 of canvas width
  opacity: number; // 0.2 to 1
  badgeBg: boolean;
}

// Legacy text layer support kept for old saved designs
export interface TextLayer {
  id: string;
  role: 'title' | 'subtitle' | 'badge';
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  bgColor: string;
  align: TextAlign;
  uppercase: boolean;
  maxWidth: number;
  visible: boolean;
}

export interface DesignRecipe {
  platform: PlatformKey;
  background: BackgroundConfig;
  effects: EffectsConfig;
  elements: CanvasElement[];
  maskGroups: Record<string, MaskGroupConfig>;
  logo: LogoConfig;
  templateId?: string;
  // Compatibilidad con recetas viejas
  image?: {
    zoom: number;
    fit: 'contain' | 'cover' | 'frame';
    offsetX: number;
    offsetY: number;
    borderRadius: number;
    shadow: boolean;
    borderWidth: number;
    borderColor: string;
    tilt: number;
    padding: number;
  };
  layers?: TextLayer[];
}

export type RecipePatch = {
  platform?: PlatformKey;
  background?: Partial<BackgroundConfig>;
  effects?: Partial<EffectsConfig>;
  elements?: CanvasElement[];
  addElements?: CanvasElement[];
  maskGroups?: Record<string, MaskGroupConfig>;
  logo?: Partial<LogoConfig>;
  image?: Partial<NonNullable<DesignRecipe['image']>>;
  layers?: TextLayer[];
};

export interface ClientProfile {
  id: string;
  name: string;
  handle: string;
  industry: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;
  toneOfVoice: string;
  defaultHashtags: string[];
  logoUrl?: string | null;
  createdAt: string;
}

export interface LearnedRule {
  id: string;
  clientId: string | null; // null = global para todas las cuentas
  title: string;
  instruction: string;
  summary: string;
  platform?: PlatformKey | null;
  recipePatch: RecipePatch;
  timesUsed: number;
  isPinned: boolean;
  createdAt: string;
}

export interface SavedDesign {
  id: string;
  clientId: string | null;
  clientName: string;
  title: string;
  platform: PlatformKey;
  imageUrl: string;
  caption: string;
  hashtags: string[];
  recipe: DesignRecipe;
  isPublished: boolean;
  createdAt: string;
}

export interface TemplateVariant {
  id: string;
  name: string;
  tag: string;
  description: string;
  recipe: DesignRecipe;
  selectedForExport: boolean;
}

export interface AiSuggestion {
  id: string;
  instruction: string;
  summary: string;
  patch: RecipePatch;
  caption: string;
  hashtags: string[];
  ruleCandidate: {
    title: string;
    summary: string;
  };
  source: 'supabase' | 'gemini' | 'openai' | 'local';
  createdAt: string;
}

export interface AiSettings {
  provider: 'local' | 'supabase' | 'gemini' | 'openai';
  apiKey: string;
  model: string;
}

export interface AuthSession {
  email: string;
  name: string;
  mode: 'supabase' | 'local';
}

export interface CarouselSlide {
  id: string;
  name: string;
  recipe: DesignRecipe;
}

export type CalendarStatus = 'idea' | 'editado' | 'listo' | 'publicado';

export interface CalendarEntry {
  id: string;
  date: string; // YYYY-MM-DD
  clientId: string | null;
  clientName: string;
  platform: PlatformKey;
  title: string;
  caption: string;
  hashtags: string[];
  status: CalendarStatus;
  designId?: string | null;
  previewUrl?: string | null;
  createdAt: string;
}

export interface TelegramSettings {
  botToken: string;
  chatId: string;
  autoSendOnSave: boolean;
  autoSendOnDownload: boolean;
  useEdgeFunction: boolean;
}

export interface ExportedRecipeFile {
  version: 2;
  exportedAt: string;
  name: string;
  platform: PlatformKey;
  caption?: string;
  hashtags?: string[];
  recipe: DesignRecipe;
}
