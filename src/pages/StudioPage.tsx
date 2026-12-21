import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FolderArchive,
  Play,
  Plus,
  SlidersHorizontal,
  Sparkles,
  SplitSquareHorizontal,
  Wand2,
} from 'lucide-react';
import { CalendarModal } from '../components/CalendarModal';
import { ClientModal } from '../components/ClientModal';
import { CropModal } from '../components/CropModal';
import { InteractiveCanvas } from '../components/InteractiveCanvas';
import { JsonTransferModal } from '../components/JsonTransferModal';
import { PropertiesPanel } from '../components/PropertiesPanel';
import { RemoveBgModal } from '../components/RemoveBgModal';
import { SaveDesignModal } from '../components/SaveDesignModal';
import { TelegramModal } from '../components/TelegramModal';
import { StudioAiPanel } from '../components/studio/StudioAiPanel';
import { LeftTab, StudioLeftPanel } from '../components/studio/StudioLeftPanel';
import { StudioSavedPanel } from '../components/studio/StudioSavedPanel';
import { StudioTemplatesStrip, TemplateFilter } from '../components/studio/StudioTemplatesStrip';
import { StudioTopBar } from '../components/studio/StudioTopBar';
import { runAiInstruction, testAiConnection } from '../lib/aiAssistant';
import { PLATFORMS, PLATFORM_LIST, applyRecipePatch } from '../lib/defaults';
import { makeDemoPhotoDataUrl, readFileAsResizedDataUrl } from '../lib/imageTools';
import { switchPlatformKeepingContent } from '../lib/platformLayouts';
import {
  downloadAnimatedGif,
  downloadAnimatedVideo,
  downloadCarouselSlidesZip,
  downloadSingleImage,
  downloadVariantsZip,
  exportRecipeDataUrl,
  loadImageElement,
  normalizeRecipe,
  splitImageIntoTwoSlides,
} from '../lib/renderer';
import {
  deleteClient,
  deleteDesign,
  deleteRule,
  fetchClients,
  fetchDesigns,
  fetchRules,
  loadAiSettings,
  saveDesign,
  saveRule,
  signOutStudio,
  toggleDesignPublished,
  upsertClient,
} from '../lib/storage';
import { loadTelegramSettings, sendImageToTelegram } from '../lib/telegram';
import {
  buildDiverseTemplates,
  cloneElements,
  makeImageEl,
  makeLineEl,
  makeShapeEl,
  makeStickerEl,
  makeTextEl,
  nextId,
} from '../lib/templates';
import {
  AiSettings,
  AiSuggestion,
  AuthSession,
  CanvasElement,
  CarouselSlide,
  ClientProfile,
  DesignRecipe,
  ImageCanvasElement,
  LearnedRule,
  LineStyle,
  MaskGroupConfig,
  PlatformKey,
  SavedDesign,
  ShapeKind,
  StickerKind,
  TelegramSettings,
  TemplateVariant,
} from '../types/studio';

interface StudioPageProps {
  session: AuthSession;
  onLogout: () => void;
}

type RightTab = 'props' | 'ai' | 'saved';

function cloneRecipeDeep(raw: DesignRecipe): DesignRecipe {
  const normalized = normalizeRecipe(raw);
  const maskGroups: DesignRecipe['maskGroups'] = {};
  for (const [k, v] of Object.entries(normalized.maskGroups ?? {})) {
    maskGroups[k] = { ...v };
  }
  return {
    ...normalized,
    elements: cloneElements(normalized.elements),
    maskGroups,
  };
}

