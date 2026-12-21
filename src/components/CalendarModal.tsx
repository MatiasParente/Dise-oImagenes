import { FormEvent, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, ChevronLeft, ChevronRight, Plus, Trash2, X } from 'lucide-react';
import { PLATFORMS } from '../lib/defaults';
import { CalendarEntry, CalendarStatus, ClientProfile, PlatformKey } from '../types/studio';

const STORAGE_KEY = 'mp_studio_calendar_v1';

const STATUS_META: Record<CalendarStatus, { label: string; bg: string; fg: string }> = {
  idea: { label: 'Idea', bg: '#F7EFE3', fg: '#5C5047' },
  editado: { label: 'Editado', bg: '#E8EEFF', fg: '#2558FF' },
  listo: { label: 'Listo', bg: '#FFF2DC', fg: '#A35E00' },
  publicado: { label: 'Publicado', bg: '#E8FBF2', fg: '#0F7A4D' },
};

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function loadEntries(): CalendarEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as CalendarEntry[]) : [];
  } catch {
    return [];
  }
}

function saveEntries(entries: CalendarEntry[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // ignore
  }
}

interface CalendarModalProps {
  open: boolean;
  client?: ClientProfile;
  currentPlatform: PlatformKey;
  defaultTitle: string;
  defaultCaption: string;
  defaultHashtags: string[];
  onClose: () => void;
}

