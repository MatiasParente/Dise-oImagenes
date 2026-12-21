import { MouseEvent, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Eraser, Paintbrush, Pipette, RotateCcw, Undo2, Wand2, X } from 'lucide-react';
import { RemoveBgColor, removeBackgroundClient } from '../lib/imageTools';

interface RemoveBgModalProps {
  open: boolean;
  src: string;
  originalSrc?: string;
  onClose: () => void;
  onApply: (dataUrl: string) => void;
}

type ToolMode = 'magic_wand' | 'eyedropper' | 'erase_brush' | 'restore_brush';

export function RemoveBgModal({
  open,
  src,
  originalSrc,
  onClose,
  onApply,
}: RemoveBgModalProps) {
  const baseSrc = originalSrc || src;
  const [detectMode, setDetectMode] = useState<'edges' | 'color' | 'light' | 'dark' | 'manual'>('edges');
  const [tool, setTool] = useState<ToolMode>('magic_wand');
  const [tolerance, setTolerance] = useState(32);
  const [feather, setFeather] = useState(12);
  const [contiguous, setContiguous] = useState(true);
  const [brushSize, setBrushSize] = useState(28);
  const [sampleColors, setSampleColors] = useState<RemoveBgColor[]>([]);

  const [baseAutoUrl, setBaseAutoUrl] = useState(src);
  const [finalPreviewUrl, setFinalPreviewUrl] = useState(src);
  const [processing, setProcessing] = useState(false);

  // Canvas de visualización + mapa de pincel manual (blanco=normal, rojo=borrar, verde=restaurar)
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const hoverOverlayRef = useRef<HTMLCanvasElement | null>(null);
  const brushMapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const brushHistoryRef = useRef<ImageData[]>([]);
  const origImgRef = useRef<HTMLImageElement | null>(null);
  const autoImgRef = useRef<HTMLImageElement | null>(null);
  const smallWandBufRef = useRef<{ w: number; h: number; data: Uint8ClampedArray } | null>(null);
  const wandRafRef = useRef<number>(0);
  const paintingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [imgDims, setImgDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [strokeCount, setStrokeCount] = useState(0);
  const [cursorUi, setCursorUi] = useState<{ x: number; y: number; pxDiameter: number } | null>(null);

  // Cargar imagen original en caché al abrir
  useEffect(() => {
    if (!open || !baseSrc) return;
    setSampleColors([]);
    setStrokeCount(0);
    brushHistoryRef.current = [];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      origImgRef.current = img;
      setImgDims({ w, h });
      const map = document.createElement('canvas');
      map.width = w;
      map.height = h;
      brushMapCanvasRef.current = map;

      // Buffer liviano para previsualizar el contorno de la varita mágica al pasar el mouse
      const swScale = Math.min(1, 180 / Math.max(w, h));
      const sw = Math.max(1, Math.round(w * swScale));
      const sh = Math.max(1, Math.round(h * swScale));
      const sc = document.createElement('canvas');
      sc.width = sw;
      sc.height = sh;
      const sctx = sc.getContext('2d', { willReadFrequently: true });
      if (sctx) {
        sctx.drawImage(img, 0, 0, sw, sh);
        smallWandBufRef.current = {
          w: sw,
          h: sh,
          data: sctx.getImageData(0, 0, sw, sh).data,
        };
      }
    };
    img.src = baseSrc;
  }, [open, baseSrc]);

  // Recomponer imagen final mezclando el resultado automático + trazos manuales del pincel
  const compositePreview = useCallback(() => {
    const canvas = displayCanvasRef.current;
    const autoImg = autoImgRef.current;
    const origImg = origImgRef.current;
    const brushMap = brushMapCanvasRef.current;
    if (!canvas || !autoImg || !origImg || imgDims.w === 0) return;

    canvas.width = imgDims.w;
    canvas.height = imgDims.h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, imgDims.w, imgDims.h);
    ctx.drawImage(autoImg, 0, 0, imgDims.w, imgDims.h);

    if (brushMap && strokeCount > 0) {
      const outData = ctx.getImageData(0, 0, imgDims.w, imgDims.h);
      const mapCtx = brushMap.getContext('2d');
      const tmpOrig = document.createElement('canvas');
      tmpOrig.width = imgDims.w;
      tmpOrig.height = imgDims.h;
      const octx = tmpOrig.getContext('2d');
      if (mapCtx && octx) {
        octx.drawImage(origImg, 0, 0, imgDims.w, imgDims.h);
        const origData = octx.getImageData(0, 0, imgDims.w, imgDims.h).data;
        const mapData = mapCtx.getImageData(0, 0, imgDims.w, imgDims.h).data;
        const out = outData.data;
        for (let i = 0; i < mapData.length; i += 4) {
          if (mapData[i + 3] < 10) continue;
          // Rojo (erase) vs Verde (restore)
          if (mapData[i] > mapData[i + 1]) {
            const strength = mapData[i + 3] / 255;
            out[i + 3] = Math.round(out[i + 3] * (1 - strength));
          } else {
            const strength = mapData[i + 3] / 255;
            out[i] = origData[i];
            out[i + 1] = origData[i + 1];
            out[i + 2] = origData[i + 2];
            out[i + 3] = Math.round(out[i + 3] + (origData[i + 3] - out[i + 3]) * strength);
          }
        }
        ctx.putImageData(outData, 0, 0);
      }
    }
    setFinalPreviewUrl(canvas.toDataURL('image/png'));
  }, [imgDims, strokeCount]);

  // Ejecutar detección automática + múltiples colores
  useEffect(() => {
    if (!open || !baseSrc) return;
    let alive = true;
    const timer = setTimeout(async () => {
      setProcessing(true);
      try {
        const res = await removeBackgroundClient(
          baseSrc,
          {
            mode: detectMode,
            tolerance,
            feather,
            contiguous,
            sampleColors,
          },
          1000
        );
        if (!alive) return;
        setBaseAutoUrl(res);
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (!alive) return;
          autoImgRef.current = img;
          compositePreview();
        };
        img.src = res;
      } finally {
        if (alive) setProcessing(false);
      }
    }, 100);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [open, baseSrc, detectMode, tolerance, feather, contiguous, sampleColors, compositePreview]);

  useEffect(() => {
    compositePreview();
  }, [compositePreview, baseAutoUrl, strokeCount]);

  const getCanvasPoint = (e: PointerEvent<HTMLCanvasElement> | MouseEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const paintStroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const map = brushMapCanvasRef.current;
    if (!map) return;
    const ctx = map.getContext('2d');
    if (!ctx) return;

    const scaledBrush = Math.max(4, brushSize * (map.width / 500));
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = tool === 'erase_brush' ? 'rgba(255, 0, 0, 1)' : 'rgba(0, 200, 80, 1)';
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = scaledBrush;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.restore();
  };

  const runMagicWandAt = (pt: { x: number; y: number }) => {
    const orig = origImgRef.current;
    const map = brushMapCanvasRef.current;
    if (!orig || !map || imgDims.w === 0) return;

    const w = imgDims.w;
    const h = imgDims.h;
    const mctx = map.getContext('2d');
    if (!mctx) return;

    // Guardar estado para Deshacer
    brushHistoryRef.current = [
      ...brushHistoryRef.current.slice(-15),
      mctx.getImageData(0, 0, w, h),
    ];

    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    const tctx = tmp.getContext('2d', { willReadFrequently: true });
    if (!tctx) return;
    tctx.drawImage(orig, 0, 0, w, h);
    const data = tctx.getImageData(0, 0, w, h).data;

    const sx = Math.min(w - 1, Math.max(0, Math.round(pt.x)));
    const sy = Math.min(h - 1, Math.max(0, Math.round(pt.y)));
    const seedIdx = (sy * w + sx) * 4;
    const sr = data[seedIdx];
    const sg = data[seedIdx + 1];
    const sb = data[seedIdx + 2];

    const tol = tolerance;
    const fth = Math.max(1, feather);
    const maxDist = tol + fth;

    const distAt = (idx: number) => {
      const dr = data[idx] - sr;
      const dg = data[idx + 1] - sg;
      const db = data[idx + 2] - sb;
      return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
    };

    const mapImg = mctx.getImageData(0, 0, w, h);
    const md = mapImg.data;
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);
    let head = 0;
    let tail = 0;
    const startP = sy * w + sx;
    visited[startP] = 1;
    queue[tail++] = startP;

    while (head < tail) {
      const p = queue[head++];
      const idx = p * 4;
      const d = distAt(idx);
      const strength = d <= tol ? 1 : Math.max(0, 1 - (d - tol) / fth);
      if (strength > 0) {
        md[idx] = 255;
        md[idx + 1] = 0;
        md[idx + 2] = 0;
        md[idx + 3] = Math.max(md[idx + 3], Math.round(strength * 255));
      }

      const x = p % w;
      const y = (p - x) / w;
      const neighbors = [
        x > 0 ? p - 1 : -1,
        x < w - 1 ? p + 1 : -1,
        y > 0 ? p - w : -1,
        y < h - 1 ? p + w : -1,
      ];
      for (const np of neighbors) {
        if (np >= 0 && !visited[np] && distAt(np * 4) <= maxDist) {
          visited[np] = 1;
          queue[tail++] = np;
        }
      }
    }

    mctx.putImageData(mapImg, 0, 0);
    setStrokeCount((c) => c + 1);
  };

  const handleCanvasPointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    if (!pt) return;

    if (tool === 'magic_wand') {
      runMagicWandAt(pt);
      return;
    }

    if (tool === 'eyedropper') {
      const orig = origImgRef.current;
      if (!orig) return;
      const tmp = document.createElement('canvas');
      tmp.width = imgDims.w;
      tmp.height = imgDims.h;
      const ctx = tmp.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(orig, 0, 0, imgDims.w, imgDims.h);
      const px = Math.min(imgDims.w - 1, Math.max(0, Math.round(pt.x)));
      const py = Math.min(imgDims.h - 1, Math.max(0, Math.round(pt.y)));
      const d = ctx.getImageData(px, py, 1, 1).data;
      const newColor: RemoveBgColor = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        r: d[0],
        g: d[1],
        b: d[2],
      };
      setSampleColors((prev) => [...prev, newColor]);
      if (detectMode === 'manual' || detectMode === 'light' || detectMode === 'dark') {
        setDetectMode('color');
      }
      return;
    }

    // Guardar historial antes de pintar un trazo manual
    const map = brushMapCanvasRef.current;
    if (map) {
      const mctx = map.getContext('2d');
      if (mctx) {
        brushHistoryRef.current = [
          ...brushHistoryRef.current.slice(-15),
          mctx.getImageData(0, 0, map.width, map.height),
        ];
      }
    }

    paintingRef.current = true;
    lastPtRef.current = pt;
    paintStroke(pt, pt);
    setStrokeCount((c) => c + 1);
  };

  const clearHoverOverlay = useCallback(() => {
    const ov = hoverOverlayRef.current;
    if (!ov) return;
    const octx = ov.getContext('2d');
    if (octx) octx.clearRect(0, 0, ov.width, ov.height);
  }, []);

  const previewMagicWandAt = useCallback(
    (pt: { x: number; y: number }) => {
      const ov = hoverOverlayRef.current;
      const buf = smallWandBufRef.current;
      if (!ov || !buf || imgDims.w === 0) return;

      const { w, h, data } = buf;
      if (ov.width !== w || ov.height !== h) {
        ov.width = w;
        ov.height = h;
      }
      const octx = ov.getContext('2d');
      if (!octx) return;

      const sx = Math.min(w - 1, Math.max(0, Math.round((pt.x / imgDims.w) * w)));
      const sy = Math.min(h - 1, Math.max(0, Math.round((pt.y / imgDims.h) * h)));
      const seedIdx = (sy * w + sx) * 4;
      const sr = data[seedIdx];
      const sg = data[seedIdx + 1];
      const sb = data[seedIdx + 2];
      const maxDist = tolerance + Math.max(1, feather);

      const distAt = (idx: number) => {
        const dr = data[idx] - sr;
        const dg = data[idx + 1] - sg;
        const db = data[idx + 2] - sb;
        return Math.sqrt(dr * dr * 0.299 + dg * dg * 0.587 + db * db * 0.114);
      };

      const mask = new Uint8Array(w * h);
      const queue = new Int32Array(w * h);
      let head = 0;
      let tail = 0;
      const startP = sy * w + sx;
      mask[startP] = 1;
      queue[tail++] = startP;

      while (head < tail) {
        const p = queue[head++];
        const x = p % w;
        const y = (p - x) / w;
        const nbs = [
          x > 0 ? p - 1 : -1,
          x < w - 1 ? p + 1 : -1,
          y > 0 ? p - w : -1,
          y < h - 1 ? p + w : -1,
        ];
        for (const np of nbs) {
          if (np >= 0 && !mask[np] && distAt(np * 4) <= maxDist) {
            mask[np] = 1;
            queue[tail++] = np;
          }
        }
      }

      const out = octx.createImageData(w, h);
      const od = out.data;
      for (let p = 0; p < w * h; p++) {
        if (!mask[p]) continue;
        const x = p % w;
        const y = (p - x) / w;
        const isEdge =
          x === 0 ||
          x === w - 1 ||
          y === 0 ||
          y === h - 1 ||
          !mask[p - 1] ||
          !mask[p + 1] ||
          !mask[p - w] ||
          !mask[p + w];
        const idx = p * 4;
        if (isEdge) {
          // Contorno brillante magenta/blanco para ver exactamente la superficie a borrar
          od[idx] = 232;
          od[idx + 1] = 77;
          od[idx + 2] = 138;
          od[idx + 3] = 245;
        } else {
          od[idx] = 232;
          od[idx + 1] = 77;
          od[idx + 2] = 138;
          od[idx + 3] = 88;
        }
      }
      octx.putImageData(out, 0, 0);
    },
    [imgDims.w, imgDims.h, tolerance, feather]
  );

  const handleCanvasPointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    const pt = getCanvasPoint(e);
    if (!canvas || !pt) return;

    const rect = canvas.getBoundingClientRect();
    const displayScale = rect.width / Math.max(1, canvas.width);
    const scaledBrush = Math.max(4, brushSize * (canvas.width / 500));
    const pxDiameter = Math.max(6, scaledBrush * displayScale);

    setCursorUi({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pxDiameter,
    });

    if (tool === 'magic_wand') {
      cancelAnimationFrame(wandRafRef.current);
      wandRafRef.current = requestAnimationFrame(() => previewMagicWandAt(pt));
      return;
    }

    clearHoverOverlay();
    if (!paintingRef.current || !lastPtRef.current || tool === 'eyedropper') return;
    paintStroke(lastPtRef.current, pt);
    lastPtRef.current = pt;
    compositePreview();
  };

  const handleCanvasPointerLeave = () => {
    setCursorUi(null);
    clearHoverOverlay();
    handleCanvasPointerUp();
  };

  const handleCanvasPointerUp = () => {
    if (!paintingRef.current) return;
    paintingRef.current = false;
    lastPtRef.current = null;
    compositePreview();
  };

  const handleUndoBrush = () => {
    const map = brushMapCanvasRef.current;
    const prev = brushHistoryRef.current.pop();
    if (!map || !prev) return;
    const mctx = map.getContext('2d');
    if (!mctx) return;
    mctx.putImageData(prev, 0, 0);
    setStrokeCount((c) => Math.max(0, c - 1));
    compositePreview();
  };

  const handleClearBrushes = () => {
    const map = brushMapCanvasRef.current;
    if (!map) return;
    const mctx = map.getContext('2d');
    if (!mctx) return;
    mctx.clearRect(0, 0, map.width, map.height);
    brushHistoryRef.current = [];
    setStrokeCount(0);
    compositePreview();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[92vh] w-full max-w-4xl gap-5 overflow-y-auto rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl md:grid-cols-12"
          >
            {/* Lienzo interactivo */}
            <div className="flex flex-col md:col-span-7">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFEBE6] text-[#FF5A36]">
                    <Eraser className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[#1F1A17]">
                      Quitar fondo inteligente y manual
                    </h3>
                    <p className="text-[11px] text-[#6C6057]">
                      {tool === 'magic_wand'
                        ? 'Tocá cualquier zona del fondo con la varita mágica para borrar toda esa área conectada de un clic.'
                        : tool === 'eyedropper'
                          ? 'Hacé clic en varios colores de la imagen para sumarlos a la lista a eliminar.'
                          : tool === 'erase_brush'
                            ? 'Pintá encima de lo que quieras borrar a mano.'
                            : 'Pintá encima de las zonas que quieras recuperar.'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Barra de herramientas sobre la foto */}
              <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTool('magic_wand')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    tool === 'magic_wand' ? 'bg-[#E84D8A] text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#1F1A17]'
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>Varita mágica</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTool('eyedropper')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    tool === 'eyedropper' ? 'bg-[#2558FF] text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#1F1A17]'
                  }`}
                >
                  <Pipette className="h-3.5 w-3.5" />
                  <span>Sumar color (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTool('erase_brush')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    tool === 'erase_brush' ? 'bg-[#FF5A36] text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#1F1A17]'
                  }`}
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Borrar a mano</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTool('restore_brush')}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                    tool === 'restore_brush' ? 'bg-[#14A86B] text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#1F1A17]'
                  }`}
                >
                  <Paintbrush className="h-3.5 w-3.5" />
                  <span>Restaurar</span>
                </button>
                <button
                  type="button"
                  onClick={handleUndoBrush}
                  disabled={brushHistoryRef.current.length === 0}
                  title="Deshacer último trazo"
                  className="ml-auto inline-flex items-center gap-1 rounded-full bg-[#F7EFE3] px-2.5 py-1.5 text-xs font-bold disabled:opacity-35"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="bg-checkerboard relative flex min-h-[320px] flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[#1F1A17]/12 p-3">
                <div className="relative inline-block max-h-[54vh] max-w-full">
                  <canvas
                    ref={displayCanvasRef}
                    onPointerDown={handleCanvasPointerDown}
                    onPointerMove={handleCanvasPointerMove}
                    onPointerUp={handleCanvasPointerUp}
                    onPointerLeave={handleCanvasPointerLeave}
                    className={`block max-h-[54vh] max-w-full touch-none object-contain ${
                      tool === 'eyedropper'
                        ? 'cursor-crosshair'
                        : tool === 'magic_wand'
                          ? 'cursor-crosshair'
                          : 'cursor-none'
                    }`}
                  />
                  {/* Capa de previsualización del contorno de la varita mágica */}
                  <canvas
                    ref={hoverOverlayRef}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  {/* Aro de contorno del tamaño exacto del pincel antes de borrar o restaurar */}
                  {cursorUi && (tool === 'erase_brush' || tool === 'restore_brush') && (
                    <div
                      style={{
                        left: `${cursorUi.x}px`,
                        top: `${cursorUi.y}px`,
                        width: `${cursorUi.pxDiameter}px`,
                        height: `${cursorUi.pxDiameter}px`,
                        borderColor: tool === 'erase_brush' ? '#FF5A36' : '#14A86B',
                        backgroundColor:
                          tool === 'erase_brush'
                            ? 'rgba(255, 90, 54, 0.14)'
                            : 'rgba(20, 168, 107, 0.16)',
                      }}
                      className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-[0_0_0_1px_rgba(255,255,255,0.85)]"
                    />
                  )}
                </div>
                {processing && (
                  <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-[#1F1A17]/80 px-3 py-1 text-[11px] font-bold text-[#FFFBF5]">
                    Procesando...
                  </span>
                )}
              </div>
            </div>

            {/* Controles */}
            <div className="flex flex-col justify-between md:col-span-5">
              <div className="space-y-4">
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-[#F7EFE3] p-2 hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Modo automático
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        ['edges', 'Auto bordes'],
                        ['color', 'Solo colores'],
                        ['light', 'Fondo claro'],
                        ['dark', 'Fondo oscuro'],
                        ['manual', 'Solo pincel'],
                      ] as const
                    ).map(([key, label]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setDetectMode(key)}
                        className={`rounded-xl px-2.5 py-2 text-xs font-bold transition ${
                          detectMode === key
                            ? 'bg-[#1F1A17] text-[#FFFBF5]'
                            : 'bg-[#F7EFE3] text-[#5C5047] hover:text-[#1F1A17]'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lista de MÚLTIPLES colores a eliminar */}
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                      Colores a quitar ({sampleColors.length})
                    </span>
                    {sampleColors.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setSampleColors([])}
                        className="text-[11px] font-bold text-[#B92E10] hover:underline"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                  {sampleColors.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-[#1F1A17]/15 bg-[#FFFFFF] p-2.5 text-[11px] text-[#6C6057]">
                      Con <strong>Sumar color (+)</strong> hacé clic en distintos tonos del fondo para eliminarlos todos juntos.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {sampleColors.map((c) => (
                        <span
                          key={c.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1A17]/12 bg-[#FFFFFF] py-1 pl-1.5 pr-2 text-[11px] font-mono"
                        >
                          <span
                            className="h-4 w-4 rounded-full border border-[#1F1A17]/20"
                            style={{ backgroundColor: `rgb(${c.r},${c.g},${c.b})` }}
                          />
                          <span className="text-[10px]">
                            {c.r},{c.g},{c.b}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSampleColors((prev) => prev.filter((item) => item.id !== c.id))}
                            className="text-[#6C6057] hover:text-[#B92E10]"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-[#5C5047]">Tolerancia de color</span>
                    <span className="font-mono">{tolerance}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={110}
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-[#5C5047]">Suavizado de borde</span>
                    <span className="font-mono">{feather}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={36}
                    value={feather}
                    onChange={(e) => setFeather(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-[#5C5047]">Tamaño del pincel</span>
                    <span className="font-mono">{brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={80}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-2.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={contiguous}
                    onChange={(e) => setContiguous(e.target.checked)}
                    className="h-4 w-4 accent-[#FF5A36]"
                  />
                  <span>Solo área conectada desde el borde</span>
                </label>

                <div className="flex flex-wrap gap-2">
                  {strokeCount > 0 && (
                    <button
                      type="button"
                      onClick={handleClearBrushes}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#1F1A17]/15 py-1.5 text-[11px] font-bold text-[#5C5047] hover:bg-[#F7EFE3]"
                    >
                      Limpiar pincel
                    </button>
                  )}
                  {originalSrc && originalSrc !== src && (
                    <button
                      type="button"
                      onClick={() => {
                        onApply(originalSrc);
                        onClose();
                      }}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#1F1A17]/15 py-1.5 text-[11px] font-bold text-[#5C5047] hover:bg-[#F7EFE3]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Original</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-[#1F1A17]/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-4 py-2 text-xs font-semibold text-[#5C5047] hover:bg-[#F7EFE3]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApply(finalPreviewUrl);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#14A86B] px-5 py-2 text-xs font-bold text-[#FFFBF5] hover:bg-[#11915c]"
                >
                  <Check className="h-4 w-4" />
                  <span>Aplicar resultado</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
