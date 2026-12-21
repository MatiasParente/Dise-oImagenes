import { LineStyle, ShapeKind, StickerKind } from '../../types/studio';

export const QUICK_AI_PROMPTS = [
  'Agregá un círculo azul y una línea punteada',
  'Sumá un sticker sello nuevo arriba',
  'Cambiá tipografía a Bebas Neue en blanco',
  'Fondo degradado coral con tono cálido',
  'Agregá texto "EDICIÓN LIMITADA" arriba',
  'Fondo borroso con más contraste y grano',
];

export const SHAPE_LIBRARY: { key: ShapeKind; label: string }[] = [
  { key: 'rect', label: 'Rectángulo' },
  { key: 'rounded', label: 'Redondeado' },
  { key: 'circle', label: 'Círculo' },
  { key: 'triangle', label: 'Triángulo' },
  { key: 'arch', label: 'Arco' },
  { key: 'star', label: 'Estrella' },
  { key: 'diamond', label: 'Rombo' },
  { key: 'hexagon', label: 'Hexágono' },
  { key: 'blob', label: 'Orgánico' },
  { key: 'pentagon', label: 'Pentágono' },
  { key: 'parallelogram', label: 'Inclinado' },
  { key: 'pill', label: 'Píldora' },
  { key: 'cross', label: 'Cruz' },
  { key: 'heart', label: 'Corazón' },
  { key: 'ring', label: 'Anillo' },
];

export const STICKER_LIBRARY: { key: StickerKind; label: string; defaultText?: string }[] = [
  { key: 'starburst', label: 'Sello dentado', defaultText: 'NUEVO' },
  { key: 'tape', label: 'Cinta adhesiva' },
  { key: 'arrow_curved', label: 'Flecha curva' },
  { key: 'sparkles', label: 'Destellos' },
  { key: 'burst_lines', label: 'Rayos énfasis' },
  { key: 'check_seal', label: 'Sello check' },
  { key: 'frame_corner', label: 'Marcas encuadre' },
  { key: 'speech_bubble', label: 'Globo dato', defaultText: 'TIP CLAVE' },
  { key: 'scribble_underline', label: 'Subrayado' },
  { key: 'badge_ribbon', label: 'Etiqueta punto', defaultText: 'DESTACADO' },
  { key: 'crown', label: 'Corona' },
  { key: 'wave_band', label: 'Ola borde' },
  { key: 'price_tag', label: 'Etiqueta precio', defaultText: 'PROMO' },
  { key: 'swirl', label: 'Espiral' },
  { key: 'dots_cluster', label: 'Trama puntos' },
  { key: 'sunburst_lines', label: 'Sol radial' },
  { key: 'ticket', label: 'Ticket', defaultText: 'ACCESO' },
  { key: 'cursor_click', label: 'Clic' },
];

export const LINE_LIBRARY: { key: LineStyle; label: string }[] = [
  { key: 'solid', label: 'Sólida' },
  { key: 'dashed', label: 'Punteada' },
  { key: 'dotted', label: 'Puntos' },
  { key: 'arrow_right', label: 'Flecha' },
  { key: 'double_arrow', label: 'Doble flecha' },
  { key: 'wavy', label: 'Ondulada' },
  { key: 'zigzag', label: 'Zigzag' },
  { key: 'double_line', label: 'Doble línea' },
];
