import {
  CanvasElement,
  DesignRecipe,
  ImageCanvasElement,
  PlatformKey,
  TextCanvasElement,
} from '../types/studio';
import { PLATFORMS } from './defaults';

export interface ElementSlotOverride {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  rotation?: number;
  fontSize?: number;
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  letterSpacing?: number;
}

type TemplatePlatformMap = Partial<Record<Exclude<PlatformKey, 'instagram_feed'>, Record<string, ElementSlotOverride>>>;

/**
 * Diseños nativos pre-definidos para cada plantilla y formato.
 * `instagram_feed` (4:5) usa las coordenadas base declaradas en `templates.ts`.
 * `instagram_square` (1:1), `story_reels` (9:16), `tiktok_cover` (9:16) y
 * `youtube_thumb` (16:9) tienen sus propias coordenadas pensadas para esa proporción.
 */
const NATIVE_PLATFORM_LAYOUTS: Record<string, TemplatePlatformMap> = {
  // 1. Editorial Revista
  'tpl-editorial': {
    instagram_square: {
      'Marcas encuadre': { x: 4, y: 4, w: 92, h: 92 },
      'Bloque acento': { x: 0, y: 0, w: 100, h: 15 },
      'Cabecera revista': { x: 8, y: 4, w: 84, h: 7, fontSize: 48 },
      'Foto principal': { x: 14, y: 18, w: 72, h: 56 },
      'Cinta superior': { x: 37, y: 15.5, w: 26, h: 5.5 },
      'Separador': { x: 14, y: 76.5, w: 72, h: 2 },
      'Titular serif': { x: 10, y: 79, w: 80, h: 10, fontSize: 64 },
      'Bajada mono': { x: 10, y: 90, w: 80, h: 5, fontSize: 22 },
    },
    story_reels: {
      'Marcas encuadre': { x: 5, y: 6, w: 90, h: 86 },
      'Bloque acento': { x: 0, y: 0, w: 100, h: 14 },
      'Cabecera revista': { x: 8, y: 5.5, w: 84, h: 5.5, fontSize: 52 },
      'Foto principal': { x: 10, y: 20, w: 80, h: 50 },
      'Cinta superior': { x: 35, y: 17.5, w: 30, h: 5 },
      'Separador': { x: 10, y: 73.5, w: 80, h: 1.5 },
      'Titular serif': { x: 10, y: 76, w: 80, h: 7.5, fontSize: 74 },
      'Bajada mono': { x: 10, y: 84.5, w: 80, h: 4, fontSize: 24 },
    },
    tiktok_cover: {
      'Marcas encuadre': { x: 5, y: 5, w: 90, h: 80 },
      'Bloque acento': { x: 0, y: 0, w: 100, h: 13 },
      'Cabecera revista': { x: 8, y: 4.5, w: 84, h: 5.5, fontSize: 52 },
      'Foto principal': { x: 11, y: 18, w: 78, h: 46 },
      'Cinta superior': { x: 36, y: 15.8, w: 28, h: 4.6 },
      'Separador': { x: 11, y: 67.5, w: 78, h: 1.5 },
      'Titular serif': { x: 10, y: 70, w: 80, h: 7.5, fontSize: 72 },
      'Bajada mono': { x: 10, y: 78.5, w: 80, h: 4, fontSize: 24 },
    },
    youtube_thumb: {
      'Marcas encuadre': { x: 2.5, y: 4, w: 95, h: 92 },
      'Bloque acento': { x: 0, y: 0, w: 46, h: 100 },
      'Cabecera revista': { x: 4, y: 13, w: 38, h: 10, fontSize: 40, align: 'left' },
      'Foto principal': { x: 50, y: 10, w: 44, h: 80 },
      'Cinta superior': { x: 64, y: 5, w: 16, h: 9, rotation: -3 },
      'Separador': { x: 4, y: 31, w: 38, h: 2 },
      'Titular serif': { x: 4, y: 36, w: 38, h: 32, fontSize: 66, align: 'left', lineHeight: 1.02 },
      'Bajada mono': { x: 4, y: 76, w: 38, h: 8, fontSize: 21, align: 'left' },
    },
  },

  // 2. Máscara Triple
  'tpl-windows-mask': {
    instagram_square: {
      'Arco máscara': { x: 8, y: 10, w: 45, h: 58 },
      'Círculo máscara': { x: 58, y: 12, w: 30, h: 30 },
      'Píldora máscara': { x: 58, y: 46, w: 34, h: 22 },
      'Destellos': { x: 47, y: 5, w: 12, h: 12 },
      'Título impacto': { x: 8, y: 71, w: 84, h: 18, fontSize: 94 },
      'Etiqueta': { x: 8, y: 90, w: 38, h: 6 },
    },
    story_reels: {
      'Arco máscara': { x: 8, y: 14, w: 48, h: 48 },
      'Círculo máscara': { x: 60, y: 16, w: 32, h: 18 },
      'Píldora máscara': { x: 59, y: 38, w: 33, h: 22 },
      'Destellos': { x: 46, y: 8, w: 15, h: 9 },
      'Título impacto': { x: 8, y: 66, w: 84, h: 17, fontSize: 112 },
      'Etiqueta': { x: 8, y: 84, w: 44, h: 5 },
    },
    tiktok_cover: {
      'Arco máscara': { x: 8, y: 12, w: 48, h: 46 },
      'Círculo máscara': { x: 60, y: 14, w: 32, h: 18 },
      'Píldora máscara': { x: 59, y: 36, w: 33, h: 21 },
      'Destellos': { x: 46, y: 6.5, w: 15, h: 8.5 },
      'Título impacto': { x: 8, y: 61, w: 84, h: 16, fontSize: 108 },
      'Etiqueta': { x: 8, y: 78, w: 44, h: 4.8 },
    },
    youtube_thumb: {
      'Arco máscara': { x: 49, y: 8, w: 24, h: 84 },
      'Círculo máscara': { x: 76, y: 10, w: 19, h: 34 },
      'Píldora máscara': { x: 76, y: 50, w: 20, h: 40 },
      'Destellos': { x: 42, y: 6, w: 8, h: 14 },
      'Título impacto': { x: 5, y: 20, w: 41, h: 46, fontSize: 92, align: 'left' },
      'Etiqueta': { x: 5, y: 74, w: 26, h: 9 },
    },
  },

  // 3. Collage Polaroid
  'tpl-polaroid-collage': {
    instagram_square: {
      'Acento círculo': { x: 60, y: 6, w: 32, h: 32 },
      'Foto secundaria': { x: 44, y: 26, w: 47, h: 42 },
      'Foto principal': { x: 8, y: 12, w: 52, h: 52 },
      'Cinta foto 1': { x: 22, y: 8, w: 22, h: 6 },
      'Cinta foto 2': { x: 61, y: 22, w: 20, h: 5.5 },
      'Flecha curva': { x: 14, y: 69, w: 16, h: 12 },
      'Nota manuscrita': { x: 30, y: 72, w: 62, h: 12, fontSize: 70 },
      'Texto base': { x: 10, y: 87, w: 80, h: 8, fontSize: 27 },
    },
    story_reels: {
      'Acento círculo': { x: 56, y: 10, w: 36, h: 20.5 },
      'Foto secundaria': { x: 40, y: 31, w: 52, h: 34 },
      'Foto principal': { x: 8, y: 16, w: 58, h: 38 },
      'Cinta foto 1': { x: 24, y: 13, w: 24, h: 4.5 },
      'Cinta foto 2': { x: 59, y: 28, w: 22, h: 4.2 },
      'Flecha curva': { x: 14, y: 67, w: 18, h: 9 },
      'Nota manuscrita': { x: 10, y: 74, w: 80, h: 9, fontSize: 82, align: 'center' },
      'Texto base': { x: 12, y: 84, w: 76, h: 6, fontSize: 30, align: 'center' },
    },
    tiktok_cover: {
      'Acento círculo': { x: 56, y: 8, w: 36, h: 20.5 },
      'Foto secundaria': { x: 40, y: 28, w: 52, h: 33 },
      'Foto principal': { x: 8, y: 14, w: 58, h: 36 },
      'Cinta foto 1': { x: 24, y: 11, w: 24, h: 4.5 },
      'Cinta foto 2': { x: 59, y: 25, w: 22, h: 4.2 },
      'Flecha curva': { x: 14, y: 63, w: 18, h: 8.5 },
      'Nota manuscrita': { x: 10, y: 69, w: 80, h: 9, fontSize: 80, align: 'center' },
      'Texto base': { x: 12, y: 79, w: 76, h: 6, fontSize: 28, align: 'center' },
    },
    youtube_thumb: {
      'Acento círculo': { x: 64, y: 6, w: 26, h: 46 },
      'Foto secundaria': { x: 66, y: 28, w: 29, h: 60, rotation: 6 },
      'Foto principal': { x: 43, y: 12, w: 32, h: 68, rotation: -5 },
      'Cinta foto 1': { x: 51, y: 7, w: 15, h: 8 },
      'Cinta foto 2': { x: 74, y: 22, w: 14, h: 7.5 },
      'Flecha curva': { x: 28, y: 58, w: 11, h: 16, rotation: -12 },
      'Nota manuscrita': { x: 4, y: 18, w: 36, h: 36, fontSize: 74, align: 'left', lineHeight: 0.96 },
      'Texto base': { x: 4, y: 60, w: 33, h: 20, fontSize: 24, align: 'left' },
    },
  },

  // 4. Poster Dos Tonos
  'tpl-split-poster': {
    instagram_square: {
      'Titular gigante': { x: 7, y: 6, w: 86, h: 22, fontSize: 84 },
      'Rayos énfasis': { x: 76, y: 5, w: 18, h: 16 },
      'Foto principal': { x: 9, y: 31, w: 66, h: 48 },
      'Foto detalle circular': { x: 62, y: 51, w: 31, h: 31 },
      'Sello NUEVO': { x: 70, y: 23, w: 22, h: 22 },
      'Copy corto': { x: 8, y: 86, w: 48, h: 7, fontSize: 28 },
    },
    story_reels: {
      'Titular gigante': { x: 8, y: 10, w: 84, h: 16, fontSize: 104 },
      'Rayos énfasis': { x: 75, y: 9, w: 18, h: 10 },
      'Foto principal': { x: 9, y: 30, w: 72, h: 42 },
      'Foto detalle circular': { x: 58, y: 56, w: 36, h: 20.5 },
      'Sello NUEVO': { x: 68, y: 25, w: 24, h: 13.5 },
      'Copy corto': { x: 8, y: 81, w: 54, h: 5, fontSize: 30 },
    },
    tiktok_cover: {
      'Titular gigante': { x: 8, y: 8, w: 84, h: 15, fontSize: 100 },
      'Rayos énfasis': { x: 75, y: 7, w: 18, h: 9.5 },
      'Foto principal': { x: 9, y: 27, w: 72, h: 40 },
      'Foto detalle circular': { x: 58, y: 52, w: 36, h: 20.5 },
      'Sello NUEVO': { x: 68, y: 22, w: 24, h: 13.5 },
      'Copy corto': { x: 8, y: 75, w: 54, h: 5, fontSize: 28 },
    },
    youtube_thumb: {
      'Titular gigante': { x: 4, y: 14, w: 44, h: 46, fontSize: 82 },
      'Rayos énfasis': { x: 35, y: 6, w: 11, h: 19 },
      'Foto principal': { x: 50, y: 14, w: 40, h: 68, rotation: -3 },
      'Foto detalle circular': { x: 74, y: 46, w: 20, h: 35.5, rotation: 5 },
      'Sello NUEVO': { x: 44, y: 10, w: 13, h: 23, rotation: -8 },
      'Copy corto': { x: 4, y: 73, w: 30, h: 10, fontSize: 24 },
    },
  },

  // 5. Portada Viral
  'tpl-youtube-punch': {
    instagram_square: {
      'Foto fondo completa': { x: 0, y: 0, w: 100, h: 100 },
      'Placa sombra': { x: 0, y: 52, w: 100, h: 48 },
      'Globo dato': { x: 7, y: 7, w: 36, h: 12 },
      'Palabra clave 1': { x: 7, y: 57, w: 68, h: 14, fontSize: 74 },
      'Palabra clave 2': { x: 7, y: 73, w: 86, h: 16, fontSize: 86 },
      'Flecha énfasis': { x: 68, y: 36, w: 22, h: 18 },
    },
    story_reels: {
      'Foto fondo completa': { x: 0, y: 0, w: 100, h: 100 },
      'Placa sombra': { x: 0, y: 54, w: 100, h: 46 },
      'Globo dato': { x: 8, y: 11, w: 38, h: 9 },
      'Palabra clave 1': { x: 8, y: 60, w: 72, h: 10, fontSize: 86 },
      'Palabra clave 2': { x: 8, y: 72, w: 84, h: 12, fontSize: 96 },
      'Flecha énfasis': { x: 68, y: 45, w: 22, h: 12 },
    },
    tiktok_cover: {
      'Foto fondo completa': { x: 0, y: 0, w: 100, h: 100 },
      'Placa sombra': { x: 0, y: 48, w: 100, h: 52 },
      'Globo dato': { x: 8, y: 9, w: 38, h: 8.5 },
      'Palabra clave 1': { x: 8, y: 54, w: 72, h: 10, fontSize: 84 },
      'Palabra clave 2': { x: 8, y: 66, w: 84, h: 11, fontSize: 94 },
      'Flecha énfasis': { x: 68, y: 39, w: 22, h: 11.5 },
    },
    youtube_thumb: {
      'Foto fondo completa': { x: 0, y: 0, w: 100, h: 100 },
      'Placa sombra': { x: 0, y: 0, w: 58, h: 100 },
      'Globo dato': { x: 5, y: 10, w: 22, h: 15 },
      'Palabra clave 1': { x: 5, y: 34, w: 46, h: 20, fontSize: 78 },
      'Palabra clave 2': { x: 5, y: 58, w: 52, h: 26, fontSize: 84 },
      'Flecha énfasis': { x: 50, y: 20, w: 15, h: 24, rotation: 35 },
    },
  },

  // 6. Tríptico Catálogo
  'tpl-triptych-grid': {
    instagram_square: {
      'Franja lateral': { x: 0, y: 0, w: 4, h: 100 },
      'Título catálogo': { x: 10, y: 6, w: 72, h: 10, fontSize: 52 },
      'Línea superior': { x: 10, y: 16.5, w: 82, h: 2.5 },
      'Foto principal grande': { x: 10, y: 22, w: 48, h: 60 },
      'Foto derecha arriba': { x: 61, y: 22, w: 31, h: 28.5 },
      'Foto derecha abajo': { x: 61, y: 53.5, w: 31, h: 28.5 },
      'Sello check': { x: 83, y: 5.5, w: 9.5, h: 9.5 },
      'Pie de catálogo': { x: 10, y: 87, w: 82, h: 6, fontSize: 25 },
    },
    story_reels: {
      'Franja lateral': { x: 0, y: 0, w: 4, h: 100 },
      'Título catálogo': { x: 10, y: 9, w: 72, h: 8, fontSize: 58 },
      'Línea superior': { x: 10, y: 18, w: 82, h: 2 },
      'Foto principal grande': { x: 10, y: 22, w: 82, h: 33 },
      'Foto derecha arriba': { x: 10, y: 57, w: 39.5, h: 24 },
      'Foto derecha abajo': { x: 52.5, y: 57, w: 39.5, h: 24 },
      'Sello check': { x: 82, y: 9, w: 11, h: 6.2 },
      'Pie de catálogo': { x: 10, y: 84.5, w: 82, h: 4.5, fontSize: 26 },
    },
    tiktok_cover: {
      'Franja lateral': { x: 0, y: 0, w: 4, h: 100 },
      'Título catálogo': { x: 10, y: 7, w: 72, h: 7.5, fontSize: 56 },
      'Línea superior': { x: 10, y: 15.5, w: 82, h: 2 },
      'Foto principal grande': { x: 10, y: 19.5, w: 82, h: 31 },
      'Foto derecha arriba': { x: 10, y: 52.5, w: 39.5, h: 22 },
      'Foto derecha abajo': { x: 52.5, y: 52.5, w: 39.5, h: 22 },
      'Sello check': { x: 82, y: 7, w: 11, h: 6.2 },
      'Pie de catálogo': { x: 10, y: 77.5, w: 82, h: 4.5, fontSize: 25 },
    },
    youtube_thumb: {
      'Franja lateral': { x: 0, y: 0, w: 3, h: 100 },
      'Título catálogo': { x: 6, y: 7, w: 68, h: 13, fontSize: 48 },
      'Línea superior': { x: 6, y: 21, w: 88, h: 2.5 },
      'Foto principal grande': { x: 6, y: 26, w: 34, h: 58 },
      'Foto derecha arriba': { x: 42.5, y: 26, w: 25, h: 58 },
      'Foto derecha abajo': { x: 70, y: 26, w: 24, h: 58 },
      'Sello check': { x: 87, y: 5.5, w: 7, h: 12.5 },
      'Pie de catálogo': { x: 6, y: 88, w: 88, h: 6, fontSize: 22 },
    },
  },

  // 7. Cita & Tip
  'tpl-quote-card': {
    instagram_square: {
      'Tarjeta crema': { x: 7, y: 8, w: 86, h: 84 },
      'Comilla decorativa': { x: 13, y: 11, w: 16, h: 14, fontSize: 150 },
      'Frase principal': { x: 14, y: 26, w: 72, h: 36, fontSize: 48 },
      'Subrayado orgánico': { x: 14, y: 63, w: 46, h: 5 },
      'Avatar / Producto': { x: 14, y: 72, w: 14, h: 14 },
      'Firma': { x: 32, y: 73.5, w: 50, h: 6, fontSize: 34 },
      'Handle firma': { x: 32, y: 80.5, w: 50, h: 5, fontSize: 22 },
    },
    story_reels: {
      'Tarjeta crema': { x: 7, y: 14, w: 86, h: 70 },
      'Comilla decorativa': { x: 13, y: 17, w: 18, h: 11, fontSize: 180 },
      'Frase principal': { x: 14, y: 29, w: 72, h: 30, fontSize: 58 },
      'Subrayado orgánico': { x: 14, y: 61, w: 48, h: 4 },
      'Avatar / Producto': { x: 14, y: 69, w: 18, h: 10 },
      'Firma': { x: 36, y: 70, w: 48, h: 5, fontSize: 38 },
      'Handle firma': { x: 36, y: 75.5, w: 48, h: 4, fontSize: 25 },
    },
    tiktok_cover: {
      'Tarjeta crema': { x: 7, y: 12, w: 86, h: 66 },
      'Comilla decorativa': { x: 13, y: 14.5, w: 18, h: 10, fontSize: 172 },
      'Frase principal': { x: 14, y: 25.5, w: 72, h: 29, fontSize: 56 },
      'Subrayado orgánico': { x: 14, y: 56, w: 48, h: 3.8 },
      'Avatar / Producto': { x: 14, y: 63.5, w: 17, h: 9.5 },
      'Firma': { x: 35, y: 64.5, w: 49, h: 5, fontSize: 36 },
      'Handle firma': { x: 35, y: 70, w: 49, h: 4, fontSize: 24 },
    },
    youtube_thumb: {
      'Tarjeta crema': { x: 5, y: 9, w: 90, h: 82 },
      'Comilla decorativa': { x: 8, y: 10, w: 12, h: 24, fontSize: 150 },
      'Frase principal': { x: 12, y: 26, w: 58, h: 42, fontSize: 44, lineHeight: 1.16 },
      'Subrayado orgánico': { x: 12, y: 70, w: 34, h: 6 },
      'Avatar / Producto': { x: 74, y: 22, w: 16, h: 28.5 },
      'Firma': { x: 70, y: 55, w: 23, h: 10, fontSize: 28, align: 'center' },
      'Handle firma': { x: 70, y: 66, w: 23, h: 8, fontSize: 20, align: 'center' },
    },
  },

  // 8. Blur Cinemático
  'tpl-blur-modern': {
    instagram_square: {
      'Foto protagonista': { x: 12, y: 13, w: 76, h: 58 },
      'Badge superior': { x: 12, y: 5, w: 36, h: 6 },
      'Título moderno': { x: 12, y: 75, w: 76, h: 12, fontSize: 58 },
      'Subtítulo limpio': { x: 12, y: 88, w: 76, h: 6, fontSize: 26 },
    },
    story_reels: {
      'Foto protagonista': { x: 9, y: 16, w: 82, h: 52 },
      'Badge superior': { x: 9, y: 9, w: 40, h: 4.5 },
      'Título moderno': { x: 9, y: 72, w: 82, h: 10, fontSize: 70 },
      'Subtítulo limpio': { x: 9, y: 82.5, w: 82, h: 5, fontSize: 30 },
    },
    tiktok_cover: {
      'Foto protagonista': { x: 9, y: 14, w: 82, h: 49 },
      'Badge superior': { x: 9, y: 7.5, w: 40, h: 4.2 },
      'Título moderno': { x: 9, y: 66.5, w: 82, h: 9.5, fontSize: 66 },
      'Subtítulo limpio': { x: 9, y: 77, w: 82, h: 4.8, fontSize: 29 },
    },
    youtube_thumb: {
      'Foto protagonista': { x: 48, y: 10, w: 46, h: 80 },
      'Badge superior': { x: 5, y: 16, w: 26, h: 9 },
      'Título moderno': { x: 5, y: 31, w: 39, h: 32, fontSize: 62, align: 'left' },
      'Subtítulo limpio': { x: 5, y: 68, w: 39, h: 14, fontSize: 26, align: 'left' },
    },
  },

  // 10. Neo-Brutalismo
  'tpl-neo-brutalist': {
    instagram_square: {
      'Sombra bloque': { x: 12, y: 14, w: 78, h: 56 },
      'Foto principal': { x: 9, y: 11, w: 78, h: 56 },
      'Sombra etiqueta': { x: 10, y: 74, w: 81, h: 16 },
      'Caja texto': { x: 8, y: 72, w: 81, h: 16 },
      'Titular duro': { x: 11, y: 76, w: 75, h: 9, fontSize: 52 },
      'Sello pop': { x: 72, y: 4, w: 21, h: 21 },
      'Cursor clic': { x: 74, y: 56, w: 13, h: 13 },
    },
    story_reels: {
      'Sombra bloque': { x: 11, y: 17, w: 80, h: 48 },
      'Foto principal': { x: 8, y: 14, w: 80, h: 48 },
      'Sombra etiqueta': { x: 10, y: 68, w: 82, h: 14 },
      'Caja texto': { x: 8, y: 66, w: 82, h: 14 },
      'Titular duro': { x: 11, y: 70, w: 76, h: 7, fontSize: 62 },
      'Sello pop': { x: 71, y: 8, w: 22, h: 12.5 },
      'Cursor clic': { x: 74, y: 54, w: 14, h: 8 },
    },
    tiktok_cover: {
      'Sombra bloque': { x: 11, y: 15, w: 80, h: 45 },
      'Foto principal': { x: 8, y: 12, w: 80, h: 45 },
      'Sombra etiqueta': { x: 10, y: 63, w: 82, h: 13 },
      'Caja texto': { x: 8, y: 61, w: 82, h: 13 },
      'Titular duro': { x: 11, y: 64.5, w: 76, h: 7, fontSize: 58 },
      'Sello pop': { x: 71, y: 6.5, w: 22, h: 12.5 },
      'Cursor clic': { x: 74, y: 49, w: 14, h: 8 },
    },
    youtube_thumb: {
      'Sombra bloque': { x: 50, y: 13, w: 45, h: 76 },
      'Foto principal': { x: 48, y: 10, w: 45, h: 76 },
      'Sombra etiqueta': { x: 6, y: 31, w: 38, h: 44 },
      'Caja texto': { x: 4, y: 28, w: 38, h: 44 },
      'Titular duro': { x: 6, y: 38, w: 34, h: 24, fontSize: 48 },
      'Sello pop': { x: 83, y: 4, w: 13, h: 23 },
      'Cursor clic': { x: 84, y: 74, w: 8, h: 14 },
    },
  },

  // 11. Y2K Futura
  'tpl-y2k-chrome': {
    instagram_square: {
      'Anillo orbital': { x: 4, y: 16, w: 92, h: 58 },
      'Foto cápsula': { x: 18, y: 16, w: 64, h: 54 },
      'Destellos Y2K': { x: 73, y: 10, w: 18, h: 18 },
      'Espiral': { x: 6, y: 65, w: 16, h: 13 },
      'Título Y2K': { x: 8, y: 75, w: 84, h: 12, fontSize: 64 },
      'Bajada': { x: 10, y: 88, w: 80, h: 5, fontSize: 22 },
    },
    story_reels: {
      'Anillo orbital': { x: 2, y: 22, w: 96, h: 44 },
      'Foto cápsula': { x: 14, y: 19, w: 72, h: 46 },
      'Destellos Y2K': { x: 72, y: 12, w: 20, h: 11.5 },
      'Espiral': { x: 7, y: 60, w: 18, h: 10 },
      'Título Y2K': { x: 8, y: 71, w: 84, h: 10, fontSize: 74 },
      'Bajada': { x: 10, y: 82, w: 80, h: 4.5, fontSize: 25 },
    },
    tiktok_cover: {
      'Anillo orbital': { x: 2, y: 19, w: 96, h: 42 },
      'Foto cápsula': { x: 14, y: 16, w: 72, h: 44 },
      'Destellos Y2K': { x: 72, y: 10, w: 20, h: 11 },
      'Espiral': { x: 7, y: 55, w: 18, h: 9.5 },
      'Título Y2K': { x: 8, y: 66, w: 84, h: 10, fontSize: 72 },
      'Bajada': { x: 10, y: 77, w: 80, h: 4.5, fontSize: 24 },
    },
    youtube_thumb: {
      'Anillo orbital': { x: 46, y: 8, w: 50, h: 84, rotation: -10 },
      'Foto cápsula': { x: 52, y: 12, w: 38, h: 76 },
      'Destellos Y2K': { x: 84, y: 8, w: 11, h: 19.5 },
      'Espiral': { x: 42, y: 68, w: 10, h: 16 },
      'Título Y2K': { x: 4, y: 30, w: 42, h: 28, fontSize: 58, align: 'left' },
      'Bajada': { x: 4, y: 63, w: 40, h: 10, fontSize: 21, align: 'left' },
    },
  },

  // 12. Ticket Evento
  'tpl-event-ticket': {
    instagram_square: {
      'Ticket base': { x: 6, y: 12, w: 88, h: 76 },
      'Foto evento': { x: 33, y: 19, w: 53, h: 42 },
      'Número vertical': { x: 10, y: 34, w: 19, h: 30, fontSize: 34 },
      'Título pase': { x: 33, y: 63, w: 53, h: 16, fontSize: 66 },
      'Separador ticket': { x: 33, y: 78.5, w: 53, h: 2.5 },
      'Detalle fecha': { x: 33, y: 81.5, w: 53, h: 5, fontSize: 20 },
    },
    story_reels: {
      'Ticket base': { x: 6, y: 16, w: 88, h: 66 },
      'Foto evento': { x: 33, y: 21, w: 53, h: 38 },
      'Número vertical': { x: 9, y: 36, w: 20, h: 24, fontSize: 38 },
      'Título pase': { x: 33, y: 61, w: 53, h: 13, fontSize: 80 },
      'Separador ticket': { x: 33, y: 74, w: 53, h: 2 },
      'Detalle fecha': { x: 33, y: 76.5, w: 53, h: 4, fontSize: 22 },
    },
    tiktok_cover: {
      'Ticket base': { x: 6, y: 12, w: 88, h: 64 },
      'Foto evento': { x: 33, y: 17, w: 53, h: 36 },
      'Número vertical': { x: 9, y: 31, w: 20, h: 24, fontSize: 38 },
      'Título pase': { x: 33, y: 55, w: 53, h: 13, fontSize: 78 },
      'Separador ticket': { x: 33, y: 68, w: 53, h: 2 },
      'Detalle fecha': { x: 33, y: 70.5, w: 53, h: 4, fontSize: 22 },
    },
    youtube_thumb: {
      'Ticket base': { x: 4, y: 10, w: 92, h: 80 },
      'Foto evento': { x: 56, y: 18, w: 34, h: 64 },
      'Número vertical': { x: 7, y: 28, w: 12, h: 44, fontSize: 32 },
      'Título pase': { x: 22, y: 26, w: 31, h: 34, fontSize: 66 },
      'Separador ticket': { x: 22, y: 64, w: 31, h: 3 },
      'Detalle fecha': { x: 22, y: 70, w: 31, h: 9, fontSize: 19 },
    },
  },

  // 13. Poster de Cine
  'tpl-cinema-poster': {
    instagram_square: {
      'Fotograma': { x: 0, y: 0, w: 100, h: 100 },
      'Tagline': { x: 8, y: 7, w: 84, h: 5, fontSize: 20 },
      'Título película': { x: 8, y: 68, w: 84, h: 18, fontSize: 108 },
      'Créditos pie': { x: 8, y: 88, w: 84, h: 5, fontSize: 16 },
    },
    story_reels: {
      'Fotograma': { x: 0, y: 0, w: 100, h: 100 },
      'Tagline': { x: 8, y: 11, w: 84, h: 4, fontSize: 23 },
      'Título película': { x: 8, y: 70, w: 84, h: 12, fontSize: 126 },
      'Créditos pie': { x: 8, y: 83, w: 84, h: 4, fontSize: 18 },
    },
    tiktok_cover: {
      'Fotograma': { x: 0, y: 0, w: 100, h: 100 },
      'Tagline': { x: 8, y: 9, w: 84, h: 4, fontSize: 22 },
      'Título película': { x: 8, y: 64, w: 84, h: 12, fontSize: 120 },
      'Créditos pie': { x: 8, y: 77, w: 84, h: 4, fontSize: 18 },
    },
    youtube_thumb: {
      'Fotograma': { x: 0, y: 0, w: 100, h: 100 },
      'Tagline': { x: 8, y: 10, w: 84, h: 8, fontSize: 22 },
      'Título película': { x: 6, y: 54, w: 88, h: 28, fontSize: 118 },
      'Créditos pie': { x: 8, y: 86, w: 84, h: 7, fontSize: 18 },
    },
  },

  // 14. Recorte Diario
  'tpl-newspaper-clip': {
    instagram_square: {
      'Doble línea top': { x: 6, y: 5, w: 88, h: 3 },
      'Cabecera diario': { x: 6, y: 8.5, w: 88, h: 9, fontSize: 58 },
      'Línea sub': { x: 6, y: 18, w: 88, h: 2.5 },
      'Fecha': { x: 6, y: 21, w: 88, h: 4, fontSize: 18 },
      'Foto prensa B&N': { x: 6, y: 26, w: 88, h: 47 },
      'Titular noticia': { x: 6, y: 76, w: 88, h: 12, fontSize: 46 },
      'Columna corta': { x: 6, y: 89.5, w: 88, h: 5, fontSize: 22 },
    },
    story_reels: {
      'Doble línea top': { x: 7, y: 9, w: 86, h: 2.2 },
      'Cabecera diario': { x: 7, y: 12, w: 86, h: 6.5, fontSize: 66 },
      'Línea sub': { x: 7, y: 19, w: 86, h: 2.2 },
      'Fecha': { x: 7, y: 22, w: 86, h: 3.5, fontSize: 21 },
      'Foto prensa B&N': { x: 7, y: 27, w: 86, h: 42 },
      'Titular noticia': { x: 7, y: 72, w: 86, h: 10, fontSize: 58 },
      'Columna corta': { x: 7, y: 83, w: 86, h: 4.5, fontSize: 26 },
    },
    tiktok_cover: {
      'Doble línea top': { x: 7, y: 7, w: 86, h: 2.2 },
      'Cabecera diario': { x: 7, y: 10, w: 86, h: 6.5, fontSize: 64 },
      'Línea sub': { x: 7, y: 17, w: 86, h: 2.2 },
      'Fecha': { x: 7, y: 20, w: 86, h: 3.5, fontSize: 20 },
      'Foto prensa B&N': { x: 7, y: 24.5, w: 86, h: 40 },
      'Titular noticia': { x: 7, y: 67.5, w: 86, h: 9.5, fontSize: 54 },
      'Columna corta': { x: 7, y: 78, w: 86, h: 4.5, fontSize: 25 },
    },
    youtube_thumb: {
      'Doble línea top': { x: 4, y: 6, w: 92, h: 3 },
      'Cabecera diario': { x: 4, y: 10, w: 92, h: 14, fontSize: 58 },
      'Línea sub': { x: 4, y: 25, w: 92, h: 3 },
      'Fecha': { x: 4, y: 29.5, w: 92, h: 6, fontSize: 19 },
      'Foto prensa B&N': { x: 4, y: 38, w: 48, h: 52 },
      'Titular noticia': { x: 56, y: 40, w: 40, h: 32, fontSize: 44 },
      'Columna corta': { x: 56, y: 75, w: 40, h: 14, fontSize: 22 },
    },
  },

  // 15. Corte Diagonal
  'tpl-diagonal-cut': {
    instagram_square: {
      'Franja paralela': { x: -6, y: 21, w: 112, h: 52 },
      'Foto diagonal': { x: 4, y: 18, w: 92, h: 56 },
      'Título velocidad': { x: 8, y: 5, w: 84, h: 11, fontSize: 70 },
      'Zigzag base': { x: 8, y: 77, w: 46, h: 4 },
      'Copy inferior': { x: 8, y: 83, w: 84, h: 8, fontSize: 38 },
    },
    story_reels: {
      'Franja paralela': { x: -8, y: 24, w: 116, h: 46 },
      'Foto diagonal': { x: 3, y: 21, w: 94, h: 49 },
      'Título velocidad': { x: 8, y: 10, w: 84, h: 8, fontSize: 82 },
      'Zigzag base': { x: 8, y: 74, w: 48, h: 3 },
      'Copy inferior': { x: 8, y: 79, w: 84, h: 7, fontSize: 44 },
    },
    tiktok_cover: {
      'Franja paralela': { x: -8, y: 21, w: 116, h: 44 },
      'Foto diagonal': { x: 3, y: 18, w: 94, h: 47 },
      'Título velocidad': { x: 8, y: 8, w: 84, h: 8, fontSize: 80 },
      'Zigzag base': { x: 8, y: 69, w: 48, h: 3 },
      'Copy inferior': { x: 8, y: 74, w: 84, h: 6.5, fontSize: 42 },
    },
    youtube_thumb: {
      'Franja paralela': { x: 42, y: -4, w: 62, h: 108 },
      'Foto diagonal': { x: 44, y: 8, w: 53, h: 84 },
      'Título velocidad': { x: 4, y: 20, w: 38, h: 32, fontSize: 66, lineHeight: 0.96 },
      'Zigzag base': { x: 4, y: 58, w: 28, h: 6 },
      'Copy inferior': { x: 4, y: 68, w: 36, h: 16, fontSize: 30 },
    },
  },

  // 16. Antes / Después
  'tpl-before-after': {
    instagram_square: {
      'Título comp': { x: 8, y: 4, w: 84, h: 10, fontSize: 56 },
      'Foto Antes': { x: 5, y: 17, w: 43, h: 65 },
      'Foto Después': { x: 52, y: 17, w: 43, h: 65 },
      'Pill Antes': { x: 14, y: 73, w: 25, h: 7, fontSize: 24 },
      'Pill Después': { x: 59, y: 73, w: 29, h: 7, fontSize: 24 },
      'Flecha centro': { x: 42, y: 46, w: 16, h: 6 },
      'Pie': { x: 8, y: 88, w: 84, h: 6, fontSize: 25 },
    },
    story_reels: {
      'Título comp': { x: 8, y: 9, w: 84, h: 7, fontSize: 68 },
      'Foto Antes': { x: 10, y: 18, w: 80, h: 31 },
      'Foto Después': { x: 10, y: 52, w: 80, h: 31 },
      'Pill Antes': { x: 14, y: 21, w: 25, h: 4.5, fontSize: 26 },
      'Pill Después': { x: 14, y: 55, w: 29, h: 4.5, fontSize: 26 },
      'Flecha centro': { x: 42, y: 48.5, w: 16, h: 4, rotation: 90 },
      'Pie': { x: 8, y: 85.5, w: 84, h: 4, fontSize: 26 },
    },
    tiktok_cover: {
      'Título comp': { x: 8, y: 6.5, w: 84, h: 6.5, fontSize: 64 },
      'Foto Antes': { x: 10, y: 15, w: 80, h: 29 },
      'Foto Después': { x: 10, y: 47, w: 80, h: 29 },
      'Pill Antes': { x: 14, y: 17.5, w: 25, h: 4.2, fontSize: 25 },
      'Pill Después': { x: 14, y: 49.5, w: 29, h: 4.2, fontSize: 25 },
      'Flecha centro': { x: 42, y: 43.5, w: 16, h: 4, rotation: 90 },
      'Pie': { x: 8, y: 78.5, w: 84, h: 4, fontSize: 25 },
    },
    youtube_thumb: {
      'Título comp': { x: 8, y: 4, w: 84, h: 13, fontSize: 52 },
      'Foto Antes': { x: 4, y: 20, w: 44, h: 66 },
      'Foto Después': { x: 52, y: 20, w: 44, h: 66 },
      'Pill Antes': { x: 18, y: 74, w: 16, h: 10, fontSize: 22 },
      'Pill Después': { x: 66, y: 74, w: 18, h: 10, fontSize: 22 },
      'Flecha centro': { x: 44, y: 49, w: 12, h: 8 },
      'Pie': { x: 8, y: 89, w: 84, h: 6, fontSize: 22 },
    },
  },

  // 17. Atmósfera Neón
  'tpl-cyber-neon': {
    instagram_square: {
      'Halo exterior': { x: 18, y: 8, w: 64, h: 64 },
      'Foto central': { x: 25, y: 15, w: 50, h: 50 },
      'Título neón': { x: 8, y: 75, w: 84, h: 18, fontSize: 60 },
      'Sol radial': { x: 74, y: 6, w: 18, h: 18 },
    },
    story_reels: {
      'Halo exterior': { x: 9, y: 17, w: 82, h: 46 },
      'Foto central': { x: 18, y: 22, w: 64, h: 36 },
      'Título neón': { x: 8, y: 68, w: 84, h: 14, fontSize: 72 },
      'Sol radial': { x: 70, y: 10, w: 20, h: 11.5 },
    },
    tiktok_cover: {
      'Halo exterior': { x: 9, y: 14, w: 82, h: 46 },
      'Foto central': { x: 18, y: 19, w: 64, h: 36 },
      'Título neón': { x: 8, y: 63, w: 84, h: 14, fontSize: 68 },
      'Sol radial': { x: 70, y: 8, w: 20, h: 11.5 },
    },
    youtube_thumb: {
      'Halo exterior': { x: 50, y: 8, w: 46, h: 82 },
      'Foto central': { x: 56, y: 18, w: 34, h: 60.5 },
      'Título neón': { x: 5, y: 28, w: 42, h: 42, fontSize: 60, align: 'left' },
      'Sol radial': { x: 85, y: 6, w: 11, h: 19.5 },
    },
  },

  // 18. Bruma Botánica
  'tpl-botanical-mist': {
    instagram_square: {
      'Arco fondo': { x: 20, y: 10, w: 60, h: 66 },
      'Retrato arco': { x: 24, y: 14, w: 52, h: 58 },
      'Ola suave': { x: 0, y: 76, w: 100, h: 24 },
      'Título calma': { x: 10, y: 79, w: 80, h: 10, fontSize: 58 },
      'Handle': { x: 10, y: 90, w: 80, h: 5, fontSize: 20 },
    },
    story_reels: {
      'Arco fondo': { x: 12, y: 14, w: 76, h: 58 },
      'Retrato arco': { x: 17, y: 17.5, w: 66, h: 51 },
      'Ola suave': { x: 0, y: 76, w: 100, h: 24 },
      'Título calma': { x: 10, y: 79, w: 80, h: 8, fontSize: 68 },
      'Handle': { x: 10, y: 87, w: 80, h: 4, fontSize: 23 },
    },
    tiktok_cover: {
      'Arco fondo': { x: 12, y: 11, w: 76, h: 54 },
      'Retrato arco': { x: 17, y: 14.5, w: 66, h: 47 },
      'Ola suave': { x: 0, y: 68, w: 100, h: 32 },
      'Título calma': { x: 10, y: 71, w: 80, h: 7.5, fontSize: 64 },
      'Handle': { x: 10, y: 79, w: 80, h: 4, fontSize: 22 },
    },
    youtube_thumb: {
      'Arco fondo': { x: 52, y: 8, w: 38, h: 84 },
      'Retrato arco': { x: 55.5, y: 13, w: 31, h: 74 },
      'Ola suave': { x: 0, y: 76, w: 100, h: 24 },
      'Título calma': { x: 5, y: 30, w: 42, h: 28, fontSize: 62, align: 'left' },
      'Handle': { x: 5, y: 62, w: 40, h: 8, fontSize: 22, align: 'left' },
    },
  },

  // 19. Tira Película
  'tpl-film-strip': {
    instagram_square: {
      'Perforación izq': { x: 5, y: 3.5, w: 90, h: 2 },
      'Frame 01': { x: 12, y: 7.5, w: 76, h: 25.5 },
      'Frame 02': { x: 12, y: 35.5, w: 76, h: 25.5 },
      'Frame 03': { x: 12, y: 63.5, w: 76, h: 25.5 },
      'Perforación der': { x: 5, y: 91.5, w: 90, h: 2 },
      'Código film': { x: 12, y: 94.5, w: 76, h: 4, fontSize: 18 },
    },
    story_reels: {
      'Perforación izq': { x: 5, y: 6, w: 90, h: 2 },
      'Frame 01': { x: 10, y: 10, w: 80, h: 24 },
      'Frame 02': { x: 10, y: 36, w: 80, h: 24 },
      'Frame 03': { x: 10, y: 62, w: 80, h: 24 },
      'Perforación der': { x: 5, y: 88, w: 90, h: 2 },
      'Código film': { x: 10, y: 91, w: 80, h: 3.5, fontSize: 20 },
    },
    tiktok_cover: {
      'Perforación izq': { x: 5, y: 5, w: 90, h: 2 },
      'Frame 01': { x: 10, y: 9, w: 80, h: 21.5 },
      'Frame 02': { x: 10, y: 32.5, w: 80, h: 21.5 },
      'Frame 03': { x: 10, y: 56, w: 80, h: 21.5 },
      'Perforación der': { x: 5, y: 79.5, w: 90, h: 2 },
      'Código film': { x: 10, y: 82.5, w: 80, h: 3.5, fontSize: 20 },
    },
    youtube_thumb: {
      'Perforación izq': { x: 4, y: 6, w: 92, h: 3 },
      'Frame 01': { x: 4, y: 14, w: 29, h: 68 },
      'Frame 02': { x: 35.5, y: 14, w: 29, h: 68 },
      'Frame 03': { x: 67, y: 14, w: 29, h: 68 },
      'Perforación der': { x: 4, y: 86, w: 92, h: 3 },
      'Código film': { x: 12, y: 91, w: 76, h: 6, fontSize: 19 },
    },
  },

  // 20. Mosaico 4 Fotos
  'tpl-mosaic-quad': {
    instagram_square: {
      'Cuadro 1': { x: 5, y: 5, w: 43, h: 43 },
      'Cuadro 2': { x: 52, y: 5, w: 43, h: 43 },
      'Cuadro 3': { x: 5, y: 52, w: 43, h: 43 },
      'Cuadro 4': { x: 52, y: 52, w: 43, h: 43 },
      'Centro círculo': { x: 32, y: 32, w: 36, h: 36 },
      'Texto centro': { x: 34, y: 42, w: 32, h: 16, fontSize: 38 },
    },
    story_reels: {
      'Cuadro 1': { x: 5, y: 9, w: 43, h: 39 },
      'Cuadro 2': { x: 52, y: 9, w: 43, h: 39 },
      'Cuadro 3': { x: 5, y: 50, w: 43, h: 39 },
      'Cuadro 4': { x: 52, y: 50, w: 43, h: 39 },
      'Centro círculo': { x: 30, y: 38, w: 40, h: 22.5 },
      'Texto centro': { x: 32, y: 44, w: 36, h: 11, fontSize: 44 },
    },
    tiktok_cover: {
      'Cuadro 1': { x: 5, y: 6, w: 43, h: 36 },
      'Cuadro 2': { x: 52, y: 6, w: 43, h: 36 },
      'Cuadro 3': { x: 5, y: 44, w: 43, h: 36 },
      'Cuadro 4': { x: 52, y: 44, w: 43, h: 36 },
      'Centro círculo': { x: 30, y: 32, w: 40, h: 22.5 },
      'Texto centro': { x: 32, y: 38, w: 36, h: 11, fontSize: 42 },
    },
    youtube_thumb: {
      'Cuadro 1': { x: 4, y: 6, w: 22, h: 88 },
      'Cuadro 2': { x: 27.5, y: 6, w: 22, h: 88 },
      'Cuadro 3': { x: 51, y: 6, w: 22, h: 88 },
      'Cuadro 4': { x: 74.5, y: 6, w: 21.5, h: 88 },
      'Centro círculo': { x: 39, y: 30, w: 22, h: 39 },
      'Texto centro': { x: 40, y: 39, w: 20, h: 22, fontSize: 32 },
    },
  },

  // 21. Pop Corazón
  'tpl-heart-pop': {
    instagram_square: {
      'Sol fondo': { x: 14, y: 8, w: 72, h: 72 },
      'Foto corazón': { x: 16, y: 12, w: 68, h: 64 },
      'Título pop': { x: 8, y: 77, w: 84, h: 13, fontSize: 82 },
      'Etiqueta precio': { x: 62, y: 8, w: 28, h: 12 },
    },
    story_reels: {
      'Sol fondo': { x: 8, y: 18, w: 84, h: 48 },
      'Foto corazón': { x: 11, y: 20, w: 78, h: 44 },
      'Título pop': { x: 8, y: 69, w: 84, h: 10, fontSize: 94 },
      'Etiqueta precio': { x: 58, y: 14, w: 32, h: 8 },
    },
    tiktok_cover: {
      'Sol fondo': { x: 8, y: 15, w: 84, h: 46 },
      'Foto corazón': { x: 11, y: 17, w: 78, h: 42 },
      'Título pop': { x: 8, y: 63, w: 84, h: 10, fontSize: 90 },
      'Etiqueta precio': { x: 58, y: 11, w: 32, h: 8 },
    },
    youtube_thumb: {
      'Sol fondo': { x: 46, y: 4, w: 50, h: 90 },
      'Foto corazón': { x: 49, y: 10, w: 44, h: 78 },
      'Título pop': { x: 4, y: 34, w: 42, h: 32, fontSize: 78, align: 'left' },
      'Etiqueta precio': { x: 5, y: 16, w: 22, h: 16 },
    },
  },

  // 22. Anillo Solar
  'tpl-solar-ring': {
    instagram_square: {
      'Rayos sol': { x: 17, y: 6, w: 66, h: 66 },
      'Anillo dorado': { x: 20, y: 9, w: 60, h: 60 },
      'Foto solar': { x: 26, y: 15, w: 48, h: 48 },
      'Título dorado': { x: 10, y: 72, w: 80, h: 20, fontSize: 70 },
    },
    story_reels: {
      'Rayos sol': { x: 8, y: 15, w: 84, h: 47 },
      'Anillo dorado': { x: 12, y: 17.5, w: 76, h: 42.5 },
      'Foto solar': { x: 20, y: 22, w: 60, h: 33.5 },
      'Título dorado': { x: 10, y: 67, w: 80, h: 15, fontSize: 84 },
    },
    tiktok_cover: {
      'Rayos sol': { x: 8, y: 12, w: 84, h: 46 },
      'Anillo dorado': { x: 12, y: 14.5, w: 76, h: 41.5 },
      'Foto solar': { x: 20, y: 19, w: 60, h: 33 },
      'Título dorado': { x: 10, y: 62, w: 80, h: 14, fontSize: 80 },
    },
    youtube_thumb: {
      'Rayos sol': { x: 48, y: 6, w: 46, h: 86 },
      'Anillo dorado': { x: 51, y: 10, w: 40, h: 74 },
      'Foto solar': { x: 55, y: 18, w: 32, h: 57 },
      'Título dorado': { x: 5, y: 28, w: 42, h: 42, fontSize: 74, align: 'left' },
    },
  },

  // 23. Oferta Flash
  'tpl-flash-promo': {
    instagram_square: {
      'Zigzag top': { x: 0, y: 5, w: 100, h: 4 },
      'Titular oferta': { x: 8, y: 10.5, w: 84, h: 11, fontSize: 84 },
      'Producto promo': { x: 16, y: 24, w: 68, h: 48 },
      'Precio': { x: 58, y: 18, w: 34, h: 13 },
      'CTA botón': { x: 18, y: 76, w: 64, h: 11, fontSize: 38 },
      'Zigzag bot': { x: 0, y: 90, w: 100, h: 4 },
    },
    story_reels: {
      'Zigzag top': { x: 0, y: 8, w: 100, h: 3 },
      'Titular oferta': { x: 8, y: 13, w: 84, h: 8.5, fontSize: 98 },
      'Producto promo': { x: 12, y: 25, w: 76, h: 44 },
      'Precio': { x: 56, y: 21, w: 36, h: 9 },
      'CTA botón': { x: 14, y: 74, w: 72, h: 7.5, fontSize: 44 },
      'Zigzag bot': { x: 0, y: 86, w: 100, h: 3 },
    },
    tiktok_cover: {
      'Zigzag top': { x: 0, y: 6, w: 100, h: 3 },
      'Titular oferta': { x: 8, y: 11, w: 84, h: 8, fontSize: 94 },
      'Producto promo': { x: 12, y: 22, w: 76, h: 41 },
      'Precio': { x: 56, y: 18, w: 36, h: 8.5 },
      'CTA botón': { x: 14, y: 67, w: 72, h: 7.5, fontSize: 42 },
      'Zigzag bot': { x: 0, y: 79, w: 100, h: 3 },
    },
    youtube_thumb: {
      'Zigzag top': { x: 0, y: 4, w: 100, h: 4.5 },
      'Titular oferta': { x: 4, y: 22, w: 42, h: 30, fontSize: 78, align: 'left' },
      'Producto promo': { x: 50, y: 14, w: 44, h: 72 },
      'Precio': { x: 46, y: 11, w: 22, h: 18 },
      'CTA botón': { x: 4, y: 60, w: 34, h: 16, fontSize: 32 },
      'Zigzag bot': { x: 0, y: 91, w: 100, h: 4.5 },
    },
  },

  // 24. Portada Podcast
  'tpl-podcast-cover': {
    instagram_square: {
      'Badge episodio': { x: 8, y: 5, w: 34, h: 6 },
      'Foto invitado': { x: 20, y: 14, w: 60, h: 49 },
      'Corona': { x: 70, y: 7, w: 16, h: 12 },
      'Onda sonora': { x: 10, y: 67, w: 80, h: 4 },
      'Título episodio': { x: 10, y: 73, w: 80, h: 15, fontSize: 48 },
      'Plataforma': { x: 10, y: 90, w: 80, h: 4.5, fontSize: 19 },
    },
    story_reels: {
      'Badge episodio': { x: 8, y: 10, w: 36, h: 4.5 },
      'Foto invitado': { x: 14, y: 18, w: 72, h: 42 },
      'Corona': { x: 70, y: 12, w: 17, h: 8.5 },
      'Onda sonora': { x: 10, y: 64, w: 80, h: 3.2 },
      'Título episodio': { x: 10, y: 69, w: 80, h: 12, fontSize: 58 },
      'Plataforma': { x: 10, y: 83, w: 80, h: 4, fontSize: 22 },
    },
    tiktok_cover: {
      'Badge episodio': { x: 8, y: 8, w: 36, h: 4.5 },
      'Foto invitado': { x: 14, y: 15, w: 72, h: 40 },
      'Corona': { x: 70, y: 9.5, w: 17, h: 8.5 },
      'Onda sonora': { x: 10, y: 59, w: 80, h: 3 },
      'Título episodio': { x: 10, y: 64, w: 80, h: 11.5, fontSize: 54 },
      'Plataforma': { x: 10, y: 77.5, w: 80, h: 4, fontSize: 21 },
    },
    youtube_thumb: {
      'Badge episodio': { x: 5, y: 14, w: 22, h: 10 },
      'Foto invitado': { x: 53, y: 14, w: 40, h: 72 },
      'Corona': { x: 83, y: 5, w: 12, h: 15 },
      'Onda sonora': { x: 5, y: 68, w: 42, h: 5 },
      'Título episodio': { x: 5, y: 29, w: 44, h: 34, fontSize: 44, align: 'left' },
      'Plataforma': { x: 5, y: 77, w: 44, h: 8, fontSize: 18, align: 'left' },
    },
  },

  // 25. Galería 3 Arcos
  'tpl-arch-gallery': {
    instagram_square: {
      'Título galería': { x: 8, y: 6, w: 84, h: 10, fontSize: 56 },
      'Arco 1': { x: 5, y: 21, w: 28, h: 54 },
      'Arco 2': { x: 36, y: 17, w: 28, h: 58 },
      'Arco 3': { x: 67, y: 21, w: 28, h: 54 },
      'Doble base': { x: 14, y: 80, w: 72, h: 3 },
      'Pie': { x: 8, y: 85.5, w: 84, h: 5, fontSize: 21 },
    },
    story_reels: {
      'Título galería': { x: 8, y: 11, w: 84, h: 8, fontSize: 66 },
      'Arco 1': { x: 5, y: 24, w: 28, h: 48 },
      'Arco 2': { x: 36, y: 20, w: 28, h: 52 },
      'Arco 3': { x: 67, y: 24, w: 28, h: 48 },
      'Doble base': { x: 14, y: 76, w: 72, h: 2.5 },
      'Pie': { x: 8, y: 80.5, w: 84, h: 4, fontSize: 24 },
    },
    tiktok_cover: {
      'Título galería': { x: 8, y: 9, w: 84, h: 7.5, fontSize: 64 },
      'Arco 1': { x: 5, y: 21, w: 28, h: 45 },
      'Arco 2': { x: 36, y: 17, w: 28, h: 49 },
      'Arco 3': { x: 67, y: 21, w: 28, h: 45 },
      'Doble base': { x: 14, y: 70, w: 72, h: 2.5 },
      'Pie': { x: 8, y: 74.5, w: 84, h: 4, fontSize: 23 },
    },
    youtube_thumb: {
      'Título galería': { x: 6, y: 6, w: 88, h: 14, fontSize: 52 },
      'Arco 1': { x: 6, y: 25, w: 27, h: 54 },
      'Arco 2': { x: 36.5, y: 21, w: 27, h: 58 },
      'Arco 3': { x: 67, y: 25, w: 27, h: 54 },
      'Doble base': { x: 20, y: 83, w: 60, h: 3 },
      'Pie': { x: 10, y: 88, w: 80, h: 6, fontSize: 20 },
    },
  },

  // 26. Plano Técnico
  'tpl-blueprint-tech': {
    instagram_square: {
      'Esquinas plano': { x: 4, y: 4, w: 92, h: 92 },
      'Etiqueta ref': { x: 10, y: 8, w: 80, h: 4.5, fontSize: 20 },
      'Hexágono foto': { x: 21, y: 16, w: 58, h: 56 },
      'Trama puntos': { x: 8, y: 64, w: 22, h: 12 },
      'Título técnico': { x: 10, y: 74, w: 80, h: 16, fontSize: 52 },
    },
    story_reels: {
      'Esquinas plano': { x: 5, y: 6, w: 90, h: 86 },
      'Etiqueta ref': { x: 10, y: 10, w: 80, h: 4, fontSize: 23 },
      'Hexágono foto': { x: 14, y: 20, w: 72, h: 40.5 },
      'Trama puntos': { x: 8, y: 60, w: 22, h: 9 },
      'Título técnico': { x: 10, y: 68, w: 80, h: 14, fontSize: 64 },
    },
    tiktok_cover: {
      'Esquinas plano': { x: 5, y: 5, w: 90, h: 80 },
      'Etiqueta ref': { x: 10, y: 8.5, w: 80, h: 4, fontSize: 22 },
      'Hexágono foto': { x: 15, y: 17, w: 70, h: 39.5 },
      'Trama puntos': { x: 8, y: 55, w: 22, h: 8.5 },
      'Título técnico': { x: 10, y: 63, w: 80, h: 13, fontSize: 60 },
    },
    youtube_thumb: {
      'Esquinas plano': { x: 2.5, y: 4, w: 95, h: 92 },
      'Etiqueta ref': { x: 6, y: 12, w: 46, h: 8, fontSize: 19 },
      'Hexágono foto': { x: 54, y: 14, w: 38, h: 70 },
      'Trama puntos': { x: 6, y: 74, w: 18, h: 14 },
      'Título técnico': { x: 6, y: 30, w: 44, h: 36, fontSize: 56 },
    },
  },

  // 27. Eje Cruzado
  'tpl-cross-editorial': {
    instagram_square: {
      'Cruz decorativa': { x: 15, y: 7, w: 70, h: 70 },
      'Foto en cruz': { x: 20, y: 12, w: 60, h: 60 },
      'Espiral acento': { x: 74, y: 62, w: 16, h: 14 },
      'Título cruz': { x: 10, y: 79, w: 80, h: 10, fontSize: 56 },
      'Sub': { x: 10, y: 89.5, w: 80, h: 5, fontSize: 21 },
    },
    story_reels: {
      'Cruz decorativa': { x: 7, y: 16, w: 86, h: 48 },
      'Foto en cruz': { x: 13, y: 19.5, w: 74, h: 41.5 },
      'Espiral acento': { x: 72, y: 60, w: 18, h: 10 },
      'Título cruz': { x: 10, y: 70, w: 80, h: 9, fontSize: 68 },
      'Sub': { x: 10, y: 80, w: 80, h: 4.5, fontSize: 24 },
    },
    tiktok_cover: {
      'Cruz decorativa': { x: 7, y: 13, w: 86, h: 46 },
      'Foto en cruz': { x: 13, y: 16.5, w: 74, h: 39.5 },
      'Espiral acento': { x: 72, y: 55, w: 18, h: 9.5 },
      'Título cruz': { x: 10, y: 64, w: 80, h: 9, fontSize: 64 },
      'Sub': { x: 10, y: 74, w: 80, h: 4.5, fontSize: 23 },
    },
    youtube_thumb: {
      'Cruz decorativa': { x: 48, y: 6, w: 46, h: 86 },
      'Foto en cruz': { x: 52, y: 12, w: 38, h: 72 },
      'Espiral acento': { x: 84, y: 72, w: 11, h: 16 },
      'Título cruz': { x: 5, y: 30, w: 42, h: 24, fontSize: 60, align: 'left' },
      'Sub': { x: 5, y: 58, w: 40, h: 10, fontSize: 21, align: 'left' },
    },
  },

  // 28. Rombos Dúo
  'tpl-diamond-duo': {
    instagram_square: {
      'Rombo 1': { x: 8, y: 7, w: 50, h: 50 },
      'Rombo 2': { x: 42, y: 36, w: 50, h: 50 },
      'Título': { x: 8, y: 66, w: 38, h: 22, fontSize: 62 },
      'Arriba derecha': { x: 56, y: 13, w: 36, h: 6, fontSize: 22 },
    },
    story_reels: {
      'Rombo 1': { x: 8, y: 12, w: 62, h: 35 },
      'Rombo 2': { x: 30, y: 37, w: 62, h: 35 },
      'Título': { x: 8, y: 70, w: 50, h: 15, fontSize: 76 },
      'Arriba derecha': { x: 56, y: 11, w: 36, h: 4.5, fontSize: 25 },
    },
    tiktok_cover: {
      'Rombo 1': { x: 8, y: 10, w: 62, h: 34 },
      'Rombo 2': { x: 30, y: 34, w: 62, h: 34 },
      'Título': { x: 8, y: 65, w: 50, h: 14, fontSize: 72 },
      'Arriba derecha': { x: 56, y: 9, w: 36, h: 4.5, fontSize: 24 },
    },
    youtube_thumb: {
      'Rombo 1': { x: 38, y: 8, w: 30, h: 54 },
      'Rombo 2': { x: 60, y: 32, w: 34, h: 60 },
      'Título': { x: 5, y: 28, w: 32, h: 40, fontSize: 66 },
      'Arriba derecha': { x: 68, y: 10, w: 26, h: 8, fontSize: 21 },
    },
  },

  // 29. Sueño Dorado
  'tpl-golden-dream': {
    instagram_square: {
      'Foto soñada': { x: 12, y: 9, w: 76, h: 64 },
      'Nota manuscrita': { x: 8, y: 75, w: 84, h: 13, fontSize: 74 },
      'Pie': { x: 10, y: 89, w: 80, h: 5, fontSize: 22 },
    },
    story_reels: {
      'Foto soñada': { x: 10, y: 14, w: 80, h: 54 },
      'Nota manuscrita': { x: 8, y: 72, w: 84, h: 10, fontSize: 84 },
      'Pie': { x: 10, y: 83, w: 80, h: 4.5, fontSize: 25 },
    },
    tiktok_cover: {
      'Foto soñada': { x: 10, y: 11, w: 80, h: 51 },
      'Nota manuscrita': { x: 8, y: 66, w: 84, h: 10, fontSize: 80 },
      'Pie': { x: 10, y: 77, w: 80, h: 4.5, fontSize: 24 },
    },
    youtube_thumb: {
      'Foto soñada': { x: 46, y: 10, w: 48, h: 80 },
      'Nota manuscrita': { x: 5, y: 28, w: 38, h: 36, fontSize: 68, align: 'left' },
      'Pie': { x: 5, y: 70, w: 38, h: 10, fontSize: 22, align: 'left' },
    },
  },
};

