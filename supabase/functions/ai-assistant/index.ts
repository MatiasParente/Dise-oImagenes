// Supabase Edge Function: ai-assistant
// Guarda la API key de Gemini u OpenAI en los Secrets de Supabase (nunca en el navegador).
// Secrets: supabase secrets set GEMINI_API_KEY=... (o OPENAI_API_KEY=...)

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { instruction, recipe, client, learnedRules } = await req.json();
    const geminiKey = Deno.env.get('GEMINI_API_KEY');
    const openaiKey = Deno.env.get('OPENAI_API_KEY');

    if (!geminiKey && !openaiKey) {
      return new Response(
        JSON.stringify({
          fallbackToLocal: true,
          message: 'Configurá GEMINI_API_KEY o OPENAI_API_KEY en Supabase Edge Functions > Secrets para activar IA generativa.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = `Sos un asistente de dirección de arte y community management para Matías Parente.
Respondé ÚNICAMENTE con un JSON válido (sin markdown, sin emojis) con esta forma:
{
  "summary": "Explicación corta y natural en español rioplatense de los cambios aplicados",
  "patch": {
    "platform": "instagram_feed | instagram_square | story_reels | youtube_thumb | tiktok_cover (opcional)",
    "background": { "type": "blur_image | solid | gradient | split | grid_paper | dots", "color": "#hex", "color2": "#hex", "angle": 135, "blur": 26, "overlayOpacity": 0.3 },
    "effects": { "brightness": 1, "contrast": 1.08, "saturate": 1.1, "warmth": 0, "grayscale": 0, "vignette": 0.15, "grain": 0.04, "bottomScrim": 0.3 },
    "addElements": [
      // Opcional: podés sumar elementos nuevos con x,y,w,h en % (0..100), opacity:1, visible:true, locked:false, rotation:0, shadow:false
      // shape: { id, type:"shape", name, shape:"rect|rounded|circle|triangle|diamond|star|arch|hexagon|blob", fill:"#hex", stroke:"transparent", strokeWidth:0, borderRadius:24 }
      // text: { id, type:"text", name, text, fontFamily:"Bricolage Grotesque|Bebas Neue|Fraunces|Playfair Display|Oswald|Caveat|Montserrat|Syne|Space Grotesk|DM Sans|JetBrains Mono", fontSize:64, fontWeight:"700", fontStyle:"normal|italic", underline:false, uppercase:false, align:"left|center|right", letterSpacing:0, lineHeight:1.08, color:"#FFFBF5", bgColor:"transparent", bgPadding:14, bgRadius:18, strokeColor:"transparent", strokeWidth:0 }
      // sticker: { id, type:"sticker", name, sticker:"starburst|tape|arrow_curved|sparkles|burst_lines|check_seal|frame_corner|speech_bubble|scribble_underline|badge_ribbon", color:"#hex", secondaryColor:"#hex", label:"" }
      // line: { id, type:"line", name, lineStyle:"solid|dashed|dotted|arrow_right|double_arrow", color:"#hex", strokeWidth:6 }
    ]
  },
  "caption": "Texto listo para publicar en redes, natural y humano, sin emojis",
  "hashtags": ["hashtag1", "hashtag2", "hashtag3", "hashtag4", "hashtag5"],
  "ruleCandidate": { "title": "Nombre corto de la regla", "summary": "Qué guarda esta regla para próximas fotos" }
}
Incluí en "patch" solo lo que cambie.
Cliente: ${JSON.stringify(client ?? {})}
Reglas aprendidas: ${JSON.stringify(learnedRules ?? [])}
Receta actual: ${JSON.stringify(recipe ?? {})}`;

    let rawText = '';

    if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\nInstrucción del usuario: ${instruction}` }] }],
            generationConfig: { responseMimeType: 'application/json' },
          }),
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    } else if (openaiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: instruction },
          ],
        }),
      });
      if (!res.ok) throw new Error(`OpenAI HTTP ${res.status}`);
      const data = await res.json();
      rawText = data?.choices?.[0]?.message?.content ?? '{}';
    }

    const parsed = JSON.parse(rawText);
    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