export function StudioPage({ session, onLogout }: StudioPageProps) {
  const [clients, setClients] = useState<ClientProfile[]>([]);
  const [activeClientId, setActiveClientId] = useState('');
  const [rules, setRules] = useState<LearnedRule[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesign[]>([]);

  const [uploadedPhotos, setUploadedPhotos] = useState<string[]>(() => [
    makeDemoPhotoDataUrl('coffee'),
    makeDemoPhotoDataUrl('abstract'),
    makeDemoPhotoDataUrl('studio'),
  ]);

  const [recipe, setRecipe] = useState<DesignRecipe>(() =>
    buildDiverseTemplates('instagram_feed', undefined, [
      makeDemoPhotoDataUrl('coffee'),
      makeDemoPhotoDataUrl('abstract'),
      makeDemoPhotoDataUrl('studio'),
    ])[0].recipe
  );
  const [historyPast, setHistoryPast] = useState<DesignRecipe[]>([]);
  const [historyFuture, setHistoryFuture] = useState<DesignRecipe[]>([]);

  const [templates, setTemplates] = useState<TemplateVariant[]>([]);
  const [activeTemplateId, setActiveTemplateId] = useState('tpl-editorial');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [clipboardCount, setClipboardCount] = useState(0);
  const clipboardRef = useRef<{
    elements: CanvasElement[];
    maskGroups: Record<string, MaskGroupConfig>;
    sourceSlideIdx: number;
    pasteStep: number;
  } | null>(null);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);

  const [leftTab, setLeftTab] = useState<LeftTab>('elements');
  const [rightTab, setRightTab] = useState<RightTab>('props');
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [showBottomStrip, setShowBottomStrip] = useState(true);
  const [templateFilter, setTemplateFilter] = useState<TemplateFilter>('Todas');
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg' | 'webp'>('png');

  // Animación en vivo + exportación a video/GIF
  const [isPlayingAnim, setIsPlayingAnim] = useState(false);
  const [animTimeSec, setAnimTimeSec] = useState<number | undefined>(undefined);
  const [recordingVideo, setRecordingVideo] = useState(false);
  const [exportingGif, setExportingGif] = useState(false);
  const [busyExport, setBusyExport] = useState(false);

  // IA
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [aiTesting, setAiTesting] = useState(false);
  const [aiHistory, setAiHistory] = useState<AiSuggestion[]>([]);
  const [latestCaption, setLatestCaption] = useState('');
  const [latestHashtags, setLatestHashtags] = useState<string[]>([]);

  // Carrusel multi-placa
  const [slides, setSlides] = useState<CarouselSlide[]>([]);
  const [activeSlideIdx, setActiveSlideIdx] = useState(0);

  // Modales y notificaciones
  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientProfile | null>(null);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [telegramModalOpen, setTelegramModalOpen] = useState(false);
  const [telegramSettings, setTelegramSettings] = useState<TelegramSettings>(() => loadTelegramSettings());
  const [cropTargetId, setCropTargetId] = useState<string | null>(null);
  const [removeBgTargetId, setRemoveBgTargetId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const activeClient = useMemo(
    () => clients.find((c) => c.id === activeClientId) ?? clients[0],
    [clients, activeClientId]
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    setTimeout(() => setToast((cur) => (cur === message ? null : cur)), 2800);
  }, []);

  const commitRecipe = useCallback((updater: (prev: DesignRecipe) => DesignRecipe) => {
    setRecipe((prev) => {
      const next = updater(prev);
      setHistoryPast((past) => [...past.slice(-24), prev]);
      setHistoryFuture([]);
      return next;
    });
  }, []);

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((future) => [recipe, ...future.slice(0, 24)]);
      setRecipe(previous);
      return past.slice(0, -1);
    });
  }, [recipe]);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((past) => [...past.slice(-24), recipe]);
      setRecipe(next);
      return future.slice(1);
    });
  }, [recipe]);

  // Carga inicial
  useEffect(() => {
    Promise.all([fetchClients(), fetchRules(), fetchDesigns(false)]).then(
      ([loadedClients, loadedRules, loadedDesigns]) => {
        setClients(loadedClients);
        setRules(loadedRules);
        setSavedDesigns(loadedDesigns);
        const first = loadedClients[0];
        if (first) {
          setActiveClientId(first.id);
          setLatestHashtags(first.defaultHashtags);
        }
        const built = buildDiverseTemplates('instagram_feed', first, uploadedPhotos);
        setTemplates(built);
        setRecipe(built[0].recipe);
        setActiveTemplateId(built[0].id);
      }
    );
  }, []);

  useEffect(() => {
    if (clients.length === 0) return;
    setTemplates(buildDiverseTemplates(recipe.platform, activeClient, uploadedPhotos));
  }, [activeClient, recipe.platform, uploadedPhotos, clients.length]);

  useEffect(() => {
    let alive = true;
    if (activeClient?.logoUrl) {
      loadImageElement(activeClient.logoUrl)
        .then((img) => alive && setLogoImage(img))
        .catch(() => alive && setLogoImage(null));
    } else {
      setLogoImage(null);
    }
    return () => {
      alive = false;
    };
  }, [activeClient?.logoUrl]);

  useEffect(() => {
    setSlides((prev) => {
      if (prev.length === 0) return [{ id: 'slide-1', name: 'Placa 1', recipe }];
      return prev.map((s, idx) => (idx === activeSlideIdx ? { ...s, recipe } : s));
    });
  }, [recipe, activeSlideIdx]);

  useEffect(() => {
    if (!isPlayingAnim) {
      setAnimTimeSec(undefined);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const tick = () => {
      setAnimTimeSec(((performance.now() - start) / 1000) % 4);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlayingAnim]);

  // --- PORTAPAPELES INTERNO (COPIAR / PEGAR ELEMENTOS EXACTOS) ---
  const handleCopySelected = useCallback(() => {
    const picked = recipe.elements.filter((el) => selectedIds.includes(el.id));
    if (picked.length === 0) return;
    const cloned = cloneElements(picked);
    const copiedMasks: Record<string, MaskGroupConfig> = {};
    for (const el of cloned) {
      if (el.maskGroupId && recipe.maskGroups?.[el.maskGroupId]) {
        copiedMasks[el.maskGroupId] = { ...recipe.maskGroups[el.maskGroupId] };
      }
    }
    clipboardRef.current = {
      elements: cloned,
      maskGroups: copiedMasks,
      sourceSlideIdx: activeSlideIdx,
      pasteStep: 0,
    };
    setClipboardCount(cloned.length);
    navigator.clipboard?.writeText('__MP_STUDIO_ELEMENTS__').catch(() => {});
    showToast(
      cloned.length === 1
        ? `Copiado: ${cloned[0].name} (Ctrl+V para pegar)`
        : `${cloned.length} elementos copiados (Ctrl+V para pegar)`
    );
  }, [recipe.elements, recipe.maskGroups, selectedIds, activeSlideIdx, showToast]);

  const handlePasteElements = useCallback(() => {
    const clip = clipboardRef.current;
    if (!clip || clip.elements.length === 0) return;
    const sameSlide = clip.sourceSlideIdx === activeSlideIdx;
    const step = sameSlide ? clip.pasteStep + 1 : 0;
    const offset = sameSlide ? step * 3 : 0;
    if (sameSlide) clip.pasteStep = step;

    const maskIdMap = new Map<string, string>();
    const newMasks: Record<string, MaskGroupConfig> = {};
    for (const [oldId, group] of Object.entries(clip.maskGroups)) {
      const freshId = nextId('mask');
      maskIdMap.set(oldId, freshId);
      newMasks[freshId] = { ...group, id: freshId };
    }

    const pasted: CanvasElement[] = cloneElements(clip.elements).map((el) => ({
      ...el,
      id: nextId(el.type.slice(0, 3)),
      x: Number((offset === 0 ? el.x : el.x + offset).toFixed(2)),
      y: Number((offset === 0 ? el.y : el.y + offset).toFixed(2)),
      maskGroupId: el.maskGroupId ? maskIdMap.get(el.maskGroupId) ?? null : null,
    })) as CanvasElement[];

    commitRecipe((prev) => ({
      ...prev,
      maskGroups: { ...(prev.maskGroups ?? {}), ...newMasks },
      elements: [...prev.elements, ...pasted],
    }));
    setSelectedIds(pasted.map((el) => el.id));
    setRightTab('props');
    showToast(
      pasted.length === 1
        ? `Pegado con mismo tamaño: ${pasted[0].name}`
        : `${pasted.length} elementos pegados`
    );
  }, [activeSlideIdx, commitRecipe, showToast]);

  // --- IMÁGENES ---
  const handleUploadPhotoFile = async (file: File): Promise<string> => {
    const dataUrl = await readFileAsResizedDataUrl(file, 1600);
    setUploadedPhotos((prev) => [dataUrl, ...prev].slice(0, 18));
    return dataUrl;
  };

  const handleAddFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    if (list.length === 0) {
      showToast('Elegí uno o más archivos de imagen (JPG, PNG, WEBP).');
      return;
    }
    const newUrls: string[] = [];
    for (const f of list) newUrls.push(await handleUploadPhotoFile(f));
    commitRecipe((prev) => ({
      ...prev,
      elements: [
        ...prev.elements,
        ...newUrls.map((src, i) =>
          makeImageEl({
            name: list[i]?.name?.replace(/\.[^.]+$/, '').slice(0, 18) || `Foto ${i + 1}`,
            src,
            x: 14 + i * 5,
            y: 16 + i * 5,
            w: 62,
            h: 48,
            borderRadius: 24,
            shadow: true,
          })
        ),
      ],
    }));
    showToast(newUrls.length === 1 ? 'Imagen agregada al lienzo.' : `${newUrls.length} imágenes agregadas.`);
  };

  const handleInsertPhoto = (src: string, label = 'Imagen') => {
    const el = makeImageEl({ name: label, src, x: 16, y: 18, w: 58, h: 45, borderRadius: 22, shadow: true });
    commitRecipe((prev) => ({ ...prev, elements: [...prev.elements, el] }));
    setSelectedIds([el.id]);
    setRightTab('props');
  };

  // --- PORTAPAPELES DEL SISTEMA Y ATAJOS ---
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;
      const files: File[] = [];
      for (const item of Array.from(e.clipboardData?.items ?? [])) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        handleAddFiles(files);
        return;
      }
      if (clipboardRef.current?.elements.length) {
        e.preventDefault();
        handlePasteElements();
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c' && selectedIds.length > 0) {
        e.preventDefault();
        handleCopySelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setSelectedIds(recipe.elements.filter((el) => el.visible && !el.locked).map((el) => el.id));
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedIds.length > 0) {
        e.preventDefault();
        handleDuplicateSelected();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault();
        handleDeleteSelected();
      } else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && selectedIds.length > 0) {
        e.preventDefault();
        const step = e.shiftKey ? 3 : 0.8;
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
        setRecipe((prev) => ({
          ...prev,
          elements: prev.elements.map((el) =>
            selectedIds.includes(el.id) && !el.locked
              ? { ...el, x: Number((el.x + dx).toFixed(2)), y: Number((el.y + dy).toFixed(2)) }
              : el
          ),
        }));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIds, handleUndo, handleRedo, handleCopySelected, recipe.elements]);

  // --- OPERACIONES DE ELEMENTOS Y CAPAS ---
  const handleUpdateElements = useCallback(
    (updater: (els: CanvasElement[]) => CanvasElement[], commitHistory = false) => {
      if (commitHistory) {
        setHistoryPast((past) => [...past.slice(-24), recipe]);
        setHistoryFuture([]);
      }
      setRecipe((prev) => ({ ...prev, elements: updater(prev.elements) }));
    },
    [recipe]
  );

  const handleUpdateElement = (id: string, patch: Partial<CanvasElement>) => {
    setRecipe((prev) => ({
      ...prev,
      elements: prev.elements.map((el) => (el.id === id ? ({ ...el, ...patch } as CanvasElement) : el)),
    }));
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) return;
    commitRecipe((prev) => ({
      ...prev,
      elements: prev.elements.filter((el) => !selectedIds.includes(el.id)),
    }));
    setSelectedIds([]);
  };

  const handleDuplicateSelected = () => {
    if (selectedIds.length === 0) return;
    const copies = cloneElements(recipe.elements.filter((el) => selectedIds.includes(el.id))).map((el) => ({
      ...el,
      id: nextId(el.type.slice(0, 3)),
      name: `${el.name} copia`,
      x: Number((el.x + 3.5).toFixed(2)),
      y: Number((el.y + 3.5).toFixed(2)),
    })) as CanvasElement[];
    commitRecipe((prev) => ({ ...prev, elements: [...prev.elements, ...copies] }));
    setSelectedIds(copies.map((c) => c.id));
  };

  const handleBringToFront = () => {
    if (selectedIds.length === 0) return;
    commitRecipe((prev) => ({
      ...prev,
      elements: [
        ...prev.elements.filter((e) => !selectedIds.includes(e.id)),
        ...prev.elements.filter((e) => selectedIds.includes(e.id)),
      ],
    }));
  };

  const handleSendToBack = () => {
    if (selectedIds.length === 0) return;
    commitRecipe((prev) => ({
      ...prev,
      elements: [
        ...prev.elements.filter((e) => selectedIds.includes(e.id)),
        ...prev.elements.filter((e) => !selectedIds.includes(e.id)),
      ],
    }));
  };

  const handleMoveLayer = (id: string, dir: 'up' | 'down') => {
    commitRecipe((prev) => {
      const idx = prev.elements.findIndex((e) => e.id === id);
      const targetIdx = dir === 'up' ? idx + 1 : idx - 1;
      if (idx < 0 || targetIdx < 0 || targetIdx >= prev.elements.length) return prev;
      const next = [...prev.elements];
      const [item] = next.splice(idx, 1);
      next.splice(targetIdx, 0, item);
      return { ...prev, elements: next };
    });
  };

  // --- MÁSCARA COMPARTIDA ---
  const handleApplySharedMask = (src: string, scope: 'selection' | 'canvas' = 'selection') => {
    const maskableIds = recipe.elements
      .filter((e) => selectedIds.includes(e.id) && (e.type === 'shape' || e.type === 'text' || e.type === 'sticker'))
      .map((e) => e.id);
    if (maskableIds.length < 2) {
      showToast('Seleccioná al menos 2 formas, textos o stickers.');
      return;
    }
    const groupId = nextId('mask');
    commitRecipe((prev) => ({
      ...prev,
      maskGroups: {
        ...(prev.maskGroups ?? {}),
        [groupId]: { id: groupId, src, zoom: 1.05, offsetX: 0, offsetY: 0, scope, brightness: 1, contrast: 1.06, saturate: 1.08, grayscale: 0 },
      },
      elements: prev.elements.map((el) =>
        maskableIds.includes(el.id) ? ({ ...el, maskGroupId: groupId, imageFill: null } as CanvasElement) : el
      ),
    }));
    showToast(`Imagen aplicada como fondo compartido en ${maskableIds.length} elementos.`);
  };

  const handleUpdateMaskGroup = (groupId: string, patch: Partial<MaskGroupConfig>) => {
    setRecipe((prev) => ({
      ...prev,
      maskGroups: { ...prev.maskGroups, [groupId]: { ...prev.maskGroups[groupId], ...patch } },
    }));
  };

  const handleClearSharedMask = (groupId: string) => {
    commitRecipe((prev) => {
      const nextGroups = { ...prev.maskGroups };
      delete nextGroups[groupId];
      return {
        ...prev,
        maskGroups: nextGroups,
        elements: prev.elements.map((el) => (el.maskGroupId === groupId ? { ...el, maskGroupId: null } : el)),
      };
    });
    showToast('Fondo compartido quitado.');
  };

  // --- AGREGAR COMPONENTES ---
  const addElement = (el: CanvasElement) => {
    commitRecipe((prev) => ({ ...prev, elements: [...prev.elements, el] }));
    setSelectedIds([el.id]);
    setRightTab('props');
  };

  const addShape = (shape: ShapeKind, label: string) =>
    addElement(makeShapeEl({ name: label, shape, x: 30, y: 30, w: shape === 'circle' ? 32 : 38, h: 26, fill: activeClient?.primaryColor || '#FF5A36', borderRadius: shape === 'rounded' ? 32 : 0 }));

  const addSticker = (sticker: StickerKind, label: string, defaultText?: string) =>
    addElement(
      makeStickerEl({
        name: label,
        sticker,
        x: 34,
        y: 22,
        w: sticker === 'frame_corner' ? 88 : sticker === 'badge_ribbon' ? 40 : sticker === 'scribble_underline' ? 44 : 26,
        h: sticker === 'frame_corner' ? 88 : sticker === 'badge_ribbon' ? 6 : sticker === 'scribble_underline' ? 6 : sticker === 'tape' ? 7 : 18,
        color: sticker === 'tape' ? '#F3DF9A' : activeClient?.secondaryColor || '#FFB800',
        secondaryColor: activeClient?.accentColor || '#1F1A17',
        label: defaultText || '',
      })
    );

  const addLine = (lineStyle: LineStyle, label: string) =>
    addElement(makeLineEl({ name: label, lineStyle, x: 15, y: 48, w: 70, h: 6, color: activeClient?.accentColor || '#1F1A17', strokeWidth: 7 }));

  const addTextPreset = (preset: 'title' | 'subtitle' | 'pill' | 'hand') => {
    const map = {
      title: makeTextEl({ name: 'Título grande', text: 'TITULAR DE IMPACTO', x: 10, y: 38, w: 80, h: 14, fontFamily: 'Bebas Neue', fontSize: 98, fontWeight: '700', color: '#FFFBF5', align: 'center', shadow: true }),
      subtitle: makeTextEl({ name: 'Subtítulo', text: 'Agregá acá el detalle o llamado a la acción.', x: 12, y: 54, w: 76, h: 10, fontFamily: 'DM Sans', fontSize: 36, fontWeight: '600', color: '#1F1A17', align: 'center' }),
      pill: makeTextEl({ name: 'Etiqueta pill', text: 'NUEVO INGRESO', x: 24, y: 26, w: 52, h: 8, fontFamily: 'Montserrat', fontSize: 32, fontWeight: '800', color: '#1F1A17', bgColor: activeClient?.secondaryColor || '#FFB800', bgPadding: 14, bgRadius: 40, align: 'center' }),
      hand: makeTextEl({ name: 'Nota manuscrita', text: 'Hecho con onda', x: 18, y: 64, w: 64, h: 12, fontFamily: 'Caveat', fontSize: 82, fontWeight: '700', color: activeClient?.primaryColor || '#FF5A36', align: 'center' }),
    };
    addElement(map[preset]);
  };

  // --- CARRUSEL ---
  const handleAddSlide = () => {
    if (slides.length >= 10) return showToast('Máximo 10 placas por carrusel.');
    const copyRecipe = cloneRecipeDeep(recipe);
    const nextIdx = slides.length;
    setSlides((prev) => [...prev, { id: nextId('slide'), name: `Placa ${nextIdx + 1}`, recipe: copyRecipe }]);
    setActiveSlideIdx(nextIdx);
    setRecipe(copyRecipe);
    setSelectedIds([]);
    showToast(`Placa ${nextIdx + 1} agregada.`);
  };

  const handleSwitchSlide = (idx: number) => {
    const target = slides[idx];
    if (!target) return;
    setActiveSlideIdx(idx);
    setRecipe(target.recipe);
    setSelectedIds([]);
  };

  const handleRemoveSlide = (idx: number) => {
    if (slides.length <= 1) return;
    const next = slides.filter((_, i) => i !== idx);
    const nextActive = Math.min(idx, next.length - 1);
    setSlides(next);
    setActiveSlideIdx(nextActive);
    setRecipe(next[nextActive].recipe);
    setSelectedIds([]);
  };

  const handleSplitTwoSlides = async () => {
    const selImg = recipe.elements.find((e): e is ImageCanvasElement => e.type === 'image' && selectedIds.includes(e.id) && Boolean(e.src));
    const source = selImg?.src || uploadedPhotos[0];
    if (!source) return showToast('Subí una imagen primero para dividirla en 2 placas.');
    const { left, right } = await splitImageIntoTwoSlides(source);
    const slide1: DesignRecipe = {
      ...recipe,
      elements: [
        makeImageEl({ name: 'Mitad izquierda', src: left, x: 0, y: 0, w: 100, h: 100, borderRadius: 0, shadow: false }),
        makeTextEl({ name: 'Título placa 1', text: 'Deslizá para ver más', x: 8, y: 80, w: 84, h: 10, fontFamily: 'Bricolage Grotesque', fontSize: 56, fontWeight: '800', color: '#FFFBF5', shadow: true }),
      ],
    };
    const slide2: DesignRecipe = {
      ...recipe,
      elements: [
        makeImageEl({ name: 'Mitad derecha', src: right, x: 0, y: 0, w: 100, h: 100, borderRadius: 0, shadow: false }),
        makeTextEl({ name: 'Título placa 2', text: activeClient?.handle || '@estudio', x: 8, y: 84, w: 84, h: 8, fontFamily: 'JetBrains Mono', fontSize: 32, fontWeight: '700', color: '#FFFBF5', shadow: true }),
      ],
    };
    setSlides([
      { id: nextId('slide'), name: 'Continua 1/2', recipe: slide1 },
      { id: nextId('slide'), name: 'Continua 2/2', recipe: slide2 },
    ]);
    setActiveSlideIdx(0);
    setRecipe(slide1);
    setSelectedIds([]);
    showToast('2 placas continuas creadas.');
  };

  // --- EXPORTACIÓN / TELEGRAM / IA / CLIENTES ---
  const autoAnimateRecipe = (r: DesignRecipe): DesignRecipe =>
    r.elements.some((e) => e.animation && e.animation.preset !== 'none')
      ? r
      : {
          ...r,
          elements: r.elements.map((el, idx) => ({
            ...el,
            animation: { preset: el.type === 'sticker' ? 'wiggle' : idx % 2 === 0 ? 'float' : 'fade', duration: 1.4, delay: Number((idx * 0.1).toFixed(2)) },
          })),
        };

  const handleAutoAnimateAll = () => {
    const cycle = ['pop', 'slide_up', 'fade', 'float', 'slide_left', 'pulse'] as const;
    commitRecipe((prev) => ({
      ...prev,
      elements: prev.elements.map((el, idx) => ({
        ...el,
        animation: { preset: el.type === 'sticker' ? 'wiggle' : cycle[idx % cycle.length], duration: el.type === 'sticker' ? 1.6 : 0.8, delay: Number((idx * 0.14).toFixed(2)) },
      })),
    }));
    setIsPlayingAnim(true);
    showToast('Animaciones automáticas aplicadas.');
  };

  const handleExportGif = async () => {
    setExportingGif(true);
    setIsPlayingAnim(false);
    try {
      const blob = await downloadAnimatedGif(autoAnimateRecipe(recipe), { logoImage, client: activeClient }, activeClient?.name || 'animado', 2.6, 10);
      showToast('GIF animado descargado.');
      if (telegramSettings.autoSendOnDownload && (telegramSettings.useEdgeFunction || (telegramSettings.botToken && telegramSettings.chatId))) {
        sendImageToTelegram({ settings: telegramSettings, imageBlob: blob, filename: `${activeClient?.name || 'diseno'}.gif`, caption: latestCaption || `${activeClient?.name || 'Estudio'} (GIF)` })
          .then((r) => r.ok && showToast('GIF enviado a Telegram.'));
      }
    } finally {
      setExportingGif(false);
    }
  };

  const handleExportVideo = async () => {
    setRecordingVideo(true);
    setIsPlayingAnim(false);
    try {
      const ok = await downloadAnimatedVideo(autoAnimateRecipe(recipe), { logoImage, client: activeClient }, activeClient?.name || 'video', 4, 30);
      showToast(ok ? 'Video animado descargado (.webm).' : 'Tu navegador no soporta MediaRecorder.');
    } finally {
      setRecordingVideo(false);
    }
  };

  const handleSendCurrentTelegram = async () => {
    const dataUrl = await exportRecipeDataUrl(recipe, { logoImage, client: activeClient }, 'image/png', 0.92, 0.85);
    const caption = [latestCaption || `${activeClient?.name || 'Estudio'} — ${titleSuggestion}`, latestHashtags.map((h) => `#${h.replace(/^#/, '')}`).join(' ')].filter(Boolean).join('\n\n');
    const res = await sendImageToTelegram({ settings: telegramSettings, imageDataUrl: dataUrl, filename: `${activeClient?.name || 'diseno'}.png`, caption });
    if (!res.ok) throw new Error(res.error || 'No se pudo enviar a Telegram.');
    showToast('Imagen enviada a Telegram.');
  };

  const handleSelectClient = (clientId: string) => {
    const client = clients.find((c) => c.id === clientId);
    if (!client) return;
    setActiveClientId(clientId);
    setLatestHashtags(client.defaultHashtags);
    const built = buildDiverseTemplates(recipe.platform, client, uploadedPhotos);
    setTemplates(built);
    const activeTpl = built.find((t) => t.id === activeTemplateId) ?? built[0];
    commitRecipe(() => activeTpl.recipe);
    showToast(`Marca activa: ${client.name}`);
  };

  const handleSelectPlatform = (platform: PlatformKey) => {
    if (platform === recipe.platform) return;
    const targetTemplates = buildDiverseTemplates(platform, activeClient, uploadedPhotos);
    const result = switchPlatformKeepingContent(recipe, platform, targetTemplates);
    setTemplates(targetTemplates);
    setSelectedIds([]);
    commitRecipe(() => result.recipe);
    if (result.movedToDesk > 0) {
      showToast(
        `Formato ${PLATFORMS[platform].shortLabel} (${PLATFORMS[platform].ratioLabel}) — ${result.movedToDesk} elemento(s) extra movidos al escritorio.`
      );
    } else if (result.usedNativeTemplate) {
      showToast(`Plantilla nativa: ${PLATFORMS[platform].shortLabel} (${PLATFORMS[platform].ratioLabel})`);
    } else {
      showToast(`Formato: ${PLATFORMS[platform].shortLabel} (${PLATFORMS[platform].ratioLabel})`);
    }
  };

  const handleTestAi = async () => {
    setAiTesting(true);
    try {
      const res = await testAiConnection(aiSettings);
      setAiStatus({ ok: res.ok, text: res.status });
    } finally {
      setAiTesting(false);
    }
  };

  const handleRunAi = async (promptOverride?: string) => {
    const instruction = (promptOverride ?? aiInput).trim();
    if (!instruction) return;
    setAiLoading(true);
    setRightTab('ai');
    try {
      const suggestion = await runAiInstruction(instruction, recipe, aiSettings, activeClient, clientRules);
      commitRecipe((prev) => applyRecipePatch(prev, suggestion.patch));
      setAiHistory((prev) => [suggestion, ...prev].slice(0, 12));
      setLatestCaption(suggestion.caption);
      setLatestHashtags(suggestion.hashtags);
      if (!promptOverride) setAiInput('');
      showToast('Cambios aplicados.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error al ejecutar la instrucción.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveRuleFromAi = async (suggestion: AiSuggestion, scope: 'client' | 'global') => {
    const saved = await saveRule({
      id: `rule-${Date.now()}`,
      clientId: scope === 'client' && activeClient ? activeClient.id : null,
      title: suggestion.ruleCandidate.title,
      instruction: suggestion.instruction,
      summary: suggestion.ruleCandidate.summary,
      platform: suggestion.patch.platform ?? recipe.platform,
      recipePatch: suggestion.patch,
      timesUsed: 1,
      isPinned: true,
      createdAt: new Date().toISOString(),
    });
    setRules((prev) => [saved, ...prev]);
    showToast('Regla guardada para futuras imágenes.');
  };

  const handleConfirmSaveDesign = async (data: { title: string; caption: string; hashtags: string[]; isPublished: boolean }) => {
    const dataUrl = await exportRecipeDataUrl(recipe, { logoImage, client: activeClient }, 'image/jpeg', 0.86, 0.72);
    const saved = await saveDesign({
      id: `design-${Date.now()}`,
      clientId: activeClient?.id ?? null,
      clientName: activeClient?.name ?? 'Estudio',
      title: data.title,
      platform: recipe.platform,
      imageUrl: dataUrl,
      caption: data.caption,
      hashtags: data.hashtags,
      recipe,
      isPublished: data.isPublished,
      createdAt: new Date().toISOString(),
    });
    setSavedDesigns((prev) => [saved, ...prev]);
    showToast(data.isPublished ? 'Publicado en el carrusel principal.' : 'Guardado en biblioteca.');
    if (telegramSettings.autoSendOnSave && (telegramSettings.useEdgeFunction || (telegramSettings.botToken && telegramSettings.chatId))) {
      sendImageToTelegram({
        settings: telegramSettings,
        imageDataUrl: dataUrl,
        filename: `${data.title}.jpg`,
        caption: [data.title, data.caption, data.hashtags.map((t) => `#${t.replace(/^#/, '')}`).join(' ')].filter(Boolean).join('\n\n'),
      }).then((r) => r.ok && showToast('También enviado a tu Telegram.'));
    }
  };

  const handleDownloadCurrent = async () => {
    setBusyExport(true);
    try {
      await downloadSingleImage(recipe, { logoImage, client: activeClient }, activeClient?.name || 'diseno', exportFormat);
      showToast(`Descargado en ${exportFormat.toUpperCase()}.`);
      if (telegramSettings.autoSendOnDownload && (telegramSettings.useEdgeFunction || (telegramSettings.botToken && telegramSettings.chatId))) {
        const dataUrl = await exportRecipeDataUrl(recipe, { logoImage, client: activeClient }, 'image/png', 0.92, 0.85);
        sendImageToTelegram({ settings: telegramSettings, imageDataUrl: dataUrl, filename: `${activeClient?.name || 'diseno'}.${exportFormat}`, caption: latestCaption || `${activeClient?.name || 'Estudio'} — ${titleSuggestion}` })
          .then((r) => r.ok && showToast('Copia enviada a tu Telegram.'));
      }
    } finally {
      setBusyExport(false);
    }
  };

  const handleDownloadZip = async () => {
    const chosen = templates.filter((t) => t.selectedForExport);
    if (chosen.length === 0) return showToast('Marcá al menos una plantilla para bajar el ZIP.');
    setBusyExport(true);
    try {
      await downloadVariantsZip(chosen.map((t) => ({ name: t.name, recipe: t.recipe })), { logoImage, client: activeClient }, activeClient?.name || 'pack', exportFormat);
      showToast(`ZIP descargado con ${chosen.length} estructuras.`);
    } finally {
      setBusyExport(false);
    }
  };

  const handleDownloadCarouselZip = async () => {
    setBusyExport(true);
    try {
      await downloadCarouselSlidesZip(slides.map((s) => ({ name: s.name, recipe: s.recipe })), { logoImage, client: activeClient }, activeClient?.name || 'carrusel', exportFormat);
      showToast(`Carrusel descargado (${slides.length} placas en ZIP).`);
    } finally {
      setBusyExport(false);
    }
  };

  const clientRules = useMemo(
    () => rules.filter((r) => !activeClient || r.clientId === activeClient.id || r.clientId === null),
    [rules, activeClient]
  );

  const customTemplates: TemplateVariant[] = useMemo(
    () =>
      savedDesigns
        .filter((d) => Array.isArray(d.recipe?.elements))
        .map((d) => ({ id: `custom-${d.id}`, name: d.title, tag: 'Propias', description: `Guardada para ${d.clientName}`, selectedForExport: false, recipe: normalizeRecipe(d.recipe) })),
    [savedDesigns]
  );

  const allTemplates = useMemo(() => [...customTemplates, ...templates], [customTemplates, templates]);
  const visibleTemplates = useMemo(() => {
    if (templateFilter === 'Todas') return allTemplates;
    if (templateFilter === 'Propias') return customTemplates;
    if (templateFilter === 'Multi-foto') return allTemplates.filter((t) => t.tag === 'Multi-foto' || t.tag === '3 Fotos' || t.tag === 'Recorte');
    return allTemplates.filter((t) => t.tag === templateFilter);
  }, [allTemplates, customTemplates, templateFilter]);

  const selectedElements = recipe.elements.filter((e) => selectedIds.includes(e.id));
  const cropTarget = cropTargetId ? recipe.elements.find((e): e is ImageCanvasElement => e.id === cropTargetId && e.type === 'image') ?? null : null;
  const removeBgTarget = removeBgTargetId ? recipe.elements.find((e): e is ImageCanvasElement => e.id === removeBgTargetId && e.type === 'image') ?? null : null;
  const titleSuggestion = (recipe.elements.find((e) => e.type === 'text') as { text?: string } | undefined)?.text?.replace(/\n/g, ' ') || 'Publicación';
  const selectedZipCount = templates.filter((t) => t.selectedForExport).length;

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F7EFE3] text-[#1F1A17]">
      <StudioTopBar
        session={session}
        clients={clients}
        activeClientId={activeClientId}
        platform={recipe.platform}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        showLeftPanel={showLeftPanel}
        showBottomStrip={showBottomStrip}
        showRightPanel={showRightPanel}
        isPlayingAnim={isPlayingAnim}
        exportingGif={exportingGif}
        recordingVideo={recordingVideo}
        busyExport={busyExport}
        exportFormat={exportFormat}
        onSelectClient={handleSelectClient}
        onEditClient={() => { setEditingClient(activeClient ?? null); setClientModalOpen(true); }}
        onNewClient={() => { setEditingClient(null); setClientModalOpen(true); }}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleLeftPanel={() => setShowLeftPanel((v) => !v)}
        onToggleBottomStrip={() => setShowBottomStrip((v) => !v)}
        onToggleRightPanel={() => setShowRightPanel((v) => !v)}
        onSelectPlatform={handleSelectPlatform}
        onTogglePlayAnim={() => setIsPlayingAnim((p) => !p)}
        onOpenJson={() => setJsonModalOpen(true)}
        onOpenCalendar={() => setCalendarModalOpen(true)}
        onOpenTelegram={() => setTelegramModalOpen(true)}
        onExportGif={handleExportGif}
        onExportVideo={handleExportVideo}
        onChangeExportFormat={setExportFormat}
        onOpenSave={() => setSaveModalOpen(true)}
        onDownloadCurrent={handleDownloadCurrent}
        onLogout={async () => { await signOutStudio(); onLogout(); }}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {showLeftPanel && (
          <StudioLeftPanel
            leftTab={leftTab}
            onChangeTab={setLeftTab}
            elements={recipe.elements}
            selectedIds={selectedIds}
            uploadedPhotos={uploadedPhotos}
            activeClient={activeClient}
            clientRules={clientRules}
            onAddFiles={handleAddFiles}
            onInsertPhoto={handleInsertPhoto}
            onAddTextPreset={addTextPreset}
            onAddShape={addShape}
            onAddSticker={addSticker}
            onAddLine={addLine}
            onSelectIds={setSelectedIds}
            onFocusProps={() => setRightTab('props')}
            onApplySharedMaskFromFirstPhoto={() => {
              setRightTab('props');
              if (uploadedPhotos[0]) handleApplySharedMask(uploadedPhotos[0], 'selection');
            }}
            onMoveLayer={handleMoveLayer}
            onUpdateElement={handleUpdateElement}
            onApplyRule={(rule) => {
              commitRecipe((prev) => applyRecipePatch(prev, rule.recipePatch));
              showToast(`Regla aplicada: ${rule.title}`);
            }}
            onDeleteRule={async (id) => {
              await deleteRule(id);
              setRules((prev) => prev.filter((r) => r.id !== id));
            }}
          />
        )}

        <main className="relative flex min-h-0 min-w-0 flex-1 flex-col bg-studio-grid">
          <div className="flex gap-1.5 overflow-x-auto border-b border-[#1F1A17]/8 bg-[#FFFBF5]/85 px-3 py-1.5 xl:hidden">
            {PLATFORM_LIST.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => handleSelectPlatform(p.key)}
                className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold ${recipe.platform === p.key ? 'text-[#FFFBF5]' : 'bg-[#F7EFE3] text-[#5C5047]'}`}
                style={recipe.platform === p.key ? { backgroundColor: p.accent } : undefined}
              >
                {p.shortLabel}
              </button>
            ))}
          </div>

          <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-2.5">
            <div className="mb-2 flex flex-wrap items-center justify-center gap-1.5">
              <button type="button" onClick={handleAutoAnimateAll} className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1A17]/10 bg-[#FFFBF5]/90 px-3 py-1 text-[11px] font-bold text-[#1F1A17] shadow-xs hover:bg-[#FFB800]">
                <Play className="h-3 w-3 text-[#FF5A36]" />
                <span>Animar todo</span>
              </button>
              <button type="button" onClick={handleSplitTwoSlides} className="inline-flex items-center gap-1.5 rounded-full border border-[#1F1A17]/10 bg-[#FFFBF5]/90 px-3 py-1 text-[11px] font-bold text-[#1F1A17] shadow-xs hover:bg-[#E8EEFF]">
                <SplitSquareHorizontal className="h-3 w-3 text-[#2558FF]" />
                <span>2 placas continuas</span>
              </button>
              {slides.length > 1 && (
                <button type="button" onClick={handleDownloadCarouselZip} disabled={busyExport} className="inline-flex items-center gap-1 rounded-full bg-[#14A86B] px-3 py-1 text-[11px] font-bold text-[#FFFBF5] hover:bg-[#11915c]">
                  <FolderArchive className="h-3 w-3" />
                  <span>Bajar carrusel ({slides.length})</span>
                </button>
              )}
              {isPlayingAnim && (
                <span className="rounded-full bg-[#FF5A36] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#FFFBF5]">
                  {(animTimeSec ?? 0).toFixed(1)}s / 4.0s
                </span>
              )}
            </div>

            <div className="mb-2 flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5">
              {slides.map((s, idx) => (
                <div
                  key={s.id}
                  className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold transition ${
                    idx === activeSlideIdx ? 'border-[#1F1A17] bg-[#1F1A17] text-[#FFFBF5]' : 'border-[#1F1A17]/12 bg-[#FFFBF5] text-[#5C5047] hover:border-[#1F1A17]'
                  }`}
                >
                  <button type="button" onClick={() => handleSwitchSlide(idx)}>{s.name}</button>
                  {slides.length > 1 && (
                    <button type="button" onClick={() => handleRemoveSlide(idx)} className="opacity-60 hover:opacity-100" title="Quitar placa">×</button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={handleAddSlide}
                title="Agregar placa al carrusel"
                className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dashed border-[#1F1A17]/25 bg-[#FFFBF5]/70 px-2.5 py-1 text-[10px] font-bold text-[#1F1A17] hover:border-[#FF5A36] hover:text-[#FF5A36]"
              >
                <Plus className="h-3 w-3" />
                <span>Placa</span>
              </button>
            </div>

            <div className="flex min-h-0 w-full flex-1 items-center justify-center">
              <InteractiveCanvas
                recipe={recipe}
                client={activeClient}
                logoImage={logoImage}
                selectedIds={selectedIds}
                animTimeSec={animTimeSec}
                onSelect={(ids) => {
                  setSelectedIds(ids);
                  if (ids.length > 0 && rightTab === 'saved') setRightTab('props');
                }}
                onUpdateElements={handleUpdateElements}
                onDeleteSelected={handleDeleteSelected}
                onDuplicateSelected={handleDuplicateSelected}
                onCopySelected={handleCopySelected}
                onPasteElements={handlePasteElements}
                clipboardCount={clipboardCount}
                onBringToFront={handleBringToFront}
                onSendToBack={handleSendToBack}
                onAssignSharedMask={() => {
                  setRightTab('props');
                  if (uploadedPhotos[0]) handleApplySharedMask(uploadedPhotos[0], 'selection');
                }}
                onEditTextInline={(id, text) => handleUpdateElement(id, { text })}
              />
            </div>
          </div>

          {showBottomStrip && (
            <StudioTemplatesStrip
              visibleTemplates={visibleTemplates}
              customCount={customTemplates.length}
              templateFilter={templateFilter}
              activeTemplateId={activeTemplateId}
              selectedZipCount={selectedZipCount}
              busyExport={busyExport}
              activeClient={activeClient}
              logoImage={logoImage}
              onChangeFilter={setTemplateFilter}
              onSelectTemplate={(tpl) => {
                commitRecipe(() => cloneRecipeDeep(tpl.recipe));
                setActiveTemplateId(tpl.id);
                setSelectedIds([]);
                showToast(`Estructura cargada: ${tpl.name}`);
              }}
              onToggleZipTemplate={(id) =>
                setTemplates((prev) =>
                  prev.map((item) => (item.id === id ? { ...item, selectedForExport: !item.selectedForExport } : item))
                )
              }
              onDownloadZip={handleDownloadZip}
            />
          )}
        </main>

        {showRightPanel && (
          <aside className="flex min-h-0 w-[330px] shrink-0 flex-col border-l border-[#1F1A17]/10 bg-[#FFFBF5] xl:w-[360px]">
            <div className="relative z-20 grid shrink-0 grid-cols-3 border-b border-[#1F1A17]/10 bg-[#FFFBF5] p-1.5">
              {(
                [
                  ['props', 'Propiedades', SlidersHorizontal],
                  ['ai', 'Asistente IA', Wand2],
                  ['saved', 'Guardados', Sparkles],
                ] as const
              ).map(([key, label, Icon]) => {
                const active = rightTab === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRightTab(key)}
                    className={`relative flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition ${
                      active ? 'text-[#FFFBF5]' : 'text-[#5C5047] hover:bg-[#F7EFE3]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="studioRightTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-[#1F1A17]"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto p-3.5 studio-scroll">
              {rightTab === 'props' && (
                <PropertiesPanel
                  recipe={recipe}
                  client={activeClient}
                  selectedElements={selectedElements}
                  uploadedPhotos={uploadedPhotos}
                  onUploadPhotoFile={handleUploadPhotoFile}
                  onUpdateRecipe={(patch) => setRecipe((prev) => ({ ...prev, ...patch }))}
                  onUpdateElement={handleUpdateElement}
                  onOpenCrop={(el) => setCropTargetId(el.id)}
                  onOpenRemoveBg={(el) => setRemoveBgTargetId(el.id)}
                  onApplySharedMask={handleApplySharedMask}
                  onUpdateMaskGroup={handleUpdateMaskGroup}
                  onClearSharedMask={handleClearSharedMask}
                  onBringToFront={handleBringToFront}
                  onSendToBack={handleSendToBack}
                  onDeleteSelected={handleDeleteSelected}
                />
              )}

              {rightTab === 'ai' && (
                <StudioAiPanel
                  aiSettings={aiSettings}
                  aiInput={aiInput}
                  aiLoading={aiLoading}
                  aiTesting={aiTesting}
                  aiStatus={aiStatus}
                  aiHistory={aiHistory}
                  latestCaption={latestCaption}
                  latestHashtags={latestHashtags}
                  activeClient={activeClient}
                  onChangeAiSettings={setAiSettings}
                  onClearStatus={() => setAiStatus(null)}
                  onTestAi={handleTestAi}
                  onChangeInput={setAiInput}
                  onRunAi={handleRunAi}
                  onChangeCaption={setLatestCaption}
                  onSaveRuleFromAi={handleSaveRuleFromAi}
                />
              )}

              {rightTab === 'saved' && (
                <StudioSavedPanel
                  aiSettings={aiSettings}
                  savedDesigns={savedDesigns}
                  onChangeAiSettings={setAiSettings}
                  onTogglePublished={async (d) => {
                    const nextState = !d.isPublished;
                    await toggleDesignPublished(d.id, nextState);
                    setSavedDesigns((prev) => prev.map((it) => (it.id === d.id ? { ...it, isPublished: nextState } : it)));
                  }}
                  onUseStructure={(d) => {
                    commitRecipe(() => cloneRecipeDeep(d.recipe));
                    setLatestCaption(d.caption);
                    setLatestHashtags(d.hashtags);
                    setSelectedIds([]);
                    showToast(`Estructura "${d.title}" cargada.`);
                  }}
                  onDeleteDesign={async (id) => {
                    await deleteDesign(id);
                    setSavedDesigns((prev) => prev.filter((it) => it.id !== id));
                  }}
                />
              )}
            </div>
          </aside>
        )}
      </div>

      {/* MODALES */}
      <ClientModal
        open={clientModalOpen}
        editingClient={editingClient}
        onClose={() => setClientModalOpen(false)}
        onSave={async (client) => {
          const saved = await upsertClient(client);
          setClients((prev) => (prev.some((c) => c.id === saved.id) ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved]));
          setActiveClientId(saved.id);
          showToast(`Cliente guardado: ${saved.name}`);
        }}
        onDelete={
          clients.length > 1
            ? async (id) => {
                await deleteClient(id);
                const next = clients.filter((c) => c.id !== id);
                setClients(next);
                if (next[0]) setActiveClientId(next[0].id);
                showToast('Cliente eliminado.');
              }
            : undefined
        }
      />
      <SaveDesignModal
        open={saveModalOpen}
        defaultTitle={`${activeClient?.name || 'Estudio'} — ${titleSuggestion}`}
        defaultCaption={latestCaption}
        defaultHashtags={latestHashtags}
        onClose={() => setSaveModalOpen(false)}
        onConfirm={handleConfirmSaveDesign}
      />
      <CropModal
        open={Boolean(cropTarget)}
        src={cropTarget?.src || ''}
        onClose={() => setCropTargetId(null)}
        onApply={(croppedUrl) => {
          if (!cropTarget) return;
          commitRecipe((prev) => ({ ...prev, elements: prev.elements.map((e) => (e.id === cropTarget.id ? { ...e, src: croppedUrl } : e)) }));
          setUploadedPhotos((prev) => [croppedUrl, ...prev].slice(0, 18));
          showToast('Imagen recortada correctamente.');
        }}
      />
      <RemoveBgModal
        open={Boolean(removeBgTarget)}
        src={removeBgTarget?.src || ''}
        originalSrc={removeBgTarget?.originalSrc}
        onClose={() => setRemoveBgTargetId(null)}
        onApply={(cleanUrl) => {
          if (!removeBgTarget) return;
          commitRecipe((prev) => ({ ...prev, elements: prev.elements.map((e) => (e.id === removeBgTarget.id ? { ...e, src: cleanUrl } : e)) }));
          setUploadedPhotos((prev) => [cleanUrl, ...prev].slice(0, 18));
          showToast('Fondo eliminado correctamente.');
        }}
      />
      <JsonTransferModal
        open={jsonModalOpen}
        recipe={recipe}
        client={activeClient}
        designName={`${activeClient?.name || 'Estudio'} - ${titleSuggestion}`}
        caption={latestCaption}
        hashtags={latestHashtags}
        uploadedPhotos={uploadedPhotos}
        onClose={() => setJsonModalOpen(false)}
        onImport={(imported) => {
          commitRecipe(() => imported.recipe);
          if (imported.caption) setLatestCaption(imported.caption);
          if (imported.hashtags) setLatestHashtags(imported.hashtags);
          setSelectedIds([]);
          showToast(imported.name ? `Estructura importada: ${imported.name}` : 'Estructura JSON aplicada.');
        }}
      />
      <CalendarModal
        open={calendarModalOpen}
        client={activeClient}
        currentPlatform={recipe.platform}
        defaultTitle={`${activeClient?.name || 'Estudio'} — ${titleSuggestion}`}
        defaultCaption={latestCaption}
        defaultHashtags={latestHashtags}
        onClose={() => setCalendarModalOpen(false)}
      />
      <TelegramModal
        open={telegramModalOpen}
        settings={telegramSettings}
        onChange={setTelegramSettings}
        onSendCurrentNow={handleSendCurrentTelegram}
        onClose={() => setTelegramModalOpen(false)}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="fixed left-1/2 top-14 z-50 -translate-x-1/2 rounded-full bg-[#1F1A17] px-4 py-2 text-xs font-bold text-[#FFFBF5] shadow-xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