/**
 * Aplica la configuración nativa pre-definida del formato seleccionado sobre los elementos
 * base de una plantilla (si `platform === 'instagram_feed'`, devuelve los elementos tal cual).
 */
export function applyPlatformLayout(
  templateId: string,
  platform: PlatformKey,
  elements: CanvasElement[]
): CanvasElement[] {
  if (platform === 'instagram_feed') return elements;
  const templateMap = NATIVE_PLATFORM_LAYOUTS[templateId]?.[platform];
  if (!templateMap) return elements;

  return elements.map((el) => {
    const slot = templateMap[el.name];
    if (!slot) return el;
    const next: CanvasElement = {
      ...el,
      ...(slot.x !== undefined ? { x: slot.x } : {}),
      ...(slot.y !== undefined ? { y: slot.y } : {}),
      ...(slot.w !== undefined ? { w: slot.w } : {}),
      ...(slot.h !== undefined ? { h: slot.h } : {}),
      ...(slot.rotation !== undefined ? { rotation: slot.rotation } : {}),
    };
    if (next.type === 'text') {
      return {
        ...next,
        ...(slot.fontSize !== undefined ? { fontSize: slot.fontSize } : {}),
        ...(slot.align !== undefined ? { align: slot.align } : {}),
        ...(slot.lineHeight !== undefined ? { lineHeight: slot.lineHeight } : {}),
        ...(slot.letterSpacing !== undefined ? { letterSpacing: slot.letterSpacing } : {}),
      };
    }
    return next;
  });
}

