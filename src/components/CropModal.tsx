import { PointerEvent, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Crop, X } from 'lucide-react';
import { CropRect, cropImageClient } from '../lib/imageTools';

interface CropModalProps {
  open: boolean;
  src: string;
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}

const RATIOS: { label: string; value: number | null }[] = [
  { label: 'Libre', value: null },
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '9:16', value: 9 / 16 },
  { label: '16:9', value: 16 / 9 },
  { label: '4:3', value: 4 / 3 },
];

export function CropModal({ open, src, onClose, onApply }: CropModalProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [naturalRatio, setNaturalRatio] = useState(1);
  const [applying, setApplying] = useState(false);
  const [dragInfo, setDragInfo] = useState<{
    mode: 'move' | 'se' | 'nw';
    startX: number;
    startY: number;
    startCrop: CropRect;
  } | null>(null);

  useEffect(() => {
    if (!open || !src) return;
    setCrop({ x: 0.08, y: 0.08, w: 0.84, h: 0.84 });
    const img = new Image();
    img.onload = () => setNaturalRatio(img.naturalWidth / Math.max(1, img.naturalHeight));
    img.src = src;
  }, [open, src]);

  useEffect(() => {
    if (!dragInfo) return;
    const onMove = (e: globalThis.PointerEvent) => {
      const rect = stageRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = (e.clientX - dragInfo.startX) / rect.width;
      const dy = (e.clientY - dragInfo.startY) / rect.height;
      const sc = dragInfo.startCrop;
      if (dragInfo.mode === 'move') {
        const nx = Math.max(0, Math.min(1 - sc.w, sc.x + dx));
        const ny = Math.max(0, Math.min(1 - sc.h, sc.y + dy));
        setCrop({ ...sc, x: nx, y: ny });
      } else if (dragInfo.mode === 'se') {
        const nw = Math.max(0.12, Math.min(1 - sc.x, sc.w + dx));
        const nh = Math.max(0.12, Math.min(1 - sc.y, sc.h + dy));
        setCrop({ ...sc, w: nw, h: nh });
      } else {
        const clampedX = Math.max(-sc.x, Math.min(sc.w - 0.12, dx));
        const clampedY = Math.max(-sc.y, Math.min(sc.h - 0.12, dy));
        setCrop({ x: sc.x + clampedX, y: sc.y + clampedY, w: sc.w - clampedX, h: sc.h - clampedY });
      }
    };
    const onUp = () => setDragInfo(null);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragInfo]);

  const applyAspectRatio = (ratio: number | null) => {
    if (!ratio) return;
    // ratio = desiredW / desiredH in pixels
    // crop.w * naturalW / (crop.h * naturalH) = ratio => crop.w / crop.h = ratio / naturalRatio
    const normalized = ratio / naturalRatio;
    let w = 0.85;
    let h = w / normalized;
    if (h > 0.85) {
      h = 0.85;
      w = h * normalized;
    }
    setCrop({ x: (1 - w) / 2, y: (1 - h) / 2, w, h });
  };

  const startDrag = (e: PointerEvent, mode: 'move' | 'se' | 'nw') => {
    e.stopPropagation();
    setDragInfo({ mode, startX: e.clientX, startY: e.clientY, startCrop: crop });
  };

  const handleConfirm = async () => {
    setApplying(true);
    try {
      const result = await cropImageClient(src, crop);
      onApply(result);
      onClose();
    } finally {
      setApplying(false);
    }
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
            className="w-full max-w-2xl rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EEFF] text-[#2558FF]">
                  <Crop className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#1F1A17]">
                    Recortar imagen
                  </h3>
                  <p className="text-xs text-[#6C6057]">
                    Mové el cuadro o usá una proporción rápida para redes.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#F7EFE3] p-2 hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {RATIOS.map((r) => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => applyAspectRatio(r.value)}
                  className="rounded-full bg-[#F7EFE3] px-3 py-1 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center rounded-2xl bg-[#1F1A17] p-4">
              <div ref={stageRef} className="relative inline-block max-h-[52vh] overflow-hidden select-none">
                <img
                  src={src}
                  alt="Vista de recorte"
                  draggable={false}
                  className="block max-h-[52vh] w-auto opacity-45"
                />
                <div
                  onPointerDown={(e) => startDrag(e, 'move')}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                  }}
                  className="absolute cursor-move border-2 border-[#FFB800] shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]"
                >
                  <button
                    type="button"
                    onPointerDown={(e) => startDrag(e, 'nw')}
                    className="absolute -left-2 -top-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-[#1F1A17] bg-[#FFB800]"
                  />
                  <button
                    type="button"
                    onPointerDown={(e) => startDrag(e, 'se')}
                    className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-full border-2 border-[#1F1A17] bg-[#FFB800]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full px-5 py-2 text-sm font-semibold text-[#5C5047] hover:bg-[#F7EFE3]"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={applying}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2558FF] px-6 py-2 text-sm font-bold text-[#FFFBF5] hover:bg-[#1b46d9] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                <span>{applying ? 'Recortando...' : 'Aplicar recorte'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
