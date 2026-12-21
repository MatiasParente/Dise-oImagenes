import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Upload, X } from 'lucide-react';
import { FONT_OPTIONS } from '../lib/defaults';
import { ClientProfile } from '../types/studio';

interface ClientModalProps {
  open: boolean;
  editingClient: ClientProfile | null;
  onClose: () => void;
  onSave: (client: ClientProfile) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
}

export function ClientModal({
  open,
  editingClient,
  onClose,
  onSave,
  onDelete,
}: ClientModalProps) {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [industry, setIndustry] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#FF5A36');
  const [secondaryColor, setSecondaryColor] = useState('#FFB800');
  const [accentColor, setAccentColor] = useState('#1F1A17');
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0]);
  const [toneOfVoice, setToneOfVoice] = useState('Cercano, claro y humano.');
  const [hashtagsText, setHashtagsText] = useState('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (editingClient) {
      setName(editingClient.name);
      setHandle(editingClient.handle);
      setIndustry(editingClient.industry);
      setPrimaryColor(editingClient.primaryColor);
      setSecondaryColor(editingClient.secondaryColor);
      setAccentColor(editingClient.accentColor);
      setFontFamily(editingClient.fontFamily);
      setToneOfVoice(editingClient.toneOfVoice);
      setHashtagsText(editingClient.defaultHashtags.join(', '));
      setLogoUrl(editingClient.logoUrl ?? null);
    } else {
      setName('');
      setHandle('@');
      setIndustry('');
      setPrimaryColor('#FF5A36');
      setSecondaryColor('#FFB800');
      setAccentColor('#1F1A17');
      setFontFamily(FONT_OPTIONS[0]);
      setToneOfVoice('Cercano, claro y humano.');
      setHashtagsText('');
      setLogoUrl(null);
    }
  }, [open, editingClient]);

  const handleLogoFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setLogoUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const parsedTags = hashtagsText
        .split(/[,\s]+/)
        .map((t) => t.replace(/^#/, '').trim())
        .filter(Boolean);

      await onSave({
        id: editingClient?.id ?? `client-${Date.now()}`,
        name: name.trim(),
        handle: handle.trim(),
        industry: industry.trim(),
        primaryColor,
        secondaryColor,
        accentColor,
        fontFamily,
        toneOfVoice: toneOfVoice.trim(),
        defaultHashtags: parsedTags,
        logoUrl,
        createdAt: editingClient?.createdAt ?? new Date().toISOString(),
      });
      onClose();
    } finally {
      setSaving(false);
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/65 p-4 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSubmit}
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl sm:p-8 studio-scroll"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                  {editingClient ? 'Editar cliente' : 'Nuevo cliente'}
                </h2>
                <p className="mt-1 text-sm text-[#6C6057]">
                  Guardá su paleta, tipografía, logo y tono para que cada imagen salga con su identidad.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[#F7EFE3] p-2 text-[#1F1A17] hover:bg-[#1F1A17] hover:text-[#FFFBF5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Nombre
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej. Café Bruma"
                    className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Usuario / Handle
                  </label>
                  <input
                    value={handle}
                    onChange={(e) => setHandle(e.target.value)}
                    placeholder="@cuenta"
                    className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Rubro
                  </label>
                  <input
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    placeholder="Ej. Gastronomía, indumentaria"
                    className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Tipografía base
                  </label>
                  <select
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                    className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Primario', value: primaryColor, set: setPrimaryColor },
                  { label: 'Secundario', value: secondaryColor, set: setSecondaryColor },
                  { label: 'Acento', value: accentColor, set: setAccentColor },
                ].map((c) => (
                  <label
                    key={c.label}
                    className="flex cursor-pointer flex-col gap-1.5 rounded-xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-2.5"
                  >
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C5047]">
                      {c.label}
                    </span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={c.value}
                        onChange={(e) => c.set(e.target.value)}
                        className="h-7 w-7 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-[11px] text-[#6C6057]">{c.value}</span>
                    </div>
                  </label>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Tono de comunicación
                </label>
                <textarea
                  rows={2}
                  value={toneOfVoice}
                  onChange={(e) => setToneOfVoice(e.target.value)}
                  placeholder="Cómo habla la marca en sus publicaciones..."
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Hashtags habituales (separados por coma)
                </label>
                <input
                  value={hashtagsText}
                  onChange={(e) => setHashtagsText(e.target.value)}
                  placeholder="cafedeespecialidad, buenosaires, marca"
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                />
              </div>

              <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-[#1F1A17]/20 bg-[#F7EFE3]/60 p-4">
                <div className="flex items-center gap-3">
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt="Logo cliente"
                      className="h-12 w-12 rounded-xl border border-[#1F1A17]/10 bg-white object-contain p-1"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFFBF5] text-[#6C6057]">
                      <Upload className="h-5 w-5" />
                    </div>
                  )}
                  <div className="text-xs">
                    <div className="font-bold text-[#1F1A17]">Logo de la marca (opcional)</div>
                    <div className="text-[#6C6057]">PNG transparente recomendado</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {logoUrl && (
                    <button
                      type="button"
                      onClick={() => setLogoUrl(null)}
                      className="rounded-full px-3 py-1.5 text-xs font-semibold text-[#B92E10] hover:bg-[#FFEBE6]"
                    >
                      Quitar
                    </button>
                  )}
                  <label className="cursor-pointer rounded-full bg-[#1F1A17] px-4 py-2 text-xs font-bold text-[#FFFBF5] hover:bg-[#FF5A36]">
                    Subir logo
                    <input type="file" accept="image/*" onChange={handleLogoFile} className="hidden" />
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between gap-3 border-t border-[#1F1A17]/10 pt-5">
              {editingClient && onDelete ? (
                <button
                  type="button"
                  onClick={async () => {
                    await onDelete(editingClient.id);
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#B92E10] hover:bg-[#FFEBE6]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Eliminar</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full px-5 py-2.5 text-sm font-semibold text-[#5C5047] hover:bg-[#F7EFE3]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-[#FF5A36] px-6 py-2.5 text-sm font-bold text-[#FFFBF5] hover:bg-[#e84b28] disabled:opacity-60"
                >
                  {saving ? 'Guardando...' : 'Guardar cliente'}
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
