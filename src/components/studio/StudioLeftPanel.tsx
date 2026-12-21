import { DragEvent, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ImagePlus,
  Layers,
  Lock,
  Minus,
  Shapes,
  Sparkles,
  Trash2,
  Type,
  Unlock,
  UploadCloud,
} from 'lucide-react';
import { LineThumb, ShapeThumb, StickerThumb } from '../ElementThumb';
import { LINE_LIBRARY, SHAPE_LIBRARY, STICKER_LIBRARY } from './catalog';
import {
  CanvasElement,
  ClientProfile,
  LearnedRule,
  LineStyle,
  ShapeKind,
  StickerKind,
} from '../../types/studio';

export type LeftTab = 'elements' | 'layers' | 'rules';

interface StudioLeftPanelProps {
  leftTab: LeftTab;
  onChangeTab: (tab: LeftTab) => void;
  elements: CanvasElement[];
  selectedIds: string[];
  uploadedPhotos: string[];
  activeClient?: ClientProfile;
  clientRules: LearnedRule[];
  onAddFiles: (files: FileList | File[]) => void;
  onInsertPhoto: (url: string, label: string) => void;
  onAddTextPreset: (preset: 'title' | 'subtitle' | 'pill' | 'hand') => void;
  onAddShape: (shape: ShapeKind, label: string) => void;
  onAddSticker: (sticker: StickerKind, label: string, defaultText?: string) => void;
  onAddLine: (lineStyle: LineStyle, label: string) => void;
  onSelectIds: (ids: string[]) => void;
  onFocusProps: () => void;
  onApplySharedMaskFromFirstPhoto: () => void;
  onMoveLayer: (id: string, dir: 'up' | 'down') => void;
  onUpdateElement: (id: string, patch: Partial<CanvasElement>) => void;
  onApplyRule: (rule: LearnedRule) => void;
  onDeleteRule: (id: string) => void;
}

