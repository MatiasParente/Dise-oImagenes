import { ChangeEvent } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Crop,
  Eraser,
  FlipHorizontal2,
  FlipVertical2,
  ImagePlus,
  Italic,
  Trash2,
  Underline,
  Unlink,
  Upload,
} from 'lucide-react';
import { ALL_FONTS } from '../lib/templates';
import {
  AnimationPreset,
  BackgroundType,
  CanvasElement,
  ClientProfile,
  DesignRecipe,
  ImageCanvasElement,
  ImageFillConfig,
  LineStyle,
  LogoPosition,
  MaskGroupConfig,
  ShapeKind,
  TextCanvasElement,
} from '../types/studio';

interface PropertiesPanelProps {
  recipe: DesignRecipe;
  client?: ClientProfile;
  selectedElements: CanvasElement[];
  uploadedPhotos: string[];
  onUploadPhotoFile: (file: File) => Promise<string>;
  onUpdateRecipe: (patch: Partial<DesignRecipe>) => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onOpenCrop: (el: ImageCanvasElement) => void;
  onOpenRemoveBg: (el: ImageCanvasElement) => void;
  onApplySharedMask: (src: string, scope: 'selection' | 'canvas') => void;
  onUpdateMaskGroup: (groupId: string, patch: Partial<MaskGroupConfig>) => void;
  onClearSharedMask: (groupId: string) => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onDeleteSelected: () => void;
}

const BG_TYPES: { key: BackgroundType; label: string }[] = [
  { key: 'solid', label: 'Liso' },
  { key: 'gradient', label: 'Degradado' },
  { key: 'blur_image', label: 'Blur foto' },
  { key: 'grid_paper', label: 'Grilla' },
  { key: 'dots', label: 'Puntos' },
  { key: 'split', label: 'Dos tonos' },
];

const SHAPES: { key: ShapeKind; label: string }[] = [
  { key: 'rect', label: 'Rect' },
  { key: 'rounded', label: 'Redond' },
  { key: 'circle', label: 'Círculo' },
  { key: 'triangle', label: 'Triáng' },
  { key: 'arch', label: 'Arco' },
  { key: 'star', label: 'Estrella' },
  { key: 'diamond', label: 'Rombo' },
  { key: 'hexagon', label: 'Hexág' },
  { key: 'blob', label: 'Orgánico' },
  { key: 'pentagon', label: 'Pentág' },
  { key: 'parallelogram', label: 'Inclin' },
  { key: 'pill', label: 'Píldora' },
  { key: 'cross', label: 'Cruz' },
  { key: 'heart', label: 'Corazón' },
  { key: 'ring', label: 'Anillo' },
];

const LINE_STYLES: { key: LineStyle; label: string }[] = [
  { key: 'solid', label: 'Sólida' },
  { key: 'dashed', label: 'Punteada' },
  { key: 'dotted', label: 'Puntos' },
  { key: 'arrow_right', label: 'Flecha' },
  { key: 'double_arrow', label: 'Doble' },
  { key: 'wavy', label: 'Ondulada' },
  { key: 'zigzag', label: 'Zigzag' },
  { key: 'double_line', label: 'Doble lín' },
];

const ANIM_PRESETS: { key: AnimationPreset; label: string }[] = [
  { key: 'none', label: 'Quieto' },
  { key: 'fade', label: 'Aparecer' },
  { key: 'pop', label: 'Pop' },
  { key: 'slide_up', label: 'Subir' },
  { key: 'slide_down', label: 'Bajar' },
  { key: 'slide_left', label: 'Izquierda' },
  { key: 'slide_right', label: 'Derecha' },
  { key: 'float', label: 'Flotar' },
  { key: 'pulse', label: 'Pulso' },
  { key: 'wiggle', label: 'Balanceo' },
  { key: 'spin_slow', label: 'Giro suave' },
];

