import { FormEvent, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Save, X } from 'lucide-react';

interface SaveDesignModalProps {
  open: boolean;
  defaultTitle: string;
  defaultCaption: string;
  defaultHashtags: string[];
  onClose: () => void;
  onConfirm: (data: {
    title: string;
    caption: string;
    hashtags: string[];
    isPublished: boolean;
  }) => Promise<void>;
}

export function SaveDesignModal({
  open,
  defaultTitle,
  defaultCaption,
  defaultHashtags,
  onClose,
  onConfirm,
}: SaveDesignModalProps) {
  const [title, setTitle] = useState(defaultTitle);
  const [caption, setCaption] = useState(defaultCaption);
  const [hashtagsText, setHashtagsText] = useState(defaultHashtags.join(', '));
  const [isPublished, setIsPublished] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(defaultTitle || 'Publicación del estudio');
    setCaption(defaultCaption);
    setHashtagsText(defaultHashtags.join(', '));
    setIsPublished(true);
  }, [open, defaultTitle, defaultCaption, defaultHashtags]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const hashtags = hashtagsText
        .split(/[,\s]+/)
        .map((h) => h.replace(/^#/, '').trim())
        .filter(Boolean);
      await onConfirm({
        title: title.trim() || 'Diseño sin título',
        caption: caption.trim(),
        hashtags,
        isPublished,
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
            className="w-full max-w-lg rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-[#1F1A17]">
                  Guardar diseño
                </h2>
                <p className="mt-1 text-sm text-[#6C6057]">
                  Guardalo en tu biblioteca y elegí si también se muestra en el carrusel público.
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

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Nombre de la pieza
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Texto / Copy
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Descripción para acompañar la publicación..."
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Hashtags
                </label>
                <input
                  value={hashtagsText}
                  onChange={(e) => setHashtagsText(e.target.value)}
                  placeholder="diseño, redessociales, marca"
                  className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 text-sm outline-none focus:border-[#2558FF]"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FBF2] text-[#14A86B]">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#1F1A17]">
                      Publicar en el carrusel principal
                    </div>
                    <div className="text-xs text-[#6C6057]">
                      Aparece automáticamente en la página de presentación
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isPublished}
                  onChange={(e) => setIsPublished(e.target.checked)}
                  className="h-5 w-5 accent-[#14A86B]"
                />
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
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
                className="inline-flex items-center gap-2 rounded-full bg-[#14A86B] px-6 py-2.5 text-sm font-bold text-[#FFFBF5] hover:bg-[#11915c] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Guardando...' : 'Guardar ahora'}</span>
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