export function CalendarModal({
  open,
  client,
  currentPlatform,
  defaultTitle,
  defaultCaption,
  defaultHashtags,
  onClose,
}: CalendarModalProps) {
  const [entries, setEntries] = useState<CalendarEntry[]>(() => loadEntries());
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [selectedDate, setSelectedDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  });
  const [title, setTitle] = useState(defaultTitle);
  const [caption, setCaption] = useState(defaultCaption);
  const [status, setStatus] = useState<CalendarStatus>('listo');
  const [filterClientOnly, setFilterClientOnly] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle || 'Publicación programada');
    setCaption(defaultCaption);
  }, [open, defaultTitle, defaultCaption]);

  const persist = (next: CalendarEntry[]) => {
    setEntries(next);
    saveEntries(next);
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: CalendarEntry = {
      id: `cal-${Date.now()}`,
      date: selectedDate,
      clientId: client?.id ?? null,
      clientName: client?.name ?? 'Estudio',
      platform: currentPlatform,
      title: title.trim(),
      caption: caption.trim(),
      hashtags: defaultHashtags,
      status,
      createdAt: new Date().toISOString(),
    };
    persist([item, ...entries]);
    setTitle('');
    setCaption('');
  };

  const firstDay = new Date(cursor.year, cursor.month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Lunes = 0
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();

  const visibleEntries = filterClientOnly && client
    ? entries.filter((e) => e.clientId === client.id)
    : entries;

  const dayEntries = visibleEntries.filter((e) => e.date === selectedDate);

  const changeMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-5xl gap-5 overflow-y-auto rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl md:grid-cols-12"
          >
            {/* Grilla mensual */}
            <div className="md:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF2DC] text-[#A35E00]">
                    <CalendarDays className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-extrabold text-[#1F1A17]">
                      Calendario editorial
                    </h3>
                    <p className="text-xs text-[#6C6057]">
                      Organizá qué se sube cada día, su estado y copy.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F7EFE3] px-3 py-1.5 text-[11px] font-bold">
                    <input
                      type="checkbox"
                      checked={filterClientOnly}
                      onChange={(e) => setFilterClientOnly(e.target.checked)}
                      className="h-3.5 w-3.5 accent-[#FF5A36]"
                    />
                    <span>Solo {client?.name || 'cliente'}</span>
                  </label>
                  <button type="button" onClick={() => changeMonth(-1)} className="rounded-full bg-[#F7EFE3] p-1.5 hover:bg-[#1F1A17] hover:text-[#FFFBF5]">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="min-w-[120px] text-center font-display text-sm font-bold">
                    {MONTHS[cursor.month]} {cursor.year}
                  </span>
                  <button type="button" onClick={() => changeMonth(1)} className="rounded-full bg-[#F7EFE3] p-1.5 hover:bg-[#1F1A17] hover:text-[#FFFBF5]">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-7 gap-1.5">
                {WEEKDAYS.map((wd) => (
                  <div key={wd} className="py-1 text-center font-mono text-[10px] font-bold uppercase text-[#6C6057]">
                    {wd}
                  </div>
                ))}
                {Array.from({ length: startOffset }).map((_, i) => (
                  <div key={`empty-${i}`} className="h-20 rounded-xl bg-transparent" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const iso = `${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const items = visibleEntries.filter((e) => e.date === iso);
                  const isSelected = selectedDate === iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedDate(iso)}
                      className={`flex h-20 flex-col items-start overflow-hidden rounded-xl border p-1.5 text-left transition ${
                        isSelected
                          ? 'border-[#FF5A36] bg-[#FFEBE6]/65 ring-2 ring-[#FF5A36]/25'
                          : 'border-[#1F1A17]/8 bg-[#FFFFFF] hover:border-[#1F1A17]/25'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold text-[#1F1A17]">{day}</span>
                      <div className="mt-1 flex w-full flex-col gap-0.5">
                        {items.slice(0, 2).map((item) => (
                          <span
                            key={item.id}
                            style={{ backgroundColor: STATUS_META[item.status].bg, color: STATUS_META[item.status].fg }}
                            className="truncate rounded px-1 py-0.5 text-[9px] font-bold"
                          >
                            {item.title}
                          </span>
                        ))}
                        {items.length > 2 && (
                          <span className="text-[9px] font-bold text-[#6C6057]">+{items.length - 2} más</span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Panel lateral del día seleccionado */}
            <div className="flex flex-col border-t border-[#1F1A17]/10 pt-4 md:col-span-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-mono text-[10px] font-bold uppercase text-[#FF5A36]">
                    Fecha seleccionada
                  </div>
                  <div className="font-display text-lg font-extrabold text-[#1F1A17]">
                    {selectedDate}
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

              <form onSubmit={handleAdd} className="mt-4 space-y-2.5 rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3.5">
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Título del post..."
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-xs font-semibold outline-none"
                />
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Copy / notas..."
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] p-2 text-xs outline-none"
                />
                <div className="flex items-center gap-2">
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as CalendarStatus)}
                    className="flex-1 rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-2.5 py-2 text-xs font-bold outline-none"
                  >
                    <option value="idea">Idea</option>
                    <option value="editado">Editado</option>
                    <option value="listo">Listo</option>
                    <option value="publicado">Publicado</option>
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#14A86B] px-3.5 py-2 text-xs font-bold text-[#FFFBF5] hover:bg-[#11915c]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Agendar</span>
                  </button>
                </div>
              </form>

              <div className="mt-4 flex-1 space-y-2 overflow-y-auto studio-scroll">
                {dayEntries.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-[#1F1A17]/15 p-3 text-center text-xs text-[#6C6057]">
                    No hay publicaciones agendadas para este día.
                  </p>
                ) : (
                  dayEntries.map((item) => (
                    <div key={item.id} className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate font-display text-xs font-bold">{item.title}</div>
                          <div className="text-[10px] text-[#6C6057]">
                            {item.clientName} · {PLATFORMS[item.platform]?.shortLabel}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => persist(entries.filter((e) => e.id !== item.id))}
                          className="rounded p-1 text-[#6C6057] hover:bg-[#FFEBE6] hover:text-[#B92E10]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {item.caption && <p className="mt-1.5 text-[11px] text-[#5C5047]">{item.caption}</p>}
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(['idea', 'editado', 'listo', 'publicado'] as CalendarStatus[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              persist(entries.map((e) => (e.id === item.id ? { ...e, status: st } : e)))
                            }
                            style={
                              item.status === st
                                ? { backgroundColor: STATUS_META[st].bg, color: STATUS_META[st].fg }
                                : undefined
                            }
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              item.status === st ? 'ring-1 ring-current' : 'bg-[#F7EFE3] text-[#6C6057]'
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
