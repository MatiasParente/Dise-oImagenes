import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Layers,
  Lock,
  Palette,
  Sliders,
  UploadCloud,
  Wand2,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../components/BrandMark';
import { PLATFORMS, PLATFORM_LIST } from '../lib/defaults';
import { fetchDesigns } from '../lib/storage';
import { PlatformKey, SavedDesign } from '../types/studio';

const MARQUEE_ITEMS = [
  'Instagram Feed 4:5',
  'Stories & Reels 9:16',
  'Miniaturas YouTube 16:9',
  'Portadas TikTok',
  'Identidad por Cliente',
  'Reglas Reutilizables',
  'Copy y Hashtags',
  'Edición en Segundos',
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Subís la imagen',
    text: 'La arrastrás directo desde la compu. Elegís el cliente y al toque se preparan los formatos y estilos base de su cuenta.',
    color: '#FF5A36',
    bg: '#FFEBE6',
    icon: UploadCloud,
  },
  {
    number: '02',
    title: 'Probás versiones',
    text: 'Ves varias opciones en paralelo con distintos fondos, zoom, marcos y filtros. Si algo no cierra, lo ajustás con controles simples.',
    color: '#2558FF',
    bg: '#E8EEFF',
    icon: Layers,
  },
  {
    number: '03',
    title: 'Le pedís cambios y guarda la receta',
    text: 'Escribís qué querés mejorar, genera el texto y hashtags, y si el resultado te gustó queda guardado para futuras imágenes.',
    color: '#14A86B',
    bg: '#E4F7EE',
    icon: Wand2,
  },
];

const ABOUT_PILLARS = [
  {
    label: 'Redes sociales',
    desc: 'Instagram, TikTok y YouTube con ritmo visual coherente.',
    accent: '#FF5A36',
  },
  {
    label: 'Edición ágil',
    desc: 'Sistemas y plantillas pensadas para no arrancar de cero cada día.',
    accent: '#FFB800',
  },
  {
    label: 'Criterio humano',
    desc: 'Menos estética genérica y más identidad real para cada marca.',
    accent: '#2558FF',
  },
  {
    label: 'Texto listo',
    desc: 'Cada diseño sale acompañado de copy natural y hashtags ordenados.',
    accent: '#14A86B',
  },
];

