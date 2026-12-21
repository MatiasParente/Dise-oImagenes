import { MouseEvent, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  BoxSelect,
  ClipboardCopy,
  ClipboardPaste,
  Copy,
  Image as ImageIcon,
  Maximize2,
  Minus,
  Plus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { preloadRecipeImages, renderDesignToCanvas } from '../lib/renderer';
import { PLATFORMS } from '../lib/defaults';
import { CanvasElement, ClientProfile, DesignRecipe } from '../types/studio';

interface InteractiveCanvasProps {
  recipe: DesignRecipe;
  client?: ClientProfile;
  logoImage: HTMLImageElement | null;
  selectedIds: string[];
  onSelect: (ids: string[]) => void;
  onUpdateElements: (updater: (els: CanvasElement[]) => CanvasElement[], commitHistory?: boolean) => void;
  onDeleteSelected: () => void;
  onDuplicateSelected: () => void;
  onCopySelected?: () => void;
  onPasteElements?: () => void;
  clipboardCount?: number;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onAssignSharedMask?: () => void;
  onEditTextInline?: (id: string, text: string) => void;
  animTimeSec?: number;
}

type DragState =
  | {
      kind: 'move';
      startClientX: number;
      startClientY: number;
      initialPositions: Record<string, { x: number; y: number }>;
    }
  | {
      kind: 'resize';
      handle: 'nw' | 'ne' | 'sw' | 'se';
      elementId: string;
      startClientX: number;
      startClientY: number;
      startBox: { x: number; y: number; w: number; h: number };
    }
  | {
      kind: 'rotate';
      elementId: string;
      centerClientX: number;
      centerClientY: number;
      startAngle: number;
      initialRotation: number;
    }
  | {
      kind: 'marquee';
      startClientX: number;
      startClientY: number;
      currentClientX: number;
      currentClientY: number;
      additive: boolean;
      baseSelection: string[];
    };

export function InteractiveCanvas({
  recipe,
  client,
  logoImage,
  selectedIds,
  onSelect,
  onUpdateElements,
  onDeleteSelected,
  onDuplicateSelected,
  onCopySelected,
  onPasteElements,
  clipboardCount = 0,
  onBringToFront,
  onSendToBack,
  onAssignSharedMask,
  onEditTextInline,
  animTimeSec,
}: InteractiveCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const justMarqueedRef = useRef(false);
  const [imageTick, setImageTick] = useState(0);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [snapGuides, setSnapGuides] = useState<{ v: number | null; h: number | null }>({ v: null, h: null });
  const [marqueeToolActive, setMarqueeToolActive] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [viewportSize, setViewportSize] = useState({ w: 720, h: 520 });

  const preset = PLATFORMS[recipe.platform];

  // Márgenes tipo escritorio ampliados (~doble de espacio; solo vista de edición, al descargar/exportar NO se incluyen)
  const isWide = preset.width / preset.height > 1.25;
  const isTall = preset.height / preset.width > 1.4;
  const pasteboardPad = isWide
    ? { x: 0.56, y: 0.56 }
    : isTall
      ? { x: 1.44, y: 0.16 }
      : { x: 1.04, y: 0.24 };
  const fullStageW = preset.width * (1 + pasteboardPad.x * 2);
  const fullStageH = preset.height * (1 + pasteboardPad.y * 2);
  const boardLeftPct = (pasteboardPad.x / (1 + pasteboardPad.x * 2)) * 100;
  const boardTopPct = (pasteboardPad.y / (1 + pasteboardPad.y * 2)) * 100;
  const boardWidthPct = (1 / (1 + pasteboardPad.x * 2)) * 100;
  const boardHeightPct = (1 / (1 + pasteboardPad.y * 2)) * 100;

  // Medir espacio real del panel central para que el lienzo (0..100%) se vea grande y cómodo
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const measure = () => {
      setViewportSize({
        w: Math.max(240, el.clientWidth),
        h: Math.max(240, el.clientHeight),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Tamaño base del lienzo de exportación (100% = encaja grande en el panel central sin encogerse por el escritorio)
  const baseScaleByH = (viewportSize.h * 0.91) / preset.height;
  const baseScaleByW = (viewportSize.w * 0.91) / preset.width;
  const baseBoardScale = Math.max(0.18, Math.min(baseScaleByH, baseScaleByW));
  const boardPxW = Math.round(preset.width * baseBoardScale * zoom);
  const boardPxH = Math.round(preset.height * baseBoardScale * zoom);
  const stagePxW = Math.round(boardPxW * (1 + pasteboardPad.x * 2));
  const stagePxH = Math.round(boardPxH * (1 + pasteboardPad.y * 2));

  // Zoom exacto para ver todo el escritorio completo de un vistazo
  const deskFitZoom = Number(
    Math.max(
      0.22,
      Math.min(
        (viewportSize.w * 0.95) / (fullStageW * baseBoardScale),
        (viewportSize.h * 0.94) / (fullStageH * baseBoardScale)
      )
    ).toFixed(2)
  );
  const isShowingFullDesk = Math.abs(zoom - deskFitZoom) < 0.04;

  const centerBoardScroll = useCallback(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    scroller.scrollLeft = Math.max(0, (scroller.scrollWidth - scroller.clientWidth) / 2);
    scroller.scrollTop = Math.max(0, (scroller.scrollHeight - scroller.clientHeight) / 2);
  }, []);

  // Centrar automáticamente en la estructura al cargar, cambiar de formato o cambiar zoom
  useEffect(() => {
    const raf = requestAnimationFrame(centerBoardScroll);
    return () => cancelAnimationFrame(raf);
  }, [recipe.platform, zoom, viewportSize.w, viewportSize.h, centerBoardScroll]);

  // Precargar todas las imágenes usadas en el diseño
  useEffect(() => {
    let alive = true;
    preloadRecipeImages(recipe).then(() => {
      if (alive) setImageTick((t) => t + 1);
    });
    return () => {
      alive = false;
    };
  }, [recipe.elements, recipe.maskGroups]);

  // Dibujar canvas con resolución nítida acorde al tamaño real del lienzo (limitado para fluidez)
  const renderScale = Math.min(0.68, Math.max(0.36, 2300 / Math.max(fullStageW, fullStageH)));
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    renderDesignToCanvas(canvas, recipe, {
      scale: renderScale,
      client,
      logoImage,
      animTimeSec,
      pasteboardPad,
    });
  }, [recipe, client, logoImage, imageTick, animTimeSec, renderScale, pasteboardPad.x, pasteboardPad.y]);

  // Manejar arrastre / redimensión / rotación con window listeners
  useEffect(() => {
    if (!drag) return;

    const handleMove = (e: globalThis.PointerEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;

      if (drag.kind === 'move') {
        const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
        const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;

        // Guías inteligentes magnéticas (snap al centro, márgenes y otros elementos)
        let snapDx = dxPct;
        let snapDy = dyPct;
        let guideV: number | null = null;
        let guideH: number | null = null;
        const primaryId = Object.keys(drag.initialPositions)[0];
        const primaryEl = recipe.elements.find((item) => item.id === primaryId);
        const primaryInit = primaryId ? drag.initialPositions[primaryId] : null;
        if (primaryEl && primaryInit && Object.keys(drag.initialPositions).length === 1) {
          const rawX = primaryInit.x + dxPct;
          const rawY = primaryInit.y + dyPct;
          const centerX = rawX + primaryEl.w / 2;
          const centerY = rawY + primaryEl.h / 2;
          const thresh = 1.6;

          const vTargets = [50, 8, 92];
          const hTargets = [50, 8, 92];
          for (const other of recipe.elements) {
            if (other.id === primaryId || !other.visible) continue;
            vTargets.push(other.x + other.w / 2);
            hTargets.push(other.y + other.h / 2);
          }

          for (const target of vTargets) {
            if (Math.abs(centerX - target) < thresh) {
              snapDx = target - primaryEl.w / 2 - primaryInit.x;
              guideV = target;
              break;
            }
          }
          for (const target of hTargets) {
            if (Math.abs(centerY - target) < thresh) {
              snapDy = target - primaryEl.h / 2 - primaryInit.y;
              guideH = target;
              break;
            }
          }
        }
        setSnapGuides({ v: guideV, h: guideH });

        onUpdateElements(
          (els) =>
            els.map((el) => {
              const init = drag.initialPositions[el.id];
              if (!init || el.locked) return el;
              return {
                ...el,
                x: Number((init.x + snapDx).toFixed(2)),
                y: Number((init.y + snapDy).toFixed(2)),
              };
            }),
          false
        );
      } else if (drag.kind === 'resize') {
        const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
        const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
        const { x, y, w, h } = drag.startBox;
        let nx = x;
        let ny = y;
        let nw = w;
        let nh = h;

        if (drag.handle.includes('e')) nw = Math.max(4, w + dxPct);
        if (drag.handle.includes('s')) nh = Math.max(2, h + dyPct);
        if (drag.handle.includes('w')) {
          const clamped = Math.min(w - 4, dxPct);
          nx = x + clamped;
          nw = w - clamped;
        }
        if (drag.handle.includes('n')) {
          const clamped = Math.min(h - 2, dyPct);
          ny = y + clamped;
          nh = h - clamped;
        }

        onUpdateElements(
          (els) =>
            els.map((el) =>
              el.id === drag.elementId
                ? {
                    ...el,
                    x: Number(nx.toFixed(2)),
                    y: Number(ny.toFixed(2)),
                    w: Number(nw.toFixed(2)),
                    h: Number(nh.toFixed(2)),
                  }
                : el
            ),
          false
        );
      } else if (drag.kind === 'rotate') {
        const curAngle = Math.atan2(
          e.clientY - drag.centerClientY,
          e.clientX - drag.centerClientX
        );
        const deltaDeg = ((curAngle - drag.startAngle) * 180) / Math.PI;
        let nextRot = Math.round(drag.initialRotation + deltaDeg);
        // Pequeño snap a 0, 90, -90, 180 si está cerca
        for (const snap of [-180, -90, 0, 90, 180]) {
          if (Math.abs(nextRot - snap) < 4) nextRot = snap;
        }
        onUpdateElements(
          (els) =>
            els.map((el) => (el.id === drag.elementId ? { ...el, rotation: nextRot } : el)),
          false
        );
      } else if (drag.kind === 'marquee') {
        const nextDrag: DragState = {
          ...drag,
          currentClientX: e.clientX,
          currentClientY: e.clientY,
        };
        setDrag(nextDrag);

        // Solo seleccionar si arrastró al menos 4px (no en un simple clic)
        const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
        if (dist >= 4) {
          const left = Math.min(drag.startClientX, e.clientX);
          const right = Math.max(drag.startClientX, e.clientX);
          const top = Math.min(drag.startClientY, e.clientY);
          const bottom = Math.max(drag.startClientY, e.clientY);

          const hits: string[] = [];
          for (const el of recipe.elements) {
            if (!el.visible || el.locked) continue;
            const elLeft = rect.left + (el.x / 100) * rect.width;
            const elTop = rect.top + (el.y / 100) * rect.height;
            const elRight = elLeft + (el.w / 100) * rect.width;
            const elBottom = elTop + (el.h / 100) * rect.height;
            const intersects =
              elLeft < right && elRight > left && elTop < bottom && elBottom > top;
            if (intersects) hits.push(el.id);
          }

          if (drag.additive) {
            onSelect(Array.from(new Set([...drag.baseSelection, ...hits])));
          } else {
            onSelect(hits);
          }
        }
      }
    };

    const handleUp = () => {
      if (drag.kind === 'marquee') {
        const dist = Math.hypot(
          drag.currentClientX - drag.startClientX,
          drag.currentClientY - drag.startClientY
        );
        if (dist >= 4) {
          justMarqueedRef.current = true;
          setTimeout(() => {
            justMarqueedRef.current = false;
          }, 80);
          if (marqueeToolActive) setMarqueeToolActive(false);
        }
        setDrag(null);
        return;
      }
      setDrag(null);
      setSnapGuides({ v: null, h: null });
      onUpdateElements((els) => els, true);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [drag, onUpdateElements, onSelect, recipe.elements, marqueeToolActive]);

  const startMarquee = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    // No iniciar recuadro si tocó un botón de la barra flotante
    if ((e.target as HTMLElement).closest('button, textarea, input')) return;
    // No interceptar clicks sobre las barras de scroll del escritorio
    const scroller = scrollRef.current;
    if (scroller && scroller.contains(e.target as Node)) {
      const sr = scroller.getBoundingClientRect();
      if (e.clientX >= sr.left + scroller.clientWidth || e.clientY >= sr.top + scroller.clientHeight) {
        return;
      }
    }
    setEditingTextId(null);
    setDrag({
      kind: 'marquee',
      startClientX: e.clientX,
      startClientY: e.clientY,
      currentClientX: e.clientX,
      currentClientY: e.clientY,
      additive: e.shiftKey,
      baseSelection: selectedIds,
    });
  };

  const startMove = (e: PointerEvent<HTMLDivElement>, el: CanvasElement) => {
    if (marqueeToolActive || e.altKey) {
      // Permitir pintar un recuadro de selección incluso encima de fotos de fondo
      startMarquee(e);
      return;
    }
    e.stopPropagation();
    if (el.locked) return;
    if (editingTextId === el.id) return;

    const multi = e.shiftKey || e.ctrlKey || e.metaKey;
    let nextSelection = selectedIds;
    if (multi) {
      nextSelection = selectedIds.includes(el.id)
        ? selectedIds.filter((id) => id !== el.id)
        : [...selectedIds, el.id];
      onSelect(nextSelection);
      return;
    } else if (!selectedIds.includes(el.id)) {
      nextSelection = [el.id];
      onSelect(nextSelection);
    }

    const initialPositions: Record<string, { x: number; y: number }> = {};
    for (const item of recipe.elements) {
      if (nextSelection.includes(item.id)) {
        initialPositions[item.id] = { x: item.x, y: item.y };
      }
    }

    setDrag({
      kind: 'move',
      startClientX: e.clientX,
      startClientY: e.clientY,
      initialPositions,
    });
  };

  const startResize = (
    e: PointerEvent<HTMLButtonElement>,
    el: CanvasElement,
    handle: 'nw' | 'ne' | 'sw' | 'se'
  ) => {
    e.stopPropagation();
    setDrag({
      kind: 'resize',
      handle,
      elementId: el.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startBox: { x: el.x, y: el.y, w: el.w, h: el.h },
    });
  };

  const startRotate = (e: PointerEvent<HTMLButtonElement>, el: CanvasElement) => {
    e.stopPropagation();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + ((el.x + el.w / 2) / 100) * rect.width;
    const cy = rect.top + ((el.y + el.h / 2) / 100) * rect.height;
    setDrag({
      kind: 'rotate',
      elementId: el.id,
      centerClientX: cx,
      centerClientY: cy,
      startAngle: Math.atan2(e.clientY - cy, e.clientX - cx),
      initialRotation: el.rotation || 0,
    });
  };

  const handleCanvasBgClick = (e: MouseEvent<HTMLDivElement>) => {
    if (justMarqueedRef.current) return;
    if (e.target === e.currentTarget || e.target === canvasRef.current) {
      onSelect([]);
      setEditingTextId(null);
    }
  };

  const selectedElements = recipe.elements.filter((e) => selectedIds.includes(e.id));
  const maskableSelectedCount = selectedElements.filter(
    (e) => e.type === 'shape' || e.type === 'text' || e.type === 'sticker'
  ).length;
  const editingEl = editingTextId
    ? recipe.elements.find((e) => e.id === editingTextId && e.type === 'text')
    : null;

  // Caja del grupo cuando hay 2+ elementos seleccionados
  const groupBounds =
    selectedElements.length >= 2
      ? selectedElements.reduce(
          (acc, el) => ({
            minX: Math.min(acc.minX, el.x),
            minY: Math.min(acc.minY, el.y),
            maxX: Math.max(acc.maxX, el.x + el.w),
            maxY: Math.max(acc.maxY, el.y + el.h),
          }),
          { minX: 100, minY: 100, maxX: 0, maxY: 0 }
        )
      : null;

  // Coordenadas del recuadro de selección (estilo Windows) relativas al wrapper
  const marqueeRect = (() => {
    if (drag?.kind !== 'marquee' || !wrapperRef.current) return null;
    const dist = Math.hypot(
      drag.currentClientX - drag.startClientX,
      drag.currentClientY - drag.startClientY
    );
    if (dist < 4) return null;
    const wr = wrapperRef.current.getBoundingClientRect();
    return {
      left: Math.min(drag.startClientX, drag.currentClientX) - wr.left,
      top: Math.min(drag.startClientY, drag.currentClientY) - wr.top,
      width: Math.abs(drag.currentClientX - drag.startClientX),
      height: Math.abs(drag.currentClientY - drag.startClientY),
    };
  })();

  return (
    <div
      ref={wrapperRef}
      onPointerDown={startMarquee}
      onClick={handleCanvasBgClick}
      className={`relative flex h-full w-full flex-col items-center justify-center ${
        marqueeToolActive ? 'cursor-crosshair' : ''
      }`}
    >
      {/* Barra flotante de acciones rápidas (selección, zoom, copiar, pegar, orden) */}
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-center gap-1 rounded-full border border-[#1F1A17]/12 bg-[#FFFBF5] px-2.5 py-1.5 shadow-md">
        <button
          type="button"
          onClick={() => setMarqueeToolActive((v) => !v)}
          title="Pintar / seleccionar varios elementos (también podés arrastrar en el espacio vacío o con Alt)"
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
            marqueeToolActive
              ? 'bg-[#2558FF] text-[#FFFBF5]'
              : 'text-[#1F1A17] hover:bg-[#F7EFE3]'
          }`}
        >
          <BoxSelect className="h-3.5 w-3.5" />
          <span>{marqueeToolActive ? 'Arrastrá...' : 'Seleccionar área'}</span>
        </button>

        <div className="h-4 w-px bg-[#1F1A17]/12" />
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.max(0.25, z - 0.15).toFixed(2)))}
          title="Alejar para ver más escritorio"
          className="rounded-full p-1 text-[#1F1A17] hover:bg-[#F7EFE3]"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setZoom(1);
            requestAnimationFrame(centerBoardScroll);
          }}
          title="Centrar y ajustar lienzo al 100%"
          className="min-w-[42px] rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#1F1A17] hover:bg-[#F7EFE3]"
        >
          {Math.round(zoom * 100)}%
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Number(Math.min(2, z + 0.15).toFixed(2)))}
          title="Acercar lienzo"
          className="rounded-full p-1 text-[#1F1A17] hover:bg-[#F7EFE3]"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            const next = isShowingFullDesk ? 1 : deskFitZoom;
            setZoom(next);
            requestAnimationFrame(centerBoardScroll);
          }}
          title={isShowingFullDesk ? 'Volver a vista grande del lienzo' : 'Ver todo el escritorio completo'}
          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold transition ${
            isShowingFullDesk
              ? 'bg-[#1F1A17] text-[#FFFBF5]'
              : 'text-[#5C5047] hover:bg-[#F7EFE3] hover:text-[#1F1A17]'
          }`}
        >
          <Maximize2 className="h-3 w-3" />
          <span>{isShowingFullDesk ? 'Lienzo' : 'Escritorio'}</span>
        </button>

        {onPasteElements && clipboardCount > 0 && (
          <button
            type="button"
            onClick={onPasteElements}
            title={`Pegar ${clipboardCount} elemento(s) (Ctrl+V)`}
            className="inline-flex items-center gap-1 rounded-full bg-[#E8FBF2] px-2.5 py-1 text-[11px] font-bold text-[#0F7A4D] hover:bg-[#14A86B] hover:text-[#FFFBF5]"
          >
            <ClipboardPaste className="h-3.5 w-3.5" />
            <span>Pegar ({clipboardCount})</span>
          </button>
        )}

        {selectedElements.length > 0 && (
          <>
            <div className="h-4 w-px bg-[#1F1A17]/12" />
            <span className="px-1.5 text-[11px] font-bold text-[#5C5047]">
              {selectedElements.length === 1
                ? selectedElements[0].name
                : `${selectedElements.length} seleccionados`}
            </span>
            <button
              type="button"
              onClick={onBringToFront}
              title="Traer al frente"
              className="rounded-full p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3]"
            >
              <ArrowUpToLine className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onSendToBack}
              title="Enviar al fondo"
              className="rounded-full p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3]"
            >
              <ArrowDownToLine className="h-3.5 w-3.5" />
            </button>
            {onCopySelected && (
              <button
                type="button"
                onClick={onCopySelected}
                title="Copiar selección (Ctrl+C)"
                className="rounded-full p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3]"
              >
                <ClipboardCopy className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={onDuplicateSelected}
              title="Duplicar exacto (Ctrl+D)"
              className="rounded-full p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3]"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            {maskableSelectedCount >= 2 && onAssignSharedMask && (
              <button
                type="button"
                onClick={onAssignSharedMask}
                className="inline-flex items-center gap-1 rounded-full bg-[#2558FF] px-2.5 py-1 text-[11px] font-bold text-[#FFFBF5] hover:bg-[#1b46d9]"
              >
                <ImageIcon className="h-3 w-3" />
                <span>Imagen en selección</span>
              </button>
            )}
            <button
              type="button"
              onClick={onDeleteSelected}
              title="Eliminar (Supr)"
              className="rounded-full p-1.5 text-[#B92E10] hover:bg-[#FFEBE6]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Contenedor desplazable: el lienzo central se mantiene GRANDE y el escritorio ampliado queda a los costados con scroll */}
      <div
        ref={scrollRef}
        onClick={handleCanvasBgClick}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY > 0 ? -0.1 : 0.1;
            setZoom((z) => Number(Math.max(0.25, Math.min(2, z + delta)).toFixed(2)));
          }
        }}
        className="relative flex min-h-0 w-full flex-1 overflow-auto rounded-2xl studio-scroll"
      >
        <div
          onClick={handleCanvasBgClick}
          style={{
            width: `${stagePxW}px`,
            height: `${stagePxH}px`,
          }}
          className="relative m-auto shrink-0 select-none overflow-hidden rounded-2xl"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
          />

        {/* Marco lógico del área de exportación (0..100%) */}
        <div
          ref={containerRef}
          onClick={handleCanvasBgClick}
          style={{
            left: `${boardLeftPct}%`,
            top: `${boardTopPct}%`,
            width: `${boardWidthPct}%`,
            height: `${boardHeightPct}%`,
          }}
          className="absolute overflow-visible"
        >
          {/* Etiqueta discreta del borde de exportación */}
          <span className="pointer-events-none -top-5 left-0 absolute rounded-full bg-[#1F1A17]/75 px-2 py-0.5 font-mono text-[9px] font-medium text-[#FFFBF5]">
            Área de exportación ({preset.width}×{preset.height})
          </span>

          {/* Contorno del grupo cuando hay varios elementos seleccionados */}
          {groupBounds && (
            <div
              style={{
                left: `${groupBounds.minX}%`,
                top: `${groupBounds.minY}%`,
                width: `${groupBounds.maxX - groupBounds.minX}%`,
                height: `${groupBounds.maxY - groupBounds.minY}%`,
              }}
              className="pointer-events-none absolute z-10 rounded-lg border-2 border-dashed border-[#2558FF]/75 bg-[#2558FF]/5"
            />
          )}
          {/* Guías inteligentes magnéticas */}
          {snapGuides.v !== null && (
            <div
              style={{ left: `${snapGuides.v}%` }}
              className="pointer-events-none absolute bottom-0 top-0 z-40 w-[1.5px] bg-[#E84D8A] shadow-[0_0_6px_rgba(232,77,138,0.65)]"
            />
          )}
          {snapGuides.h !== null && (
            <div
              style={{ top: `${snapGuides.h}%` }}
              className="pointer-events-none absolute left-0 right-0 z-40 h-[1.5px] bg-[#E84D8A] shadow-[0_0_6px_rgba(232,77,138,0.65)]"
            />
          )}
          {recipe.elements.map((el) => {
            if (!el.visible) return null;
            const isSelected = selectedIds.includes(el.id);
            const showHandles = isSelected && selectedIds.length === 1 && !el.locked;
            const isOutside =
              el.x + el.w <= 0 || el.x >= 100 || el.y + el.h <= 0 || el.y >= 100;

            return (
              <div
                key={el.id}
                onPointerDown={(e) => startMove(e, el)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  if (el.type === 'text' && !el.locked) {
                    setEditingTextId(el.id);
                  }
                }}
                style={{
                  left: `${el.x}%`,
                  top: `${el.y}%`,
                  width: `${el.w}%`,
                  height: `${el.h}%`,
                  transform: `rotate(${el.rotation || 0}deg)`,
                  transformOrigin: 'center center',
                }}
                className={`absolute ${
                  el.locked
                    ? 'cursor-default'
                    : drag?.kind === 'move' && isSelected
                      ? 'cursor-grabbing'
                      : 'cursor-move'
                } ${
                  isSelected
                    ? 'ring-2 ring-[#2558FF] ring-offset-0'
                    : isOutside
                      ? 'ring-1 ring-[#1F1A17]/30 ring-dashed hover:ring-[#2558FF]/70'
                      : 'hover:ring-1 hover:ring-[#2558FF]/60 hover:ring-dashed'
                }`}
              >
                {/* Handles de redimensión */}
                {showHandles && (
                  <>
                    {(
                      [
                        ['nw', '-left-1.5 -top-1.5 cursor-nwse-resize'],
                        ['ne', '-right-1.5 -top-1.5 cursor-nesw-resize'],
                        ['sw', '-left-1.5 -bottom-1.5 cursor-nesw-resize'],
                        ['se', '-right-1.5 -bottom-1.5 cursor-nwse-resize'],
                      ] as const
                    ).map(([handle, posClass]) => (
                      <button
                        key={handle}
                        type="button"
                        onPointerDown={(e) => startResize(e, el, handle)}
                        aria-label={`Escalar ${handle}`}
                        className={`absolute h-3 w-3 rounded-full border-2 border-[#2558FF] bg-[#FFFBF5] shadow-sm ${posClass}`}
                      />
                    ))}

                    <button
                      type="button"
                      onPointerDown={(e) => startRotate(e, el)}
                      title="Rotar elemento"
                      className="absolute -top-8 left-1/2 flex h-5 w-5 -translate-x-1/2 cursor-grab items-center justify-center rounded-full border border-[#2558FF] bg-[#FFFBF5] text-[#2558FF] shadow-sm hover:bg-[#2558FF] hover:text-[#FFFBF5]"
                    >
                      <RotateCw className="h-2.5 w-2.5" />
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {/* Editor rápido en línea al hacer doble clic en un texto */}
          {editingEl && editingEl.type === 'text' && (
            <textarea
              autoFocus
              value={editingEl.text}
              onChange={(e) => onEditTextInline?.(editingEl.id, e.target.value)}
              onBlur={() => setEditingTextId(null)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setEditingTextId(null);
              }}
              style={{
                left: `${editingEl.x}%`,
                top: `${editingEl.y}%`,
                width: `${Math.max(25, editingEl.w)}%`,
                height: `${Math.max(12, editingEl.h)}%`,
              }}
              className="absolute z-30 resize-none rounded-xl border-2 border-[#2558FF] bg-[#FFFBF5]/95 p-2 text-sm font-bold text-[#1F1A17] shadow-xl outline-none"
            />
          )}
        </div>
        </div>
      </div>

      {/* Recuadro de selección múltiple tipo Windows */}
      {marqueeRect && (
        <div
          style={{
            left: `${marqueeRect.left}px`,
            top: `${marqueeRect.top}px`,
            width: `${marqueeRect.width}px`,
            height: `${marqueeRect.height}px`,
          }}
          className="pointer-events-none absolute z-50 rounded-[4px] border-[1.5px] border-[#2558FF] bg-[#2558FF]/15 shadow-[0_0_0_1px_rgba(255,255,255,0.55)]"
        />
      )}
    </div>
  );
}
