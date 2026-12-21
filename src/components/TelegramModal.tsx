import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Search, Send, X } from 'lucide-react';
import { detectTelegramChatId, saveTelegramSettings } from '../lib/telegram';
import { TelegramSettings } from '../types/studio';

interface TelegramModalProps {
  open: boolean;
  settings: TelegramSettings;
  onChange: (next: TelegramSettings) => void;
  onSendCurrentNow: () => Promise<void>;
  onClose: () => void;
}

export function TelegramModal({
  open,
  settings,
  onChange,
  onSendCurrentNow,
  onClose,
}: TelegramModalProps) {
  const [detecting, setDetecting] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const update = (patch: Partial<TelegramSettings>) => {
    const next = { ...settings, ...patch };
    onChange(next);
    saveTelegramSettings(next);
  };

  const handleDetect = async () => {
    setDetecting(true);
    setStatus(null);
    try {
      const res = await detectTelegramChatId(settings.botToken);
      if (res.ok && res.chatId) {
        update({ chatId: res.chatId });
        setStatus({ ok: true, text: `Chat detectado: ${res.label} (${res.chatId})` });
      } else {
        setStatus({ ok: false, text: res.error || 'No se pudo detectar el Chat ID.' });
      }
    } finally {
      setDetecting(false);
    }
  };

  const handleTestSend = async () => {
    setSending(true);
    setStatus(null);
    try {
      await onSendCurrentNow();
      setStatus({ ok: true, text: 'Enviado a tu chat de Telegram.' });
    } catch (err) {
      setStatus({ ok: false, text: String(err) });
    } finally {
      setSending(false);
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F1A17]/70 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8F4FF] text-[#1D8CF8]">
                  <Send className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#1F1A17]">
                    Envío a Telegram
                  </h3>
                  <p className="text-xs text-[#6C6057]">
                    Recibí tus imágenes guardadas y descargadas directo en tu bot.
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

            <div className="mt-5 space-y-4">
              <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3 text-xs font-semibold">
                <span>Usar Edge Function de Supabase (recomendado en producción)</span>
                <input
                  type="checkbox"
                  checked={settings.useEdgeFunction}
                  onChange={(e) => update({ useEdgeFunction: e.target.checked })}
                  className="h-4 w-4 accent-[#1D8CF8]"
                />
              </label>

              {!settings.useEdgeFunction && (
                <div>
                  <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                    Token del Bot (guardado solo en tu navegador)
                  </label>
                  <input
                    type="password"
                    value={settings.botToken}
                    onChange={(e) => update({ botToken: e.target.value })}
                    placeholder="Pegá el token de @BotFather..."
                    className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-xs outline-none focus:border-[#1D8CF8]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#5C5047]">
                  Chat ID
                </label>
                <div className="flex gap-2">
                  <input
                    value={settings.chatId}
                    onChange={(e) => update({ chatId: e.target.value })}
                    placeholder="Ej. 123456789"
                    className="flex-1 rounded-xl border border-[#1F1A17]/15 bg-[#FFFFFF] px-3.5 py-2.5 font-mono text-xs outline-none focus:border-[#1D8CF8]"
                  />
                  {!settings.useEdgeFunction && (
                    <button
                      type="button"
                      onClick={handleDetect}
                      disabled={detecting || !settings.botToken.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1F1A17] px-3.5 py-2 text-xs font-bold text-[#FFFBF5] hover:bg-[#1D8CF8] disabled:opacity-45"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>{detecting ? 'Buscando...' : 'Detectar'}</span>
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-[11px] text-[#6C6057]">
                  Mandale <code>/start</code> o un mensaje a tu bot en Telegram y apretá <strong>Detectar</strong> para completar el Chat ID automáticamente.
                </p>
              </div>

              <div className="space-y-2 rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3.5 text-xs font-semibold">
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Enviar automáticamente al guardar un diseño</span>
                  <input
                    type="checkbox"
                    checked={settings.autoSendOnSave}
                    onChange={(e) => update({ autoSendOnSave: e.target.checked })}
                    className="h-4 w-4 accent-[#14A86B]"
                  />
                </label>
                <label className="flex cursor-pointer items-center justify-between">
                  <span>Enviar automáticamente al descargar</span>
                  <input
                    type="checkbox"
                    checked={settings.autoSendOnDownload}
                    onChange={(e) => update({ autoSendOnDownload: e.target.checked })}
                    className="h-4 w-4 accent-[#14A86B]"
                  />
                </label>
              </div>

              {status && (
                <div
                  className={`flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
                    status.ok
                      ? 'bg-[#E8FBF2] text-[#0F7A4D]'
                      : 'bg-[#FFEBE6] text-[#B92E10]'
                  }`}
                >
                  {status.ok && <Check className="h-4 w-4 shrink-0" />}
                  <span>{status.text}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleTestSend}
                  disabled={sending || (!settings.useEdgeFunction && (!settings.botToken || !settings.chatId))}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#1D8CF8] px-5 py-2.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#0f74d8] disabled:opacity-45"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{sending ? 'Enviando...' : 'Enviar diseño actual ahora'}</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