export function PropertiesPanel({
  recipe,
  client,
  selectedElements,
  uploadedPhotos,
  onUploadPhotoFile,
  onUpdateRecipe,
  onUpdateElement,
  onOpenCrop,
  onOpenRemoveBg,
  onApplySharedMask,
  onUpdateMaskGroup,
  onClearSharedMask,
  onBringToFront,
  onSendToBack,
  onDeleteSelected,
}: PropertiesPanelProps) {
  const handleFilePick = async (e: ChangeEvent<HTMLInputElement>, cb: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await onUploadPhotoFile(file);
    cb(url);
    e.target.value = '';
  };

  // --- MODO MULTI-SELECCIÓN (MÁSCARA COMPARTIDA) ---
  if (selectedElements.length >= 2) {
    const maskable = selectedElements.filter(
      (e) => e.type === 'shape' || e.type === 'text' || e.type === 'sticker'
    );
    const sharedGroupId = maskable.find((e) => e.maskGroupId)?.maskGroupId ?? null;
    const activeGroup = sharedGroupId ? recipe.maskGroups[sharedGroupId] : null;

    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-[#2558FF]/25 bg-[#E8EEFF]/60 p-4">
          <h4 className="font-display text-sm font-extrabold text-[#1F1A17]">
            {selectedElements.length} elementos seleccionados
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-[#5C5047]">
            Podés moverlos juntos o hacer que todos compartan la misma imagen de fondo como recorte unificado.
          </p>

          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={onBringToFront}
              className="flex-1 rounded-xl bg-[#FFFBF5] py-1.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
            >
              Al frente
            </button>
            <button
              type="button"
              onClick={onSendToBack}
              className="flex-1 rounded-xl bg-[#FFFBF5] py-1.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
            >
              Al fondo
            </button>
            <button
              type="button"
              onClick={onDeleteSelected}
              className="rounded-xl bg-[#FFEBE6] px-3 py-1.5 text-xs font-bold text-[#B92E10]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>

        {maskable.length >= 2 && (
          <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#2558FF]">
                Fondo de imagen compartido
              </h4>
              {activeGroup && (
                <button
                  type="button"
                  onClick={() => onClearSharedMask(activeGroup.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B92E10]"
                >
                  <Unlink className="h-3 w-3" />
                  <span>Quitar</span>
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {uploadedPhotos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onApplySharedMask(url, activeGroup?.scope ?? 'selection')}
                  className={`h-12 w-12 overflow-hidden rounded-xl border-2 transition ${
                    activeGroup?.src === url ? 'border-[#2558FF]' : 'border-transparent hover:border-[#FF5A36]'
                  }`}
                >
                  <img src={url} alt={`Foto ${idx + 1}`} className="h-full w-full object-cover" />
                </button>
              ))}
              <label className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-[#1F1A17]/20 bg-[#F7EFE3] text-[#1F1A17] hover:border-[#2558FF]">
                <Upload className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFilePick(e, (u) => onApplySharedMask(u, 'selection'))}
                  className="hidden"
                />
              </label>
            </div>

            {activeGroup && (
              <div className="space-y-3 border-t border-[#1F1A17]/8 pt-3">
                <div className="grid grid-cols-2 gap-1.5">
                  {(
                    [
                      ['selection', 'Ajustar al grupo'],
                      ['canvas', 'Lienzo completo'],
                    ] as const
                  ).map(([scope, label]) => (
                    <button
                      key={scope}
                      type="button"
                      onClick={() => onUpdateMaskGroup(activeGroup.id, { scope })}
                      className={`rounded-lg py-1.5 text-[11px] font-bold ${
                        activeGroup.scope === scope
                          ? 'bg-[#2558FF] text-[#FFFBF5]'
                          : 'bg-[#F7EFE3] text-[#5C5047]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <Slider label="Zoom imagen" value={activeGroup.zoom} min={0.8} max={2.8} step={0.05} display={`${Math.round(activeGroup.zoom * 100)}%`} onChange={(v) => onUpdateMaskGroup(activeGroup.id, { zoom: v })} />
                <div className="grid grid-cols-2 gap-3">
                  <Slider label="Mover X" value={activeGroup.offsetX} min={-45} max={45} step={1} display={`${activeGroup.offsetX}%`} onChange={(v) => onUpdateMaskGroup(activeGroup.id, { offsetX: v })} />
                  <Slider label="Mover Y" value={activeGroup.offsetY} min={-45} max={45} step={1} display={`${activeGroup.offsetY}%`} onChange={(v) => onUpdateMaskGroup(activeGroup.id, { offsetY: v })} />
                </div>
                <Slider label="Blanco y negro" value={activeGroup.grayscale} min={0} max={1} step={0.05} display={`${Math.round(activeGroup.grayscale * 100)}%`} onChange={(v) => onUpdateMaskGroup(activeGroup.id, { grayscale: v })} />
              </div>
            )}
          </section>
        )}
      </div>
    );
  }

  // --- SIN SELECCIÓN: FONDO, EFECTOS GLOBALES Y LOGO ---
  if (selectedElements.length === 0) {
    return (
      <div className="space-y-4">
        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Fondo del lienzo
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {BG_TYPES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => onUpdateRecipe({ background: { ...recipe.background, type: t.key } })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  recipe.background.type === t.key
                    ? 'bg-[#FF5A36] text-[#FFFBF5]'
                    : 'bg-[#F7EFE3] text-[#5C5047] hover:text-[#1F1A17]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {recipe.background.type === 'blur_image' ? (
            <div className="space-y-2.5 pt-1">
              <Slider label="Desenfoque" value={recipe.background.blur} min={6} max={52} step={1} display={`${recipe.background.blur}px`} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, blur: v } })} />
              <Slider label="Oscurecer" value={recipe.background.overlayOpacity} min={0} max={0.8} step={0.02} display={`${Math.round(recipe.background.overlayOpacity * 100)}%`} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, overlayOpacity: v } })} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <ColorSwatch label="Color 1" value={recipe.background.color} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, color: v } })} />
              {recipe.background.type !== 'solid' && (
                <ColorSwatch label="Color 2" value={recipe.background.color2} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, color2: v } })} />
              )}
            </div>
          )}
          {recipe.background.type === 'gradient' && (
            <Slider label="Ángulo" value={recipe.background.angle} min={0} max={360} step={5} display={`${recipe.background.angle}°`} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, angle: v } })} />
          )}
          {(recipe.background.type === 'grid_paper' || recipe.background.type === 'dots') && (
            <Slider label="Intensidad patrón" value={recipe.background.patternOpacity ?? 0.12} min={0.04} max={0.45} step={0.02} display={`${Math.round((recipe.background.patternOpacity ?? 0.12) * 100)}%`} onChange={(v) => onUpdateRecipe({ background: { ...recipe.background, patternOpacity: v } })} />
          )}
        </section>

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Atmósfera, neblina y brillos
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Limpio', patch: { fog: 0, glow: 0, lightLeak: 0, atmosphere: 0, sunRays: 0, vignette: 0.04, grain: 0.02 } },
              { label: 'Neblina fría', patch: { fog: 0.56, fogColor: '#E6EFF8', atmosphere: 0.24, atmosphereColor: '#5B8DEF', vignette: 0.14 } },
              { label: 'Hora dorada', patch: { lightLeak: 0.55, lightLeakColor: '#FF8A3D', sunRays: 0.45, atmosphere: 0.26, atmosphereColor: '#FFB84D', fog: 0.15, fogColor: '#FFF0D6' } },
              { label: 'Brillos bokeh', patch: { glow: 0.68, lightLeak: 0.22, lightLeakColor: '#F59E0B', grain: 0.04 } },
              { label: 'Atmósfera neón', patch: { atmosphere: 0.36, atmosphereColor: '#E84D8A', lightLeak: 0.42, lightLeakColor: '#2558FF', glow: 0.35, vignette: 0.26 } },
              { label: 'Bruma oscura', patch: { fog: 0.48, fogColor: '#1E1A22', vignette: 0.42, grain: 0.08, glow: 0.2 } },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onUpdateRecipe({ effects: { ...recipe.effects, ...preset.patch } })}
                className="rounded-full bg-[#F7EFE3] px-2.5 py-1 text-[10px] font-bold text-[#1F1A17] hover:bg-[#FFB800]"
              >
                {preset.label}
              </button>
            ))}
          </div>
          <Slider label="Neblina / bruma" value={recipe.effects.fog ?? 0} min={0} max={0.85} step={0.02} display={`${Math.round((recipe.effects.fog ?? 0) * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, fog: v } })} />
          {(recipe.effects.fog ?? 0) > 0 && (
            <ColorSwatch label="Color neblina" value={recipe.effects.fogColor || '#F4F7FB'} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, fogColor: v } })} />
          )}
          <Slider label="Brillos / destellos" value={recipe.effects.glow ?? 0} min={0} max={0.85} step={0.02} display={`${Math.round((recipe.effects.glow ?? 0) * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, glow: v } })} />
          <Slider label="Fuga de luz" value={recipe.effects.lightLeak ?? 0} min={0} max={0.8} step={0.02} display={`${Math.round((recipe.effects.lightLeak ?? 0) * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, lightLeak: v } })} />
          {(recipe.effects.lightLeak ?? 0) > 0 && (
            <ColorSwatch label="Color luz" value={recipe.effects.lightLeakColor || '#FF7A2F'} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, lightLeakColor: v } })} />
          )}
          <Slider label="Baño atmósfera" value={recipe.effects.atmosphere ?? 0} min={0} max={0.6} step={0.02} display={`${Math.round((recipe.effects.atmosphere ?? 0) * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, atmosphere: v } })} />
          {(recipe.effects.atmosphere ?? 0) > 0 && (
            <ColorSwatch label="Tono atmósfera" value={recipe.effects.atmosphereColor || '#FF8A5B'} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, atmosphereColor: v } })} />
          )}
          <Slider label="Haces de sol" value={recipe.effects.sunRays ?? 0} min={0} max={0.55} step={0.02} display={`${Math.round((recipe.effects.sunRays ?? 0) * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, sunRays: v } })} />
          <div className="border-t border-[#1F1A17]/8 pt-2.5 space-y-2.5">
            <Slider label="Viñeta" value={recipe.effects.vignette} min={0} max={0.65} step={0.02} display={`${Math.round(recipe.effects.vignette * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, vignette: v } })} />
            <Slider label="Grano fotográfico" value={recipe.effects.grain} min={0} max={0.2} step={0.01} display={`${Math.round(recipe.effects.grain * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, grain: v } })} />
            <Slider label="Sombra inferior" value={recipe.effects.bottomScrim} min={0} max={0.85} step={0.02} display={`${Math.round(recipe.effects.bottomScrim * 100)}%`} onChange={(v) => onUpdateRecipe({ effects: { ...recipe.effects, bottomScrim: v } })} />
          </div>
        </section>

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
              Logo de marca
            </h4>
            <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold">
              <input type="checkbox" checked={recipe.logo.visible} onChange={(e) => onUpdateRecipe({ logo: { ...recipe.logo, visible: e.target.checked } })} className="h-4 w-4 accent-[#14A86B]" />
              <span>Mostrar</span>
            </label>
          </div>
          {!client?.logoUrl && (
            <p className="text-[11px] text-[#6C6057]">
              Subí el logo del cliente desde el botón de ajustes en la barra superior.
            </p>
          )}
          <div className="grid grid-cols-2 gap-1.5">
            {([['top-left', 'Arriba izq.'], ['top-right', 'Arriba der.'], ['bottom-left', 'Abajo izq.'], ['bottom-right', 'Abajo der.']] as [LogoPosition, string][]).map(([pos, label]) => (
              <button
                key={pos}
                type="button"
                onClick={() => onUpdateRecipe({ logo: { ...recipe.logo, position: pos } })}
                className={`rounded-lg py-1.5 text-[11px] font-bold ${
                  recipe.logo.position === pos ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#5C5047]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Slider label="Escala" value={recipe.logo.scale} min={0.07} max={0.28} step={0.01} display={`${Math.round(recipe.logo.scale * 100)}%`} onChange={(v) => onUpdateRecipe({ logo: { ...recipe.logo, scale: v } })} />
        </section>

        <div className="rounded-2xl border border-dashed border-[#1F1A17]/15 bg-[#F7EFE3]/60 p-3.5 text-[11px] leading-relaxed text-[#5C5047]">
          <strong>Tip:</strong> Hacé clic en cualquier elemento del lienzo para moverlo, escalarlo o editarlo. Mantené <strong>Shift</strong> para seleccionar varios y aplicarles la misma imagen de fondo.
        </div>
      </div>
    );
  }

  // --- UN ELEMENTO SELECCIONADO ---
  const el = selectedElements[0];

  const commonHeader = (
    <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <input
          value={el.name}
          onChange={(e) => onUpdateElement(el.id, { name: e.target.value })}
          className="min-w-0 flex-1 rounded-lg bg-[#F7EFE3]/70 px-2.5 py-1 text-xs font-bold outline-none"
        />
        <button
          type="button"
          onClick={onDeleteSelected}
          title="Eliminar"
          className="rounded-lg bg-[#FFEBE6] p-1.5 text-[#B92E10]"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={onBringToFront} className="rounded-lg bg-[#F7EFE3] py-1.5 text-[11px] font-bold hover:bg-[#FFB800]">
          Traer al frente
        </button>
        <button type="button" onClick={onSendToBack} className="rounded-lg bg-[#F7EFE3] py-1.5 text-[11px] font-bold hover:bg-[#FFB800]">
          Enviar al fondo
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 pt-1">
        <Slider label="Opacidad" value={el.opacity} min={0.1} max={1} step={0.02} display={`${Math.round(el.opacity * 100)}%`} onChange={(v) => onUpdateElement(el.id, { opacity: v })} />
        <Slider label="Rotación" value={el.rotation} min={-180} max={180} step={1} display={`${el.rotation}°`} onChange={(v) => onUpdateElement(el.id, { rotation: v })} />
      </div>
      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold">
        <input type="checkbox" checked={el.shadow} onChange={(e) => onUpdateElement(el.id, { shadow: e.target.checked })} className="h-4 w-4 accent-[#FF5A36]" />
        <span>Sombra suave</span>
      </label>

      <div className="border-t border-[#1F1A17]/8 pt-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5047]">
            Animación (video)
          </span>
          <select
            value={el.animation?.preset ?? 'none'}
            onChange={(e) =>
              onUpdateElement(el.id, {
                animation: {
                  preset: e.target.value as AnimationPreset,
                  duration: el.animation?.duration ?? 0.9,
                  delay: el.animation?.delay ?? 0,
                },
              })
            }
            className="rounded-lg border border-[#1F1A17]/15 bg-[#FFFBF5] px-2 py-1 text-[11px] font-bold outline-none"
          >
            {ANIM_PRESETS.map((a) => (
              <option key={a.key} value={a.key}>
                {a.label}
              </option>
            ))}
          </select>
        </div>
        {el.animation && el.animation.preset !== 'none' && (
          <div className="grid grid-cols-2 gap-3">
            <Slider
              label="Duración"
              value={el.animation.duration}
              min={0.3}
              max={3}
              step={0.1}
              display={`${el.animation.duration.toFixed(1)}s`}
              onChange={(v) =>
                onUpdateElement(el.id, { animation: { ...el.animation!, duration: v } })
              }
            />
            <Slider
              label="Retraso"
              value={el.animation.delay}
              min={0}
              max={2.5}
              step={0.1}
              display={`${el.animation.delay.toFixed(1)}s`}
              onChange={(v) =>
                onUpdateElement(el.id, { animation: { ...el.animation!, delay: v } })
              }
            />
          </div>
        )}
      </div>
    </section>
  );

  // IMAGEN
  if (el.type === 'image') {
    return (
      <div className="space-y-4">
        {commonHeader}

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Acciones de foto
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => el.src && onOpenCrop(el)}
              disabled={!el.src}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E8EEFF] py-2 text-xs font-bold text-[#2558FF] hover:bg-[#2558FF] hover:text-[#FFFBF5] disabled:opacity-45"
            >
              <Crop className="h-3.5 w-3.5" />
              <span>Recortar</span>
            </button>
            <button
              type="button"
              onClick={() => el.src && onOpenRemoveBg(el)}
              disabled={!el.src}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFEBE6] py-2 text-xs font-bold text-[#FF5A36] hover:bg-[#FF5A36] hover:text-[#FFFBF5] disabled:opacity-45"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Quitar fondo</span>
            </button>
          </div>
          <label className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#1F1A17]/20 bg-[#F7EFE3]/70 py-2 text-xs font-bold text-[#1F1A17] hover:border-[#2558FF]">
            <ImagePlus className="h-3.5 w-3.5" />
            <span>Reemplazar imagen</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleFilePick(e, (url) => onUpdateElement(el.id, { src: url, originalSrc: url }))}
              className="hidden"
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => onUpdateElement(el.id, { flipH: !el.flipH })} className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold ${el.flipH ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}>
              <FlipHorizontal2 className="h-3.5 w-3.5" /> Voltear H
            </button>
            <button type="button" onClick={() => onUpdateElement(el.id, { flipV: !el.flipV })} className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold ${el.flipV ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}>
              <FlipVertical2 className="h-3.5 w-3.5" /> Voltear V
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Encuadre y recorte de forma
          </h4>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateElement(el.id, { clipShape: null })}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${!el.clipShape ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
            >
              Normal
            </button>
            {SHAPES.filter((s) => s.key !== 'rect' && s.key !== 'rounded').map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onUpdateElement(el.id, { clipShape: s.key })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${el.clipShape === s.key ? 'bg-[#2558FF] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <Slider label="Zoom" value={el.zoom} min={0.7} max={3} step={0.04} display={`${Math.round(el.zoom * 100)}%`} onChange={(v) => onUpdateElement(el.id, { zoom: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Encuadre X" value={el.offsetX} min={-45} max={45} step={1} display={`${el.offsetX}%`} onChange={(v) => onUpdateElement(el.id, { offsetX: v })} />
            <Slider label="Encuadre Y" value={el.offsetY} min={-45} max={45} step={1} display={`${el.offsetY}%`} onChange={(v) => onUpdateElement(el.id, { offsetY: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Redondeo" value={el.borderRadius} min={0} max={120} step={2} display={`${el.borderRadius}px`} onChange={(v) => onUpdateElement(el.id, { borderRadius: v })} />
            <Slider label="Borde" value={el.borderWidth} min={0} max={32} step={1} display={`${el.borderWidth}px`} onChange={(v) => onUpdateElement(el.id, { borderWidth: v })} />
          </div>
          {el.borderWidth > 0 && (
            <ColorSwatch label="Color borde" value={el.borderColor} onChange={(v) => onUpdateElement(el.id, { borderColor: v })} />
          )}
        </section>

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-2.5">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Efectos de imagen
          </h4>
          <Slider label="Brillo" value={el.brightness} min={0.5} max={1.5} step={0.02} display={`${Math.round(el.brightness * 100)}%`} onChange={(v) => onUpdateElement(el.id, { brightness: v })} />
          <Slider label="Contraste" value={el.contrast} min={0.5} max={1.6} step={0.02} display={`${Math.round(el.contrast * 100)}%`} onChange={(v) => onUpdateElement(el.id, { contrast: v })} />
          <Slider label="Saturación" value={el.saturate} min={0} max={2} step={0.02} display={`${Math.round(el.saturate * 100)}%`} onChange={(v) => onUpdateElement(el.id, { saturate: v })} />
          <Slider label="Calidez" value={el.warmth} min={-0.4} max={0.4} step={0.02} display={`${Math.round(el.warmth * 100)}`} onChange={(v) => onUpdateElement(el.id, { warmth: v })} />
          <Slider label="Blanco y negro" value={el.grayscale} min={0} max={1} step={0.05} display={`${Math.round(el.grayscale * 100)}%`} onChange={(v) => onUpdateElement(el.id, { grayscale: v })} />
          <Slider label="Desenfoque" value={el.blur} min={0} max={24} step={1} display={`${el.blur}px`} onChange={(v) => onUpdateElement(el.id, { blur: v })} />
        </section>
      </div>
    );
  }

  // FORMA
  if (el.type === 'shape') {
    const updateFill = (fill: ImageFillConfig | null) => onUpdateElement(el.id, { imageFill: fill, maskGroupId: null });
    return (
      <div className="space-y-4">
        {commonHeader}

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Forma y relleno
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {SHAPES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => onUpdateElement(el.id, { shape: s.key })}
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${el.shape === s.key ? 'bg-[#FF5A36] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <ColorSwatch label="Color relleno" value={el.fill === 'transparent' ? '#FF5A36' : el.fill} onChange={(v) => onUpdateElement(el.id, { fill: v, imageFill: null, maskGroupId: null })} />
            <ColorSwatch label="Color borde" value={el.stroke === 'transparent' ? '#1F1A17' : el.stroke} onChange={(v) => onUpdateElement(el.id, { stroke: v, strokeWidth: el.strokeWidth || 4 })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Grosor borde" value={el.strokeWidth} min={0} max={24} step={1} display={`${el.strokeWidth}px`} onChange={(v) => onUpdateElement(el.id, { strokeWidth: v })} />
            {(el.shape === 'rect' || el.shape === 'rounded') && (
              <Slider label="Redondeo" value={el.borderRadius} min={0} max={120} step={2} display={`${el.borderRadius}px`} onChange={(v) => onUpdateElement(el.id, { borderRadius: v })} />
            )}
          </div>
        </section>

        <ImageFillBox
          title="Reemplazar fondo por imagen"
          imageFill={el.imageFill ?? null}
          uploadedPhotos={uploadedPhotos}
          onPickFile={(e) => handleFilePick(e, (url) => updateFill({ src: url, zoom: 1, offsetX: 0, offsetY: 0, mode: 'element' }))}
          onSelectUrl={(url) => updateFill({ src: url, zoom: el.imageFill?.zoom ?? 1, offsetX: el.imageFill?.offsetX ?? 0, offsetY: el.imageFill?.offsetY ?? 0, mode: el.imageFill?.mode ?? 'element' })}
          onChange={(patch) => el.imageFill && updateFill({ ...el.imageFill, ...patch })}
          onClear={() => updateFill(null)}
        />
      </div>
    );
  }

  // TEXTO
  if (el.type === 'text') {
    const updateFill = (fill: ImageFillConfig | null) => onUpdateElement(el.id, { imageFill: fill, maskGroupId: null });
    return (
      <div className="space-y-4">
        {commonHeader}

        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Tipografía y estilo
          </h4>
          <textarea
            rows={3}
            value={el.text}
            onChange={(e) => onUpdateElement(el.id, { text: e.target.value })}
            className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] p-2.5 text-sm outline-none focus:border-[#2558FF]"
          />

          <select
            value={el.fontFamily}
            onChange={(e) => onUpdateElement(el.id, { fontFamily: e.target.value })}
            style={{ fontFamily: el.fontFamily }}
            className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-sm font-semibold outline-none"
          >
            {ALL_FONTS.map((f) => (
              <option key={f} value={f} style={{ fontFamily: f }}>
                {f}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => onUpdateElement(el.id, { fontWeight: el.fontWeight === '800' ? '400' : '800' })}
              className={`rounded-lg p-2 ${el.fontWeight === '700' || el.fontWeight === '800' ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              title="Negrita"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement(el.id, { fontStyle: el.fontStyle === 'italic' ? 'normal' : 'italic' })}
              className={`rounded-lg p-2 ${el.fontStyle === 'italic' ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              title="Cursiva"
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement(el.id, { underline: !el.underline })}
              className={`rounded-lg p-2 ${el.underline ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              title="Subrayado"
            >
              <Underline className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onUpdateElement(el.id, { uppercase: !el.uppercase })}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ${el.uppercase ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              title="Mayúsculas"
            >
              AA
            </button>
            <div className="mx-1 h-7 w-px bg-[#1F1A17]/12" />
            {(
              [
                ['left', AlignLeft],
                ['center', AlignCenter],
                ['right', AlignRight],
              ] as const
            ).map(([align, Icon]) => (
              <button
                key={align}
                type="button"
                onClick={() => onUpdateElement(el.id, { align })}
                className={`rounded-lg p-2 ${el.align === align ? 'bg-[#2558FF] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>

          <Slider label="Tamaño" value={el.fontSize} min={18} max={180} step={2} display={`${el.fontSize}px`} onChange={(v) => onUpdateElement(el.id, { fontSize: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Interlineado" value={el.lineHeight} min={0.8} max={1.8} step={0.04} display={el.lineHeight.toFixed(2)} onChange={(v) => onUpdateElement(el.id, { lineHeight: v })} />
            <Slider label="Espaciado" value={el.letterSpacing} min={-4} max={16} step={0.5} display={`${el.letterSpacing}`} onChange={(v) => onUpdateElement(el.id, { letterSpacing: v })} />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <ColorSwatch label="Color texto" value={el.color} onChange={(v) => onUpdateElement(el.id, { color: v, imageFill: null, maskGroupId: null })} />
            <ColorSwatch
              label="Fondo pill"
              value={el.bgColor === 'transparent' ? '#FFB800' : el.bgColor}
              onChange={(v) => onUpdateElement(el.id, { bgColor: v })}
            />
          </div>
          {el.bgColor !== 'transparent' && (
            <div className="flex items-center justify-between gap-2">
              <Slider label="Redondeo pill" value={el.bgRadius} min={0} max={60} step={2} display={`${el.bgRadius}px`} onChange={(v) => onUpdateElement(el.id, { bgRadius: v })} />
              <button
                type="button"
                onClick={() => onUpdateElement(el.id, { bgColor: 'transparent' })}
                className="shrink-0 rounded-lg bg-[#FFEBE6] px-2.5 py-1 text-[10px] font-bold text-[#B92E10]"
              >
                Sin fondo
              </button>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <ColorSwatch label="Contorno" value={el.strokeColor === 'transparent' ? '#1F1A17' : el.strokeColor} onChange={(v) => onUpdateElement(el.id, { strokeColor: v, strokeWidth: el.strokeWidth || 4 })} />
            <Slider label="Grosor" value={el.strokeWidth} min={0} max={16} step={1} display={`${el.strokeWidth}px`} onChange={(v) => onUpdateElement(el.id, { strokeWidth: v })} />
          </div>
        </section>

        <ImageFillBox
          title="Rellenar letras con imagen"
          imageFill={(el as TextCanvasElement).imageFill ?? null}
          uploadedPhotos={uploadedPhotos}
          onPickFile={(e) => handleFilePick(e, (url) => updateFill({ src: url, zoom: 1, offsetX: 0, offsetY: 0, mode: 'element' }))}
          onSelectUrl={(url) => updateFill({ src: url, zoom: 1, offsetX: 0, offsetY: 0, mode: 'element' })}
          onChange={(patch) => el.imageFill && updateFill({ ...el.imageFill, ...patch })}
          onClear={() => updateFill(null)}
        />
      </div>
    );
  }

  // STICKER
  if (el.type === 'sticker') {
    const updateFill = (fill: ImageFillConfig | null) => onUpdateElement(el.id, { imageFill: fill, maskGroupId: null });
    return (
      <div className="space-y-4">
        {commonHeader}
        <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Sticker vectorial
          </h4>
          {(el.sticker === 'starburst' || el.sticker === 'speech_bubble' || el.sticker === 'badge_ribbon') && (
            <input
              value={el.label ?? ''}
              onChange={(e) => onUpdateElement(el.id, { label: e.target.value })}
              placeholder="Texto del sello..."
              className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-xs font-bold outline-none"
            />
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <ColorSwatch label="Color 1" value={el.color} onChange={(v) => onUpdateElement(el.id, { color: v, imageFill: null })} />
            <ColorSwatch label="Color 2" value={el.secondaryColor} onChange={(v) => onUpdateElement(el.id, { secondaryColor: v })} />
          </div>
        </section>
        <ImageFillBox
          title="Rellenar sticker con imagen"
          imageFill={el.imageFill ?? null}
          uploadedPhotos={uploadedPhotos}
          onPickFile={(e) => handleFilePick(e, (url) => updateFill({ src: url, zoom: 1, offsetX: 0, offsetY: 0, mode: 'element' }))}
          onSelectUrl={(url) => updateFill({ src: url, zoom: 1, offsetX: 0, offsetY: 0, mode: 'element' })}
          onChange={(patch) => el.imageFill && updateFill({ ...el.imageFill, ...patch })}
          onClear={() => updateFill(null)}
        />
      </div>
    );
  }

  // LÍNEA
  return (
    <div className="space-y-4">
      {commonHeader}
      <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
        <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
          Línea / Separador
        </h4>
        <div className="flex flex-wrap gap-1.5">
          {LINE_STYLES.map((ls) => (
            <button
              key={ls.key}
              type="button"
              onClick={() => onUpdateElement(el.id, { lineStyle: ls.key })}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${el.lineStyle === ls.key ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
            >
              {ls.label}
            </button>
          ))}
        </div>
        <ColorSwatch label="Color" value={el.color} onChange={(v) => onUpdateElement(el.id, { color: v })} />
        <Slider label="Grosor" value={el.strokeWidth} min={2} max={28} step={1} display={`${el.strokeWidth}px`} onChange={(v) => onUpdateElement(el.id, { strokeWidth: v })} />
      </section>
    </div>
  );
}

function ImageFillBox({
  title,
  imageFill,
  uploadedPhotos,
  onPickFile,
  onSelectUrl,
  onChange,
  onClear,
}: {
  title: string;
  imageFill: ImageFillConfig | null;
  uploadedPhotos: string[];
  onPickFile: (e: ChangeEvent<HTMLInputElement>) => void;
  onSelectUrl: (url: string) => void;
  onChange: (patch: Partial<ImageFillConfig>) => void;
  onClear: () => void;
}) {
  return (
    <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#2558FF]">
          {title}
        </h4>
        {imageFill && (
          <button type="button" onClick={onClear} className="text-[11px] font-bold text-[#B92E10]">
            Quitar
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {uploadedPhotos.map((url, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectUrl(url)}
            className={`h-11 w-11 overflow-hidden rounded-xl border-2 ${
              imageFill?.src === url ? 'border-[#2558FF]' : 'border-transparent hover:border-[#FF5A36]'
            }`}
          >
            <img src={url} alt={`Foto ${idx + 1}`} className="h-full w-full object-cover" />
          </button>
        ))}
        <label className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-[#1F1A17]/20 bg-[#F7EFE3] hover:border-[#2558FF]">
          <Upload className="h-4 w-4" />
          <input type="file" accept="image/*" onChange={onPickFile} className="hidden" />
        </label>
      </div>
      {imageFill && (
        <div className="space-y-2.5 border-t border-[#1F1A17]/8 pt-2.5">
          <div className="grid grid-cols-2 gap-1.5">
            {(['element', 'canvas'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onChange({ mode: m })}
                className={`rounded-lg py-1.5 text-[11px] font-bold ${imageFill.mode === m ? 'bg-[#2558FF] text-[#FFFBF5]' : 'bg-[#F7EFE3]'}`}
              >
                {m === 'element' ? 'Solo forma' : 'Lienzo fijo'}
              </button>
            ))}
          </div>
          <Slider label="Zoom" value={imageFill.zoom} min={0.7} max={3} step={0.05} display={`${Math.round(imageFill.zoom * 100)}%`} onChange={(v) => onChange({ zoom: v })} />
          <div className="grid grid-cols-2 gap-3">
            <Slider label="Pos X" value={imageFill.offsetX} min={-45} max={45} step={1} display={`${imageFill.offsetX}%`} onChange={(v) => onChange({ offsetX: v })} />
            <Slider label="Pos Y" value={imageFill.offsetY} min={-45} max={45} step={1} display={`${imageFill.offsetY}%`} onChange={(v) => onChange({ offsetY: v })} />
          </div>
        </div>
      )}
    </section>
  );
}

function ColorSwatch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-[#F7EFE3]/75 px-2.5 py-2 text-[11px] font-semibold">
      <span className="truncate pr-1">{label}</span>
      <input type="color" value={value.startsWith('#') ? value : '#1F1A17'} onChange={(e) => onChange(e.target.value)} className="h-5 w-5 shrink-0 cursor-pointer border-0 bg-transparent" />
    </label>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-[#5C5047]">{label}</span>
        <span className="font-mono font-medium text-[#1F1A17]">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider w-full"
      />
    </div>
  );
}