function isOutsideArtboard(el: CanvasElement): boolean {
  return el.x + el.w <= 0 || el.x >= 100 || el.y + el.h <= 0 || el.y >= 100;
}

function parkExtrasOnDesk(extras: CanvasElement[], platform: PlatformKey): CanvasElement[] {
  if (extras.length === 0) return [];
  const preset = PLATFORMS[platform];
  const isWide = preset.width / preset.height > 1.25;
  const isTall = preset.height / preset.width > 1.4;

  // Ancho y límites verticales disponibles en cada ala del escritorio ampliado
  const padX = isWide ? 56 : isTall ? 144 : 104;
  const padY = isWide ? 56 : isTall ? 16 : 24;
  const startY = isWide ? -42 : -padY + 12;
  const maxY = 100 + padY - 12;
  const wingW = isWide ? 42 : isTall ? 58 : 44;

  let leftY = startY;
  let leftCol = 0;
  let rightY = startY;
  let rightCol = 0;

  return extras.map((el, idx) => {
    // Si ya estaba en el escritorio, conservar su posición fuera del lienzo
    if (isOutsideArtboard(el)) {
      return { ...el };
    }
    const maxW = Math.min(el.w, wingW);
    const ratio = maxW < el.w ? maxW / Math.max(1, el.w) : 1;
    const w = Number(Math.max(12, maxW).toFixed(1));
    const h = Number(Math.max(6, Math.min(38, el.h * ratio)).toFixed(1));
    const putLeft = idx % 2 === 0;

    if (putLeft) {
      if (leftY + h > maxY && leftY > startY) {
        leftY = startY;
        leftCol += 1;
      }
      const x = Number(Math.max(-padX + 4, -w - 8 - leftCol * (wingW + 6)).toFixed(1));
      const y = Number(leftY.toFixed(1));
      leftY += h + 6;
      return { ...el, x, y, w, h };
    }

    if (rightY + h > maxY && rightY > startY) {
      rightY = startY;
      rightCol += 1;
    }
    const x = Number(Math.min(100 + padX - w - 4, 108 + rightCol * (wingW + 6)).toFixed(1));
    const y = Number(rightY.toFixed(1));
    rightY += h + 6;
    return { ...el, x, y, w, h };
  });
}

