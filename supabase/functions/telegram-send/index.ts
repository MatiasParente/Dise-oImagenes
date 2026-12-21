// Supabase Edge Function: telegram-send
// Guarda TELEGRAM_BOT_TOKEN (y opcionalmente TELEGRAM_CHAT_ID) en Secrets de Supabase
// para no exponer el token del bot en el navegador.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN');
    const defaultChatId = Deno.env.get('TELEGRAM_CHAT_ID');
    const { imageDataUrl, caption = '', chatId, filename = 'diseno.png' } = await req.json();

    const targetChatId = chatId || defaultChatId;
    if (!botToken || !targetChatId) {
      return new Response(
        JSON.stringify({
          ok: false,
          error: 'Configura TELEGRAM_BOT_TOKEN y TELEGRAM_CHAT_ID en Supabase Secrets.',
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const [header, b64] = String(imageDataUrl).split(',');
    const mimeMatch = header.match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const raw = atob(b64);
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const blob = new Blob([bytes], { type: mime });

    const form = new FormData();
    form.append('chat_id', String(targetChatId));
    if (caption) form.append('caption', String(caption).slice(0, 1020));
    const isGif = mime.includes('gif') || String(filename).endsWith('.gif');
    const isVideo = mime.includes('webm') || String(filename).endsWith('.webm');
    const endpoint = isGif ? 'sendAnimation' : isVideo ? 'sendVideo' : 'sendPhoto';
    const field = isGif ? 'animation' : isVideo ? 'video' : 'photo';
    form.append(field, blob, String(filename));

    const res = await fetch(`https://api.telegram.org/bot${botToken}/${endpoint}`, {
      method: 'POST',
      body: form,
    });
    const json = await res.json();
    return new Response(JSON.stringify({ ok: Boolean(json.ok), error: json.description }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ ok: false, error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