export function LandingPage() {
  const [designs, setDesigns] = useState<SavedDesign[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | PlatformKey>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedDesign, setSelectedDesign] = useState<SavedDesign | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    fetchDesigns(true).then(setDesigns);
  }, []);

  const filtered =
    activeFilter === 'all' ? designs : designs.filter((d) => d.platform === activeFilter);

  useEffect(() => {
    setActiveIndex(0);
  }, [activeFilter]);

  const maxIndex = Math.max(0, filtered.length - 1);

  const handlePrev = () => setActiveIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  const handleNext = () => setActiveIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="min-h-screen bg-[#FFFBF5] text-[#1F1A17] overflow-x-clip">
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-[#1F1A17]/8 bg-[#FFFBF5]/88 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link to="/" className="focus:outline-none">
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-semibold text-[#5C5047] md:flex">
            <a href="#trabajos" className="transition hover:text-[#FF5A36]">
              Trabajos
            </a>
            <a href="#sobre-mi" className="transition hover:text-[#2558FF]">
              Sobre mí
            </a>
            <a href="#como-trabajo" className="transition hover:text-[#14A86B]">
              Cómo funciona
            </a>
          </nav>

          <Link
            to="/login"
            className="group inline-flex items-center gap-2 rounded-full bg-[#1F1A17] px-5 py-2.5 text-sm font-semibold text-[#FFFBF5] transition hover:bg-[#FF5A36]"
          >
            <Lock className="h-3.5 w-3.5 opacity-80" />
            <span>Acceso Estudio</span>
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="relative bg-paper-dots border-b border-[#1F1A17]/8">
        {/* Formas de color sutiles y editoriales */}
        <div className="pointer-events-none absolute -top-20 right-[-8%] h-80 w-80 rounded-full bg-[#FFB800]/22 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-[-6%] h-72 w-72 rounded-full bg-[#FF5A36]/14 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-20 pt-14 sm:px-8 md:pt-20 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="mb-6 inline-flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FF5A36] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFFBF5]">
                Community Manager
              </span>
              <span className="rounded-full border border-[#1F1A17]/15 bg-[#FFFBF5] px-3.5 py-1 text-xs font-semibold text-[#1F1A17]">
                Edición y creación de contenido
              </span>
            </div>

            <h1 className="font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.035em] text-[#1F1A17] sm:text-6xl lg:text-[72px]">
              Diseño para redes
              <br />
              con onda{' '}
              <span className="font-editorial font-medium text-[#FF5A36]">humana</span> y
              <br />
              ritmo de{' '}
              <span className="relative inline-block">
                <span className="relative z-10">estudio</span>
                <motion.span
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute bottom-1 left-0 right-0 z-0 h-3.5 origin-left rounded-full bg-[#FFB800]/65 sm:h-4"
                />
              </span>
              .
            </h1>

            <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#564B42]">
              Soy <strong>Matías Parente</strong>. Armo sistemas visuales, edito piezas para
              Instagram, YouTube y TikTok, y uso este estudio propio para transformar una foto en
              varias versiones listas para publicar sin perder la identidad de cada cliente.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#trabajos"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5A36] px-7 py-3.5 text-sm font-bold text-[#FFFBF5] shadow-[0_8px_24px_rgba(255,90,54,0.28)] transition hover:-translate-y-0.5 hover:bg-[#e84b28]"
              >
                <span>Ver galería de diseños</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#1F1A17] bg-transparent px-6 py-3 text-sm font-bold text-[#1F1A17] transition hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
              >
                <span>Entrar a editar</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[#1F1A17]/10 pt-6 text-sm text-[#5C5047]">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#1F1A17]">
                  {designs.length}+
                </span>
                <span>piezas guardadas</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#1F1A17]">5</span>
                <span>formatos listos</span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl font-extrabold text-[#1F1A17]">100%</span>
                <span>editable por cliente</span>
              </div>
            </div>
          </motion.div>

          {/* COLLAGE ANIMADO DE TARJETAS */}
          <div className="relative lg:col-span-5">
            <div className="relative mx-auto h-[420px] max-w-[440px] sm:h-[470px]">
              {designs.slice(0, 3).map((item, idx) => {
                const positions = [
                  { rotate: -6, x: -16, y: 18, z: 10 },
                  { rotate: 5, x: 46, y: 34, z: 20 },
                  { rotate: -1.5, x: 14, y: 0, z: 30 },
                ][idx];
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedDesign(item)}
                    initial={{ opacity: 0, y: 36, rotate: positions.rotate * 1.4 }}
                    animate={{ opacity: 1, y: positions.y, x: positions.x, rotate: positions.rotate }}
                    whileHover={{ y: positions.y - 14, rotate: 0, scale: 1.03, zIndex: 40 }}
                    transition={{
                      delay: 0.15 + idx * 0.12,
                      type: 'spring',
                      stiffness: 220,
                      damping: 20,
                    }}
                    style={{ zIndex: positions.z }}
                    className="absolute left-6 top-6 w-[230px] overflow-hidden rounded-[26px] border-4 border-[#FFFBF5] bg-[#FFFBF5] text-left shadow-[0_20px_50px_rgba(31,26,23,0.18)] sm:w-[270px]"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="aspect-[4/5] w-full object-cover"
                    />
                    <div className="flex items-center justify-between px-3.5 py-2.5">
                      <span className="truncate font-display text-xs font-bold text-[#1F1A17]">
                        {item.clientName}
                      </span>
                      <span
                        className="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium text-[#FFFBF5]"
                        style={{ backgroundColor: PLATFORMS[item.platform]?.accent || '#1F1A17' }}
                      >
                        {PLATFORMS[item.platform]?.ratioLabel}
                      </span>
                    </div>
                  </motion.button>
                );
              })}

              {/* Sticker flotante */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1, y: [0, -6, 0] }}
                transition={{
                  opacity: { delay: 0.55 },
                  scale: { delay: 0.55 },
                  y: { repeat: Infinity, duration: 4.2, ease: 'easeInOut' },
                }}
                className="absolute -bottom-1 right-2 z-40 rounded-2xl border border-[#1F1A17]/10 bg-[#FFFBF5] px-4 py-3 shadow-lg"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2558FF] text-[#FFFBF5]">
                    <Palette className="h-4 w-4" />
                  </div>
                  <div className="leading-tight">
                    <div className="font-display text-xs font-bold text-[#1F1A17]">
                      Variantes en vivo
                    </div>
                    <div className="text-[11px] text-[#6C6057]">Feed · Story · YT · TikTok</div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE DE FORMATOS */}
      <div className="overflow-hidden border-b border-[#1F1A17]/8 bg-[#1F1A17] py-4 text-[#FFFBF5]">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div key={idx} className="flex items-center gap-10">
              <span className="font-display text-sm font-bold uppercase tracking-[0.14em] sm:text-base">
                {item}
              </span>
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: ['#FF5A36', '#FFB800', '#2558FF', '#14A86B', '#E84D8A'][idx % 5],
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* CARRUSEL DE DISEÑOS */}
      <section id="trabajos" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#FF5A36]">
              Galería en vivo
            </span>
            <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#1F1A17] sm:text-5xl">
              Últimos diseños{' '}
              <span className="font-editorial font-medium text-[#2558FF]">guardados</span>
            </h2>
            <p className="mt-3 max-w-lg text-[#5C5047]">
              Cada pieza que marco como publicada desde el estudio aparece automáticamente en este
              carrusel. Tocá cualquiera para ver el detalle, texto y hashtags.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Diseño anterior"
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1F1A17]/15 bg-[#FFFBF5] text-[#1F1A17] transition hover:border-[#1F1A17] hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Siguiente diseño"
              className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#1F1A17] bg-[#1F1A17] text-[#FFFBF5] transition hover:bg-[#FF5A36] hover:border-[#FF5A36]"
            >
              <ArrowRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filtros con layoutId */}
        <div className="mt-8 flex flex-wrap gap-2">
          {[
            { key: 'all' as const, label: 'Todos', accent: '#1F1A17' },
            ...PLATFORM_LIST.map((p) => ({ key: p.key, label: p.shortLabel, accent: p.accent })),
          ].map((tab) => {
            const active = activeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveFilter(tab.key)}
                className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active ? 'text-[#FFFBF5]' : 'text-[#5C5047] hover:bg-[#F7EFE3] hover:text-[#1F1A17]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="portfolioFilterPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: tab.accent }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Track del carrusel */}
        <div className="relative mt-10 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#1F1A17]/20 bg-[#F7EFE3]/60 px-6 py-16 text-center">
              <p className="font-display text-lg font-bold text-[#1F1A17]">
                Todavía no hay piezas publicadas en este formato
              </p>
              <p className="mt-1 text-sm text-[#6C6057]">
                Guardá un diseño desde el estudio y marcalo para mostrar en portada.
              </p>
            </div>
          ) : (
            <motion.div
              animate={{ x: `-${activeIndex * 340}px` }}
              transition={{ type: 'spring', stiffness: 180, damping: 26 }}
              className="flex gap-6 pb-4"
            >
              {filtered.map((item, idx) => {
                const plat = PLATFORMS[item.platform];
                const isActive = idx === activeIndex;
                return (
                  <motion.article
                    key={item.id}
                    whileHover={{ y: -8 }}
                    transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    onClick={() => setSelectedDesign(item)}
                    className={`group w-[316px] shrink-0 cursor-pointer overflow-hidden rounded-[28px] border bg-[#FFFFFF] transition-shadow ${
                      isActive
                        ? 'border-[#1F1A17]/20 shadow-[0_22px_50px_rgba(31,26,23,0.12)]'
                        : 'border-[#1F1A17]/10 shadow-sm hover:shadow-xl'
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#F7EFE3]">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span
                        className="absolute left-4 top-4 rounded-full px-3 py-1 font-mono text-[11px] font-medium text-[#FFFBF5] shadow-sm"
                        style={{ backgroundColor: plat?.accent || '#1F1A17' }}
                      >
                        {plat?.shortLabel} · {plat?.ratioLabel}
                      </span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#6C6057]">
                          {item.clientName}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-[#1F1A17]/40 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#FF5A36]" />
                      </div>
                      <h3 className="mt-1 font-display text-xl font-bold text-[#1F1A17]">
                        {item.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#6C6057]">
                        {item.caption}
                      </p>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Dots del carrusel */}
        {filtered.length > 1 && (
          <div className="mt-6 flex items-center justify-center gap-2">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Ir a ${item.title}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === activeIndex ? 'w-8 bg-[#FF5A36]' : 'w-2.5 bg-[#1F1A17]/20 hover:bg-[#1F1A17]/40'
                }`}
              />
            ))}
          </div>
        )}
      </section>

      {/* SOBRE MÍ */}
      <section id="sobre-mi" className="border-y border-[#1F1A17]/8 bg-[#F7EFE3]">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5"
          >
            <div className="relative overflow-hidden rounded-[32px] bg-[#1F1A17] p-8 text-[#FFFBF5] sm:p-10">
              <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-[#FF5A36]" />
              <div className="absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-[#FFB800]/90" />
              <div className="relative z-10">
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#FFB800]">
                  Perfil profesional
                </span>
                <h2 className="mt-3 font-display text-4xl font-extrabold leading-tight">
                  Matías
                  <br />
                  Parente
                </h2>
                <p className="mt-2 font-editorial text-xl text-[#FFFBF5]/85">
                  Community Manager
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#FFFBF5]/12 px-3 py-1 text-xs font-medium">
                    Edición visual
                  </span>
                  <span className="rounded-full bg-[#FFFBF5]/12 px-3 py-1 text-xs font-medium">
                    Creación de contenido
                  </span>
                  <span className="rounded-full bg-[#FFFBF5]/12 px-3 py-1 text-xs font-medium">
                    Estrategia en redes
                  </span>
                </div>
                <div className="mt-8 border-t border-[#FFFBF5]/15 pt-5 text-sm text-[#FFFBF5]/75">
                  Gestión de múltiples marcas, diseño de identidad para feed y armado de flujos
                  rápidos de producción.
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7"
          >
            <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#2558FF]">
              Sobre mí y el proyecto
            </span>
            <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#1F1A17] sm:text-4xl">
              Construyo esta herramienta para dedicar menos tiempo a repetir ajustes y más a crear
              ideas que funcionen.
            </h3>
            <p className="mt-5 text-base leading-relaxed text-[#564B42] sm:text-lg">
              Cuando manejás varias cuentas a la vez, cada publicación pide su formato, sus colores,
              su tono y un estilo propio. Este espacio mezcla mi portfolio con mi estudio privado de
              edición: subo el material crudo, pruebo combinaciones al instante, guardo lo que mejor
              funciona por cliente y dejo todo listo para descargar o publicar.
            </p>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {ABOUT_PILLARS.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-[#1F1A17]/8 bg-[#FFFBF5] p-5 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="mb-3 h-2.5 w-10 rounded-full" style={{ backgroundColor: item.accent }} />
                  <h4 className="font-display text-lg font-bold text-[#1F1A17]">{item.label}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#6C6057]">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CÓMO FUNCIONA EL ESTUDIO */}
      <section id="como-trabajo" className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#14A86B]">
            Flujo de trabajo
          </span>
          <h2 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-[#1F1A17] sm:text-5xl">
            De una foto suelta a un pack listo para subir
          </h2>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((step, idx) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ delay: idx * 0.1, duration: 0.5 }}
                className="relative flex flex-col rounded-[28px] border border-[#1F1A17]/10 bg-[#FFFFFF] p-7 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{ backgroundColor: step.bg, color: step.color }}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#1F1A17]/35">
                    {step.number}
                  </span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold text-[#1F1A17]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5C5047]">{step.text}</p>
              </motion.div>
            );
          })}
        </div>

        {/* BANNER CTA */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-[32px] bg-[#2558FF] p-8 text-[#FFFBF5] sm:p-12 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FFFBF5]/15 px-3 py-1 text-xs font-semibold">
              <Sliders className="h-3.5 w-3.5" />
              <span>Espacio privado de edición</span>
            </div>
            <h3 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              ¿Sos Matías? Entrá a crear la próxima tanda.
            </h3>
            <p className="mt-2 max-w-xl text-sm text-[#FFFBF5]/85 sm:text-base">
              Subí imágenes desde tu compu, ajustá estilos por cliente, guardá nuevas reglas y
              sumá los mejores resultados directamente a este carrusel.
            </p>
          </div>
          <Link
            to="/login"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FFB800] px-7 py-3.5 text-sm font-extrabold text-[#1F1A17] transition hover:-translate-y-0.5 hover:bg-[#ffc633]"
          >
            <span>Abrir Estudio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1F1A17]/10 bg-[#1F1A17] text-[#FFFBF5]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center">
          <BrandMark dark />
          <p className="text-sm text-[#FFFBF5]/65">
            Community Manager · Edición y creación de contenido para redes sociales.
          </p>
          <Link
            to="/login"
            className="text-sm font-semibold text-[#FFB800] transition hover:text-[#FFFBF5]"
          >
            Acceso privado
          </Link>
        </div>
      </footer>

      {/* MODAL DE DETALLE DEL DISEÑO */}
      <AnimatePresence>
        {selectedDesign && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedDesign(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 p-4 backdrop-blur-sm"
          >
              <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={selectedDesign.title}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-[28px] bg-[#FFFBF5] shadow-2xl md:grid-cols-12"
            >
              <div className="flex items-center justify-center bg-[#F7EFE3] p-5 md:col-span-6">
                <img
                  src={selectedDesign.imageUrl}
                  alt={selectedDesign.title}
                  className="max-h-[70vh] w-auto rounded-2xl object-contain shadow-lg"
                />
              </div>
              <div className="flex flex-col justify-between overflow-y-auto p-6 sm:p-8 md:col-span-6">
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className="inline-block rounded-full px-3 py-1 font-mono text-[11px] font-medium text-[#FFFBF5]"
                        style={{
                          backgroundColor: PLATFORMS[selectedDesign.platform]?.accent || '#1F1A17',
                        }}
                      >
                        {PLATFORMS[selectedDesign.platform]?.label}
                      </span>
                      <h3 className="mt-3 font-display text-2xl font-extrabold text-[#1F1A17]">
                        {selectedDesign.title}
                      </h3>
                      <p className="text-sm font-semibold text-[#6C6057]">
                        Cliente: {selectedDesign.clientName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedDesign(null)}
                      aria-label="Cerrar detalle"
                      className="rounded-full bg-[#F7EFE3] p-2 text-[#1F1A17] transition hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-6 rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-[#6C6057]">
                        Copy sugerido
                      </span>
                      <button
                        type="button"
                        onClick={() => copyText(selectedDesign.caption, 'caption')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2558FF] hover:text-[#FF5A36]"
                      >
                        {copiedId === 'caption' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedId === 'caption' ? 'Copiado' : 'Copiar'}</span>
                      </button>
                    </div>
                    <p className="text-sm leading-relaxed text-[#3E352F]">
                      {selectedDesign.caption}
                    </p>
                  </div>

                  {selectedDesign.hashtags.length > 0 && (
                    <div className="mt-4">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-[#6C6057]">
                          Hashtags
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            copyText(
                              selectedDesign.hashtags.map((h) => `#${h.replace(/^#/, '')}`).join(' '),
                              'tags'
                            )
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2558FF] hover:text-[#FF5A36]"
                        >
                          {copiedId === 'tags' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                          <span>{copiedId === 'tags' ? 'Copiados' : 'Copiar'}</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedDesign.hashtags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[#F7EFE3] px-2.5 py-1 text-xs font-medium text-[#1F1A17]"
                          >
                            #{tag.replace(/^#/, '')}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-[#1F1A17]/10 pt-5 text-xs text-[#6C6057]">
                  <span>
                    Fondo: <strong className="text-[#1F1A17]">{selectedDesign.recipe?.background?.type || 'editorial'}</strong>
                  </span>
                  <span>
                    Zoom: <strong className="text-[#1F1A17]">{Math.round((selectedDesign.recipe?.image?.zoom || 1) * 100)}%</strong>
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
