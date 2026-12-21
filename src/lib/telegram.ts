import { TelegramSettings } from '../types/studio';
import { isSupabaseConfigured, supabase } from './supabase';

const STORAGE_KEY = 'mp_studio_telegram_v1';

export function loadTelegramSettings(): TelegramSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TelegramSettings;
  } catch {
    // ignore
  }
  return {
    botToken: '',
    chatId: '',
    autoSendOnSave: true,
    autoSendOnDownload: true,
    useEdgeFunction: false,
  };
}

export function saveTelegramSettings(settings: TelegramSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export async function detectTelegramChatId(botToken: string): Promise<{
  ok: boolean;
  chatId?: string;
  label?: string;
  error?: string;
}> {
  if (!botToken.trim()) {
    return { ok: false, error: 'Ingresá primero el token del bot de Telegram.' };
  }
  try {
    const res = await fetch(`https://api.telegram.org/bot${botToken.trim()}/getUpdates`);
    const json = await res.json();
    if (!json.ok) {
      return { ok: false, error: json.description || 'Token inválido en Telegram.' };
    }
    const updates = Array.isArray(json.result) ? json.result : [];
    for (let i = updates.length - 1; i >= 0; i--) {
      const msg = updates[i]?.message || updates[i]?.channel_post || updates[i]?.my_chat_member;
      const chat = msg?.chat;
      if (chat?.id) {
        return {
          ok: true,
          chatId: String(chat.id),
          label: chat.title || chat.username || chat.first_name || String(chat.id),
        };
      }
    }
    return {
      ok: false,
      error: 'Todavía no hay mensajes. Abrí tu bot en Telegram, tocá /start o mandale "hola" y volvé a probar.',
    };
  } catch (err) {
    return { ok: false, error: `Error de red: ${String(err)}` };
  }
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function sendImageToTelegram(opts: {
  settings: TelegramSettings;
  imageDataUrl?: string;
  imageBlob?: Blob;
  filename?: string;
  caption?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { settings, caption = '', filename = 'diseno.png' } = opts;
  const blob = opts.imageBlob ?? (opts.imageDataUrl ? dataUrlToBlob(opts.imageDataUrl) : null);
  if (!blob) return { ok: false, error: 'No hay imagen para enviar.' };

  if (settings.useEdgeFunction && isSupabaseConfigured && supabase) {
    const reader = new FileReader();
    const base64 = await new Promise<string>((resolve) => {
      reader.onload = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
    const { data, error } = await supabase.functions.invoke('telegram-send', {
      body: { imageDataUrl: base64, caption, chatId: settings.chatId || undefined, filename },
    });
    if (error || !data?.ok) {
      return { ok: false, error: error?.message || data?.error || 'Falló la Edge Function telegram-send.' };
    }
    return { ok: true };
  }

  if (!settings.botToken.trim() || !settings.chatId.trim()) {
    return {
      ok: false,
      error: 'Configurá el token y Chat ID en el panel Telegram.',
    };
  }

  try {
    const form = new FormData();
    form.append('chat_id', settings.chatId.trim());
    if (caption.trim()) form.append('caption', caption.trim().slice(0, 1020));

    const isGif = blob.type.includes('gif') || filename.endsWith('.gif');
    const isVideo = blob.type.includes('webm') || blob.type.includes('mp4') || filename.endsWith('.webm');
    const endpoint = isGif ? 'sendAnimation' : isVideo ? 'sendVideo' : 'sendPhoto';
    const field = isGif ? 'animation' : isVideo ? 'video' : 'photo';

    form.append(field, blob, filename);

    const res = await fetch(`https://api.telegram.org/bot${settings.botToken.trim()}/${endpoint}`, {
      method: 'POST',
      body: form,
    });
    const json = await res.json();
    if (!json.ok) {
      return { ok: false, error: json.description || 'Telegram rechazó el envío.' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: `Error enviando a Telegram: ${String(err)}` };
  }
}