export function StudioLeftPanel({
  leftTab,
  onChangeTab,
  elements,
  selectedIds,
  uploadedPhotos,
  activeClient,
  clientRules,
  onAddFiles,
  onInsertPhoto,
  onAddTextPreset,
  onAddShape,
  onAddSticker,
  onAddLine,
  onSelectIds,
  onFocusProps,
  onApplySharedMaskFromFirstPhoto,
  onMoveLayer,
  onUpdateElement,
  onApplyRule,
  onDeleteRule,
}: StudioLeftPanelProps) {
  const multiFileRef = useRef<HTMLInputElement | null>(null);
  const [draggingFile, setDraggingFile] = useState(false);
  const [openSections, setOpenSections] = useState({
    photos: true,
    texts: true,
    shapes: true,
    stickers: false,
    lines: false,
  });

  const toggleSection = (key: keyof typeof openSections) =>
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDraggingFile(false);
    if (e.dataTransfer.files?.length) onAddFiles(e.dataTransfer.files);
  };

  return (
    <aside className="flex min-h-0 w-[300px] shrink-0 flex-col border-r border-[#1F1A17]/10 bg-[#FFFBF5] xl:w-[320px]">
      <div className="relative z-20 grid shrink-0 grid-cols-3 border-b border-[#1F1A17]/10 bg-[#FFFBF5] p-1.5">
        {(
          [
            ['elements', 'Elementos', Shapes],
            ['layers', `Capas (${elements.length})`, Layers],
            ['rules', 'Reglas', Sparkles],
          ] as const
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => onChangeTab(key)}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition ${
              leftTab === key ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'text-[#5C5047] hover:bg-[#F7EFE3]'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-3.5 studio-scroll space-y-5">
        {leftTab === 'elements' && (
          <>
            {/* SUBIR VARIAS IMÁGENES (DESPLEGABLE) */}
            <section className="border-b border-[#1F1A17]/8 pb-3">
              <button
                type="button"
                onClick={() => toggleSection('photos')}
                className="mb-2 flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
                  <ImageIcon className="h-3.5 w-3.5 text-[#FF5A36]" />
                  <span>Fotos ({uploadedPhotos.length})</span>
                </span>
                {openSections.photos ? (
                  <ChevronDown className="h-4 w-4 text-[#6C6057]" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#6C6057]" />
                )}
              </button>
              {openSections.photos && (
                <>
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDraggingFile(true);
                    }}
                    onDragLeave={() => setDraggingFile(false)}
                    onDrop={handleDrop}
                    onClick={() => multiFileRef.current?.click()}
                    className={`cursor-pointer rounded-2xl border-2 border-dashed p-3.5 text-center transition ${
                      draggingFile
                        ? 'border-[#FF5A36] bg-[#FFEBE6]'
                        : 'border-[#1F1A17]/18 bg-[#F7EFE3]/60 hover:border-[#2558FF]'
                    }`}
                  >
                    <input
                      ref={multiFileRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        if (e.target.files) onAddFiles(e.target.files);
                        e.target.value = '';
                      }}
                      className="hidden"
                    />
                    <UploadCloud className="mx-auto h-5 w-5 text-[#FF5A36]" />
                    <p className="mt-1 font-display text-xs font-bold">Subir 1 o varias fotos</p>
                    <p className="text-[10px] text-[#6C6057]">
                      Arrastrá archivos o hacé clic
                    </p>
                  </div>

                  <div className="mt-2.5 grid grid-cols-4 gap-1.5">
                    {uploadedPhotos.map((url, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => onInsertPhoto(url, `Foto ${idx + 1}`)}
                        title="Insertar esta imagen en el lienzo"
                        className="group relative aspect-square overflow-hidden rounded-xl border border-[#1F1A17]/10 hover:border-[#2558FF]"
                      >
                        <img
                          src={url}
                          alt={`Foto ${idx + 1}`}
                          draggable={false}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center bg-[#1F1A17]/0 text-transparent transition group-hover:bg-[#1F1A17]/35 group-hover:text-[#FFFBF5]">
                          <ImagePlus className="h-3.5 w-3.5" />
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </section>

            {/* TEXTOS */}
            <section className="border-b border-[#1F1A17]/8 pb-3">
              <button
                type="button"
                onClick={() => toggleSection('texts')}
                className="mb-2 flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
                  <Type className="h-3.5 w-3.5 text-[#2558FF]" />
                  <span>Textos</span>
                </span>
                {openSections.texts ? (
                  <ChevronDown className="h-4 w-4 text-[#6C6057]" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#6C6057]" />
                )}
              </button>
              {openSections.texts && (
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAddTextPreset('title')}
                    className="rounded-xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-2.5 text-left hover:border-[#FF5A36]"
                  >
                    <div className="font-['Bebas_Neue'] text-base leading-none">TITULAR</div>
                    <div className="text-[10px] text-[#6C6057]">Bebas Neue</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTextPreset('subtitle')}
                    className="rounded-xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-2.5 text-left hover:border-[#FF5A36]"
                  >
                    <div className="text-xs font-bold">Subtítulo</div>
                    <div className="text-[10px] text-[#6C6057]">DM Sans</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTextPreset('pill')}
                    className="rounded-xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-2.5 text-left hover:border-[#FF5A36]"
                  >
                    <span className="inline-block rounded-full bg-[#FFB800] px-2 py-0.5 text-[9px] font-extrabold">
                      ETIQUETA
                    </span>
                    <div className="mt-0.5 text-[10px] text-[#6C6057]">Con fondo</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAddTextPreset('hand')}
                    className="rounded-xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-2.5 text-left hover:border-[#FF5A36]"
                  >
                    <div className="font-['Caveat'] text-lg font-bold leading-none text-[#FF5A36]">
                      Manuscrita
                    </div>
                    <div className="text-[10px] text-[#6C6057]">Caveat</div>
                  </button>
                </div>
              )}
            </section>

            {/* FORMAS */}
            <section className="border-b border-[#1F1A17]/8 pb-3">
              <button
                type="button"
                onClick={() => toggleSection('shapes')}
                className="mb-2 flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
                  <Shapes className="h-3.5 w-3.5 text-[#FF5A36]" />
                  <span>Formas ({SHAPE_LIBRARY.length})</span>
                </span>
                {openSections.shapes ? (
                  <ChevronDown className="h-4 w-4 text-[#6C6057]" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#6C6057]" />
                )}
              </button>
              {openSections.shapes && (
                <div className="grid grid-cols-3 gap-1.5">
                  {SHAPE_LIBRARY.map((s) => (
                    <button
                      key={s.key}
                      type="button"
                      onClick={() => onAddShape(s.key, s.label)}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-2 transition hover:-translate-y-0.5 hover:border-[#FF5A36] hover:bg-[#FFEBE6]/45"
                    >
                      <ShapeThumb shape={s.key} color={activeClient?.primaryColor || '#FF5A36'} />
                      <span className="truncate text-[10px] font-bold text-[#3E352F]">{s.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* STICKERS */}
            <section className="border-b border-[#1F1A17]/8 pb-3">
              <button
                type="button"
                onClick={() => toggleSection('stickers')}
                className="mb-2 flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
                  <Sparkles className="h-3.5 w-3.5 text-[#FFB800]" />
                  <span>Stickers ({STICKER_LIBRARY.length})</span>
                </span>
                {openSections.stickers ? (
                  <ChevronDown className="h-4 w-4 text-[#6C6057]" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#6C6057]" />
                )}
              </button>
              {openSections.stickers && (
                <div className="grid grid-cols-2 gap-1.5">
                  {STICKER_LIBRARY.map((st) => (
                    <button
                      key={st.key}
                      type="button"
                      onClick={() => onAddSticker(st.key, st.label, st.defaultText)}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-2 transition hover:-translate-y-0.5 hover:border-[#2558FF] hover:bg-[#E8EEFF]/45"
                    >
                      <StickerThumb
                        sticker={st.key}
                        color={activeClient?.secondaryColor || '#FFB800'}
                        secondary={activeClient?.accentColor || '#1F1A17'}
                      />
                      <span className="truncate text-[10px] font-bold text-[#3E352F]">
                        {st.label}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* LÍNEAS */}
            <section>
              <button
                type="button"
                onClick={() => toggleSection('lines')}
                className="mb-2 flex w-full items-center justify-between text-left"
              >
                <span className="flex items-center gap-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
                  <Minus className="h-3.5 w-3.5 text-[#14A86B]" />
                  <span>Líneas ({LINE_LIBRARY.length})</span>
                </span>
                {openSections.lines ? (
                  <ChevronDown className="h-4 w-4 text-[#6C6057]" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-[#6C6057]" />
                )}
              </button>
              {openSections.lines && (
                <div className="grid grid-cols-2 gap-1.5">
                  {LINE_LIBRARY.map((ln) => (
                    <button
                      key={ln.key}
                      type="button"
                      onClick={() => onAddLine(ln.key, ln.label)}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-2 transition hover:-translate-y-0.5 hover:border-[#14A86B] hover:bg-[#E8FBF2]/55"
                    >
                      <LineThumb
                        lineStyle={ln.key}
                        color={activeClient?.accentColor || '#1F1A17'}
                      />
                      <span className="text-[10px] font-bold text-[#3E352F]">{ln.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {leftTab === 'layers' && (
          <div className="space-y-3">
            <p className="text-[11px] leading-relaxed text-[#6C6057]">
              Marcá 2 o más formas/textos/stickers para aplicarles la misma imagen de fondo.
            </p>

            {selectedIds.length >= 2 && (
              <button
                type="button"
                onClick={onApplySharedMaskFromFirstPhoto}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#2558FF] py-2 text-xs font-bold text-[#FFFBF5] hover:bg-[#1b46d9]"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                <span>Rellenar selección con imagen</span>
              </button>
            )}

            <div className="space-y-1.5">
              {[...elements].reverse().map((el) => {
                const isSel = selectedIds.includes(el.id);
                return (
                  <div
                    key={el.id}
                    className={`flex items-center gap-1.5 rounded-xl border p-2 transition ${
                      isSel
                        ? 'border-[#2558FF] bg-[#E8EEFF]/70'
                        : 'border-[#1F1A17]/10 bg-[#FFFFFF]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() =>
                        onSelectIds(
                          selectedIds.includes(el.id)
                            ? selectedIds.filter((id) => id !== el.id)
                            : [...selectedIds, el.id]
                        )
                      }
                      className="h-3.5 w-3.5 accent-[#2558FF]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSelectIds([el.id]);
                        onFocusProps();
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-[11px] font-bold text-[#1F1A17]">{el.name}</div>
                      <div className="font-mono text-[9px] uppercase text-[#6C6057]">
                        {el.type}
                        {el.maskGroupId ? ' · máscara' : ''}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveLayer(el.id, 'up')}
                      title="Subir capa"
                      className="rounded p-1 hover:bg-[#F7EFE3]"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveLayer(el.id, 'down')}
                      title="Bajar capa"
                      className="rounded p-1 hover:bg-[#F7EFE3]"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateElement(el.id, { visible: !el.visible })}
                      className="rounded p-1 hover:bg-[#F7EFE3]"
                    >
                      {el.visible ? (
                        <Eye className="h-3 w-3" />
                      ) : (
                        <EyeOff className="h-3 w-3 opacity-40" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateElement(el.id, { locked: !el.locked })}
                      className="rounded p-1 hover:bg-[#F7EFE3]"
                    >
                      {el.locked ? (
                        <Lock className="h-3 w-3 text-[#FF5A36]" />
                      ) : (
                        <Unlock className="h-3 w-3 opacity-40" />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {leftTab === 'rules' && (
          <div className="space-y-2">
            {clientRules.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[#1F1A17]/15 p-3 text-xs text-[#6C6057]">
                Guardá tus instrucciones favoritas desde la pestaña Asistente IA.
              </p>
            ) : (
              clientRules.map((rule) => (
                <div
                  key={rule.id}
                  className="rounded-xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onApplyRule(rule)}
                      className="flex-1 text-left"
                    >
                      <div className="font-display text-xs font-bold text-[#1F1A17]">
                        {rule.title}
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#6C6057]">{rule.summary}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRule(rule.id)}
                      className="rounded p-1 text-[#6C6057] hover:bg-[#FFEBE6] hover:text-[#B92E10]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