export interface SwitchPlatformResult {
  recipe: DesignRecipe;
  movedToDesk: number;
  usedNativeTemplate: boolean;
}

/**
 * Cambia de formato usando la plantilla nativa pre-definida del destino (sin reacomodar
 * ni deformar la estructura). Conserva los textos, imágenes y elementos del usuario:
 * - Los textos e imágenes del usuario se vuelcan en los slots nativos de la plantilla.
 * - Las formas/stickers/líneas coincidentes conservan sus colores/etiquetas/opacidad.
 * - Los elementos extras (y los que ya estaban en el escritorio) se estacionan en el escritorio.
 * - Si la receta es personalizada, importada o `En Blanco`, solo cambia el formato sin mover nada.
 */
export function switchPlatformKeepingContent(
  prevRecipe: DesignRecipe,
  targetPlatform: PlatformKey,
  targetTemplates: { id: string; recipe: DesignRecipe }[]
): SwitchPlatformResult {
  if (prevRecipe.platform === targetPlatform) {
    return { recipe: prevRecipe, movedToDesk: 0, usedNativeTemplate: false };
  }

  const templateId = prevRecipe.templateId;
  const targetTpl =
    templateId && templateId !== 'tpl-blank'
      ? targetTemplates.find((t) => t.id === templateId)
      : undefined;

  // Estructura personalizada, importada o en blanco: NO mover ningún elemento
  if (!targetTpl) {
    return {
      recipe: { ...prevRecipe, platform: targetPlatform },
      movedToDesk: 0,
      usedNativeTemplate: false,
    };
  }

  const prevBoardEls = prevRecipe.elements.filter((el) => !isOutsideArtboard(el));
  const prevDeskEls = prevRecipe.elements.filter((el) => isOutsideArtboard(el));

  const userTexts = prevBoardEls.filter((el): el is TextCanvasElement => el.type === 'text');
  const userImages = prevBoardEls.filter((el): el is ImageCanvasElement => el.type === 'image');
  const userOther = prevBoardEls.filter((el) => el.type !== 'text' && el.type !== 'image');

  const consumedIds = new Set<string>();
  const usedTextIds = new Set<string>();
  const usedImageIds = new Set<string>();
  const usedOtherIds = new Set<string>();

  // Helper para encontrar un elemento por nombre primero o por orden
  const takeMatchingOther = (slot: CanvasElement): CanvasElement | undefined => {
    const byName = userOther.find(
      (u) => !usedOtherIds.has(u.id) && u.type === slot.type && u.name === slot.name
    );
    if (byName) return byName;
    return undefined;
  };

  let textCursor = 0;
  let imageCursor = 0;

  const nextElements: CanvasElement[] = targetTpl.recipe.elements.map((slot) => {
    if (slot.type === 'text') {
      const matchByName = userTexts.find((u) => !usedTextIds.has(u.id) && u.name === slot.name);
      let userText = matchByName;
      if (!userText) {
        while (textCursor < userTexts.length && usedTextIds.has(userTexts[textCursor].id)) {
          textCursor += 1;
        }
        userText = userTexts[textCursor];
      }
      if (userText) {
        usedTextIds.add(userText.id);
        consumedIds.add(userText.id);
        return {
          ...slot,
          text: userText.text,
          fontFamily: userText.fontFamily,
          fontWeight: userText.fontWeight,
          fontStyle: userText.fontStyle,
          underline: userText.underline,
          uppercase: userText.uppercase,
          color: userText.color,
          bgColor: userText.bgColor,
          bgPadding: userText.bgPadding,
          bgRadius: userText.bgRadius,
          strokeColor: userText.strokeColor,
          strokeWidth: userText.strokeWidth,
          opacity: userText.opacity,
          visible: userText.visible,
          locked: userText.locked,
          shadow: userText.shadow,
          ...(userText.imageFill ? { imageFill: { ...userText.imageFill } } : {}),
          ...(userText.animation ? { animation: { ...userText.animation } } : {}),
        };
      }
      return slot;
    }

    if (slot.type === 'image') {
      const matchByName = userImages.find((u) => !usedImageIds.has(u.id) && u.name === slot.name);
      let userImg = matchByName;
      if (!userImg) {
        while (imageCursor < userImages.length && usedImageIds.has(userImages[imageCursor].id)) {
          imageCursor += 1;
        }
        userImg = userImages[imageCursor];
      }
      if (userImg) {
        usedImageIds.add(userImg.id);
        consumedIds.add(userImg.id);
        return {
          ...slot,
          src: userImg.src,
          originalSrc: userImg.originalSrc ?? userImg.src,
          fit: userImg.fit,
          zoom: userImg.zoom,
          offsetX: userImg.offsetX,
          offsetY: userImg.offsetY,
          brightness: userImg.brightness,
          contrast: userImg.contrast,
          saturate: userImg.saturate,
          grayscale: userImg.grayscale,
          warmth: userImg.warmth,
          blur: userImg.blur,
          flipH: userImg.flipH,
          flipV: userImg.flipV,
          opacity: userImg.opacity,
          visible: userImg.visible,
          locked: userImg.locked,
          ...(userImg.animation ? { animation: { ...userImg.animation } } : {}),
        };
      }
      return slot;
    }

    const matchOther = takeMatchingOther(slot);
    if (matchOther) {
      usedOtherIds.add(matchOther.id);
      consumedIds.add(matchOther.id);
      if (slot.type === 'shape' && matchOther.type === 'shape') {
        return {
          ...slot,
          fill: matchOther.fill,
          stroke: matchOther.stroke,
          strokeWidth: matchOther.strokeWidth,
          opacity: matchOther.opacity,
          visible: matchOther.visible,
          locked: matchOther.locked,
          shadow: matchOther.shadow,
          ...(matchOther.imageFill ? { imageFill: { ...matchOther.imageFill } } : {}),
          ...(matchOther.animation ? { animation: { ...matchOther.animation } } : {}),
        };
      }
      if (slot.type === 'sticker' && matchOther.type === 'sticker') {
        return {
          ...slot,
          color: matchOther.color,
          secondaryColor: matchOther.secondaryColor,
          label: matchOther.label,
          opacity: matchOther.opacity,
          visible: matchOther.visible,
          locked: matchOther.locked,
          shadow: matchOther.shadow,
          ...(matchOther.imageFill ? { imageFill: { ...matchOther.imageFill } } : {}),
          ...(matchOther.animation ? { animation: { ...matchOther.animation } } : {}),
        };
      }
      if (slot.type === 'line' && matchOther.type === 'line') {
        return {
          ...slot,
          color: matchOther.color,
          strokeWidth: matchOther.strokeWidth,
          opacity: matchOther.opacity,
          visible: matchOther.visible,
          locked: matchOther.locked,
          ...(matchOther.animation ? { animation: { ...matchOther.animation } } : {}),
        };
      }
    }

    return slot;
  });

  // Mantener también la imagen del usuario en máscaras compartidas de la plantilla destino
  const primaryUserSrc = userImages.find((img) => img.src)?.src;
  const prevMaskSrc = Object.values(prevRecipe.maskGroups ?? {})[0]?.src;
  const maskSrc = prevMaskSrc || primaryUserSrc;
  const nextMaskGroups = { ...(targetTpl.recipe.maskGroups ?? {}) };
  if (maskSrc) {
    for (const key of Object.keys(nextMaskGroups)) {
      nextMaskGroups[key] = { ...nextMaskGroups[key], src: maskSrc };
    }
  }

  // Elementos extras que no entraron en los slots de la plantilla destino -> escritorio
  const extraBoardEls = prevBoardEls.filter((el) => !consumedIds.has(el.id));
  const parkedExtras = parkExtrasOnDesk(extraBoardEls, targetPlatform);
  const keptDeskEls = parkExtrasOnDesk(prevDeskEls, targetPlatform);

  // Conservar también cualquier maskGroup referenciado por elementos estacionados en el escritorio
  for (const el of [...parkedExtras, ...keptDeskEls]) {
    if (el.maskGroupId && !nextMaskGroups[el.maskGroupId] && prevRecipe.maskGroups?.[el.maskGroupId]) {
      nextMaskGroups[el.maskGroupId] = { ...prevRecipe.maskGroups[el.maskGroupId] };
    }
  }

  return {
    recipe: {
      ...targetTpl.recipe,
      platform: targetPlatform,
      maskGroups: nextMaskGroups,
      elements: [...nextElements, ...parkedExtras, ...keptDeskEls],
    },
    movedToDesk: extraBoardEls.length,
    usedNativeTemplate: true,
  };
}
