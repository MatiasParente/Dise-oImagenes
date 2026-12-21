import {
  AiSettings,
  AiSuggestion,
  CanvasElement,
  ClientProfile,
  DesignRecipe,
  LearnedRule,
  PlatformKey,
  RecipePatch,
} from '../types/studio';
import { makeLineEl, makeShapeEl, makeStickerEl, makeTextEl } from './templates';
import { AI_EDGE_FUNCTION, isSupabaseConfigured, supabase } from './supabase';

const COLOR_MAP: Record<string, { hex: string; hex2: string; label: string }> = {
  coral: { hex: '#FF5A36', hex2: '#FFB800', label: 'coral y ámbar' },
  naranja: { hex: '#FF6B2B', hex2: '#FFC145', label: 'naranja cálido' },
  amarillo: { hex: '#FFB800', hex2: '#FFE58F', label: 'amarillo solar' },
  azul: { hex: '#2558FF', hex2: '#7EA6FF', label: 'azul cobalto' },
  celeste: { hex: '#38BDF8', hex2: '#BAE6FD', label: 'celeste suave' },
  verde: { hex: '#14A86B', hex2: '#86EFAC', label: 'verde esmeralda' },
  rosa: { hex: '#E84D8A', hex2: '#FBCFE8', label: 'rosa editorial' },
  negro: { hex: '#141214', hex2: '#3A322C', label: 'negro carbón' },
  oscuro: { hex: '#1A1614', hex2: '#3B312B', label: 'oscuro editorial' },
  crema: { hex: '#FAF3E7', hex2: '#F0E4D2', label: 'crema cálido' },
  blanco: { hex: '#FFFBF5', hex2: '#F4EDE2', label: 'blanco papel' },
};

const FONT_KEYWORDS: Record<string, string> = {
  bebas: 'Bebas Neue',
  oswald: 'Oswald',
  playfair: 'Playfair Display',
  fraunces: 'Fraunces',
  caveat: 'Caveat',
  manuscrit: 'Caveat',
  montserrat: 'Montserrat',
  syne: 'Syne',
  space: 'Space Grotesk',
  mono: 'JetBrains Mono',
  bricolage: 'Bricolage Grotesque',
};

function generateCaptionAndHashtags(
  instruction: string,
  recipe: DesignRecipe,
  client?: ClientProfile
): { caption: string; hashtags: string[] } {
  const titleEl = recipe.elements.find((e) => e.type === 'text');
  const brand = client?.name || 'nuestro estudio';
  const topic =
    titleEl && titleEl.type === 'text' && titleEl.text.trim().length > 2
      ? titleEl.text.replace(/\n/g, ' ').trim()
      : `lo nuevo de ${brand}`;

  const platLine: Record<PlatformKey, string> = {
    instagram_feed: 'Contanos en comentarios qué te parece esta versión o qué te gustaría ver después.',
    instagram_square: 'Guardalo para tenerlo a mano cuando necesites inspiración.',
    story_reels: 'Respondé esta historia y te pasamos más detalles.',
    youtube_thumb: 'El video completo ya está disponible en el canal.',
    tiktok_cover: 'Seguinos para ver el proceso completo y próximos lanzamientos.',
  };

  const lower = instruction.toLowerCase();
  const hook =
    lower.includes('lanzamiento') || lower.includes('nuevo')
      ? `Ya está listo: ${topic}.`
      : lower.includes('promo') || lower.includes('descuento')
        ? `Esta semana tenés una oportunidad especial en ${brand}.`
        : `${topic}.`;

  const caption = `${hook} Cuidamos cada detalle para mantener la identidad de ${brand} clara y consistente. ${platLine[recipe.platform]}`;

  const baseTags = client?.defaultHashtags?.length
    ? client.defaultHashtags
    : ['contenido', 'redes', 'diseño', 'socialmedia', 'marca'];

  const extraByPlatform: Record<PlatformKey, string[]> = {
    instagram_feed: ['instagramargentina', 'feedcreativo'],
    instagram_square: ['postcreativo', 'identidadvisual'],
    story_reels: ['reels', 'stories'],
    youtube_thumb: ['youtube', 'nuevovideo'],
    tiktok_cover: ['tiktok', 'detrasdeescena'],
  };

  return {
    caption,
    hashtags: Array.from(new Set([...baseTags, ...extraByPlatform[recipe.platform]])).slice(0, 7),
  };
}

function parseLocalInstruction(
  instruction: string,
  recipe: DesignRecipe,
  client?: ClientProfile
): AiSuggestion {
  const lower = instruction.toLowerCase();
  const patch: RecipePatch = { background: {}, effects: {} };
  const addElements: CanvasElement[] = [];
  const notes: string[] = [];

  // Formato
  if (lower.includes('story') || lower.includes('historia') || lower.includes('reel')) {
    patch.platform = 'story_reels';
    notes.push('formato Story 9:16');
  } else if (lower.includes('youtube') || lower.includes('miniatura')) {
    patch.platform = 'youtube_thumb';
    notes.push('formato Miniatura YouTube 16:9');
  } else if (lower.includes('tiktok')) {
    patch.platform = 'tiktok_cover';
    notes.push('formato Portada TikTok');
  } else if (lower.includes('cuadrad') || lower.includes('1:1')) {
    patch.platform = 'instagram_square';
    notes.push('formato 1:1');
  } else if (lower.includes('feed') || lower.includes('4:5')) {
    patch.platform = 'instagram_feed';
    notes.push('formato IG Feed 4:5');
  }

  // Tipo de fondo
  if (lower.includes('blur') || lower.includes('borros')) {
    patch.background = { type: 'blur_image', blur: 30, overlayColor: '#1F1A17', overlayOpacity: 0.36 };
    notes.push('fondo borroso');
  } else if (lower.includes('grilla') || lower.includes('papel') || lower.includes('cuadricul')) {
    patch.background = { type: 'grid_paper', color: '#FAF3E7', color2: client?.accentColor ?? '#1F1A17', patternOpacity: 0.12 };
    notes.push('fondo papel grilla');
  } else if (lower.includes('puntos') || lower.includes('dots')) {
    patch.background = { type: 'dots', color: '#FFFBF5', color2: client?.primaryColor ?? '#1F1A17', patternOpacity: 0.18 };
    notes.push('fondo de puntos');
  } else if (lower.includes('degrad') || lower.includes('gradiente')) {
    patch.background = { type: 'gradient', overlayOpacity: 0.08 };
    notes.push('fondo degradado');
  } else if (lower.includes('split') || lower.includes('dos tono') || lower.includes('mitad')) {
    patch.background = { type: 'split', overlayOpacity: 0 };
    notes.push('fondo dividido en dos tonos');
  } else if (lower.includes('liso') || lower.includes('solido') || lower.includes('sólido')) {
    patch.background = { type: 'solid', overlayOpacity: 0 };
    notes.push('fondo liso');
  }

  // Colores
  let detectedColor = client?.primaryColor ?? '#FF5A36';
  for (const [key, val] of Object.entries(COLOR_MAP)) {
    if (lower.includes(key)) {
      detectedColor = val.hex;
      patch.background = {
        ...patch.background,
        color: val.hex,
        color2: val.hex2,
      };
      if (!patch.background.type) patch.background.type = 'gradient';
      notes.push(`paleta ${val.label}`);
      break;
    }
  }

  // Agregar formas, stickers, líneas o textos
  if (lower.includes('agreg') || lower.includes('sum') || lower.includes('pon') || lower.includes('añad')) {
    if (lower.includes('circulo') || lower.includes('círculo')) {
      addElements.push(makeShapeEl({ shape: 'circle', name: 'Círculo IA', x: 64, y: 12, w: 26, h: 21, fill: detectedColor }));
      notes.push('círculo agregado');
    }
    if (lower.includes('rectangulo') || lower.includes('rectángulo') || lower.includes('cuadrado')) {
      addElements.push(makeShapeEl({ shape: 'rounded', name: 'Rectángulo IA', x: 10, y: 14, w: 38, h: 24, borderRadius: 24, fill: detectedColor }));
      notes.push('rectángulo agregado');
    }
    if (lower.includes('triangulo') || lower.includes('triángulo')) {
      addElements.push(makeShapeEl({ shape: 'triangle', name: 'Triángulo IA', x: 62, y: 58, w: 28, h: 24, fill: client?.secondaryColor ?? '#FFB800' }));
      notes.push('triángulo agregado');
    }
    if (lower.includes('estrella')) {
      addElements.push(makeShapeEl({ shape: 'star', name: 'Estrella IA', x: 66, y: 12, w: 24, h: 20, fill: '#FFB800' }));
      notes.push('estrella agregada');
    }
    if (lower.includes('linea') || lower.includes('línea') || lower.includes('separador')) {
      addElements.push(
        makeLineEl({
          name: 'Línea IA',
          lineStyle: lower.includes('puntead') ? 'dashed' : lower.includes('flecha') ? 'arrow_right' : 'solid',
          color: detectedColor,
          x: 10,
          y: 72,
          w: 80,
          strokeWidth: 6,
        })
      );
      notes.push('línea agregada');
    }
    if (lower.includes('sticker') || lower.includes('sello')) {
      addElements.push(
        makeStickerEl({
          name: 'Sello IA',
          sticker: lower.includes('cinta') ? 'tape' : lower.includes('flecha') ? 'arrow_curved' : lower.includes('destello') ? 'sparkles' : 'starburst',
          color: '#FFB800',
          secondaryColor: '#1F1A17',
          label: 'NUEVO',
          x: 68,
          y: 12,
          w: 24,
          h: 19,
          rotation: 8,
        })
      );
      notes.push('sticker agregado');
    }
    const quoted = instruction.match(/["“](.+?)["”]/);
    if (quoted && quoted[1]) {
      addElements.push(
        makeTextEl({
          name: quoted[1].slice(0, 16),
          text: quoted[1],
          x: 10,
          y: 10,
          w: 80,
          fontSize: 64,
          fontFamily: client?.fontFamily || 'Bricolage Grotesque',
          color: '#FFFBF5',
        })
      );
      notes.push(`texto "${quoted[1]}" agregado`);
    }
  }

  // Modificar tipografías / estilos / efectos existentes
  const nextElements = recipe.elements.map((el) => {
    if (el.type === 'text') {
      let changed = { ...el };
      let touched = false;
      for (const [kw, fontName] of Object.entries(FONT_KEYWORDS)) {
        if (lower.includes(kw)) {
          changed.fontFamily = fontName;
          touched = true;
          if (!notes.includes(`tipografía ${fontName}`)) notes.push(`tipografía ${fontName}`);
          break;
        }
      }
      if (lower.includes('cursiva') || lower.includes('italic')) {
        changed.fontStyle = 'italic';
        touched = true;
        if (!notes.includes('texto en cursiva')) notes.push('texto en cursiva');
      }
      if (lower.includes('negrita') || lower.includes('bold')) {
        changed.fontWeight = '800';
        touched = true;
        if (!notes.includes('texto en negrita')) notes.push('texto en negrita');
      }
      if (lower.includes('mayuscula') || lower.includes('mayúscula')) {
        changed.uppercase = true;
        touched = true;
      }
      if (lower.includes('texto blanco') || lower.includes('letra blanca')) {
        changed.color = '#FFFBF5';
        touched = true;
        if (!notes.includes('texto en blanco')) notes.push('texto en blanco');
      } else if (lower.includes('texto negro') || lower.includes('letra negra')) {
        changed.color = '#1F1A17';
        touched = true;
        if (!notes.includes('texto en negro')) notes.push('texto en negro');
      }
      return touched ? changed : el;
    }
    if (el.type === 'image') {
      let changed = { ...el };
      let touched = false;
      if (lower.includes('mas zoom') || lower.includes('más zoom')) {
        changed.zoom = Math.min(2.5, Number(((changed.zoom || 1) + 0.2).toFixed(2)));
        touched = true;
        if (!notes.includes('más zoom')) notes.push('más zoom');
      } else if (lower.includes('menos zoom')) {
        changed.zoom = Math.max(0.8, Number(((changed.zoom || 1) - 0.18).toFixed(2)));
        touched = true;
        if (!notes.includes('menos zoom')) notes.push('menos zoom');
      }
      if (lower.includes('blanco y negro') || lower.includes('monocrom')) {
        changed.grayscale = 1;
        changed.contrast = 1.2;
        touched = true;
        if (!notes.includes('blanco y negro')) notes.push('blanco y negro');
      }
      if (lower.includes('calid') || lower.includes('cálid')) {
        changed.warmth = 0.22;
        changed.saturate = 1.12;
        changed.grayscale = 0;
        touched = true;
        if (!notes.includes('tono cálido')) notes.push('tono cálido');
      }
      if (lower.includes('contraste') || lower.includes('impacto')) {
        changed.contrast = 1.2;
        changed.saturate = 1.14;
        touched = true;
        if (!notes.includes('más contraste')) notes.push('más contraste');
      }
      if (lower.includes('inclin') || lower.includes('rotad')) {
        changed.rotation = -4;
        touched = true;
        if (!notes.includes('foto inclinada')) notes.push('foto inclinada');
      }
      return touched ? changed : el;
    }
    return el;
  });

  const elementsChanged = nextElements.some((el, i) => el !== recipe.elements[i]);
  if (elementsChanged) patch.elements = nextElements;
  if (addElements.length > 0) patch.addElements = addElements;

  if (lower.includes('viñeta') || lower.includes('oscuro abajo')) {
    patch.effects = { ...patch.effects, vignette: 0.24, bottomScrim: 0.45 };
    notes.push('viñeta y contraste inferior');
  }
  if (lower.includes('grano')) {
    patch.effects = { ...patch.effects, grain: 0.08 };
    notes.push('grano editorial');
  }

  if (Object.keys(patch.background ?? {}).length === 0) delete patch.background;
  if (Object.keys(patch.effects ?? {}).length === 0) delete patch.effects;

  if (notes.length === 0) {
    patch.effects = { grain: 0.04, vignette: 0.14 };
    notes.push('realce sutil editorial (grano y viñeta suave)');
  }

  const { caption, hashtags } = generateCaptionAndHashtags(
    instruction,
    { ...recipe, platform: patch.platform ?? recipe.platform },
    client
  );
  const shortTitle = notes[0].charAt(0).toUpperCase() + notes[0].slice(1);

  return {
    id: `ai-${Date.now()}`,
    instruction,
    summary: `Apliqué: ${notes.join(', ')}.`,
    patch,
    caption,
    hashtags,
    ruleCandidate: {
      title: shortTitle.slice(0, 34),
      summary: notes.slice(0, 3).join(' + '),
    },
    source: 'local',
    createdAt: new Date().toISOString(),
  };
}

function buildSystemPrompt(recipe: DesignRecipe, client?: ClientProfile, learnedRules: LearnedRule[] = []): string {
  // Evitar enviar base64 pesados al LLM
  const slimElements = recipe.elements.map((el) =>
    el.type === 'image' ? { ...el, src: el.src ? '[image]' : '', originalSrc: undefined } : el
  );
  return `Sos un director de arte y community manager para Matías Parente.
Respondé SOLO con un JSON válido (sin markdown ni emojis) con esta estructura:
{
  "summary": "Explicación corta en español rioplatense",
  "patch": {
    "platform": "instagram_feed | instagram_square | story_reels | youtube_thumb | tiktok_cover (opcional)",
    "background": { "type": "blur_image | solid | gradient | split | grid_paper | dots", "color": "#hex", "color2": "#hex", "angle": 135, "blur": 24, "overlayOpacity": 0.3 },
    "effects": { "brightness": 1, "contrast": 1.08, "saturate": 1.1, "warmth": 0, "grayscale": 0, "vignette": 0.12, "grain": 0.04, "bottomScrim": 0.3 },
    "addElements": [ /* opcional: elementos nuevos de tipo shape, text, sticker o line con x,y,w,h en 0..100 */ ]
  },
  "caption": "Copy humano y natural listo para redes, sin emojis",
  "hashtags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "ruleCandidate": { "title": "Nombre corto", "summary": "Qué guarda esta regla" }
}
Cliente: ${JSON.stringify(client ?? {})}
Reglas previas: ${JSON.stringify(learnedRules.map((r) => ({ title: r.title, summary: r.summary })))}
Elementos actuales: ${JSON.stringify(slimElements)}`;
}

export async function testAiConnection(
  settings: AiSettings
): Promise<{ ok: boolean; status: string; provider: string }> {
  if (settings.provider === 'local') {
    return {
      ok: true,
      provider: 'local',
      status: 'Intérprete local activo y listo (no requiere API key).',
    };
  }

  if (settings.provider === 'supabase') {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, provider: 'supabase', status: 'Supabase no está configurado en .env.' };
    }
    try {
      const { data, error } = await supabase.functions.invoke(AI_EDGE_FUNCTION, {
        body: {
          instruction: 'ping de prueba',
          recipe: { platform: 'instagram_feed', elements: [] },
          client: {},
          learnedRules: [],
        },
      });
      if (error) {
        return {
          ok: false,
          provider: 'supabase',
          status: `Edge Function no respondió (${error.message}). Desplegala con: npx supabase functions deploy ai-assistant --project-ref sejahwpkomgybelqzdps`,
        };
      }
      if (data?.fallbackToLocal) {
        return {
          ok: false,
          provider: 'supabase',
          status: 'La Edge Function está desplegada pero falta GEMINI_API_KEY u OPENAI_API_KEY en Supabase Secrets.',
        };
      }
      return { ok: true, provider: 'supabase', status: 'Conectado correctamente a ai-assistant en Supabase.' };
    } catch (err) {
      return { ok: false, provider: 'supabase', status: `Error de red: ${String(err)}` };
    }
  }

  if (!settings.apiKey.trim()) {
    return { ok: false, provider: settings.provider, status: 'Pegá tu API key antes de probar la conexión.' };
  }

  try {
    if (settings.provider === 'gemini') {
      const model = settings.model || 'gemini-2.5-flash';
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: 'Responde solo OK' }] }],
          }),
        }
      );
      if (!res.ok) {
        return { ok: false, provider: 'gemini', status: `Gemini respondió HTTP ${res.status}. Revisá tu API key o modelo.` };
      }
      return { ok: true, provider: 'gemini', status: `Conectado a Gemini (${model}).` };
    }

    const model = settings.model || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        max_tokens: 5,
        messages: [{ role: 'user', content: 'OK' }],
      }),
    });
    if (!res.ok) {
      return { ok: false, provider: 'openai', status: `OpenAI respondió HTTP ${res.status}. Revisá tu API key o modelo.` };
    }
    return { ok: true, provider: 'openai', status: `Conectado a OpenAI (${model}).` };
  } catch (err) {
    return { ok: false, provider: settings.provider, status: `Error al conectar: ${String(err)}` };
  }
}

export async function runAiInstruction(
  instruction: string,
  recipe: DesignRecipe,
  settings: AiSettings,
  client?: ClientProfile,
  learnedRules: LearnedRule[] = []
): Promise<AiSuggestion> {
  if (settings.provider === 'supabase' && isSupabaseConfigured && supabase) {
    const slimRecipe = {
      ...recipe,
      elements: recipe.elements.map((el) =>
        el.type === 'image' ? { ...el, src: el.src ? '[image]' : '', originalSrc: undefined } : el
      ),
    };
    const { data, error } = await supabase.functions.invoke(AI_EDGE_FUNCTION, {
      body: { instruction, recipe: slimRecipe, client, learnedRules },
    });
    if (error) {
      throw new Error(error.message || 'No se pudo conectar con la Edge Function ai-assistant.');
    }
    if (data?.fallbackToLocal) {
      const localRes = parseLocalInstruction(instruction, recipe, client);
      return {
        ...localRes,
        summary: `${localRes.summary} (Edge Function activa en modo local: configurá GEMINI_API_KEY u OPENAI_API_KEY en Secrets de Supabase para usar IA generativa.)`,
      };
    }
    return {
      id: `ai-${Date.now()}`,
      instruction,
      summary: data.summary || 'Ajustes aplicados según tus instrucciones.',
      patch: data.patch || {},
      caption: data.caption || '',
      hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
      ruleCandidate: data.ruleCandidate || { title: 'Regla IA', summary: instruction.slice(0, 60) },
      source: 'supabase',
      createdAt: new Date().toISOString(),
    };
  }

  if (settings.provider === 'gemini' && settings.apiKey.trim()) {
    const model = settings.model || 'gemini-2.5-flash';
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(settings.apiKey.trim())}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            { role: 'user', parts: [{ text: `${buildSystemPrompt(recipe, client, learnedRules)}\n\nInstrucción: ${instruction}` }] },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );
    if (!res.ok) throw new Error(`Error Gemini (${res.status}). Verificá tu API key.`);
    const json = await res.json();
    const raw = json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(raw);
    return {
      id: `ai-${Date.now()}`,
      instruction,
      summary: parsed.summary || 'Listo, apliqué los cambios.',
      patch: parsed.patch || {},
      caption: parsed.caption || '',
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
      ruleCandidate: parsed.ruleCandidate || { title: 'Regla Gemini', summary: instruction.slice(0, 60) },
      source: 'gemini',
      createdAt: new Date().toISOString(),
    };
  }

  if (settings.provider === 'openai' && settings.apiKey.trim()) {
    const model = settings.model || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${settings.apiKey.trim()}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildSystemPrompt(recipe, client, learnedRules) },
          { role: 'user', content: instruction },
        ],
      }),
    });
    if (!res.ok) throw new Error(`Error OpenAI (${res.status}). Verificá tu API key.`);
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);
    return {
      id: `ai-${Date.now()}`,
      instruction,
      summary: parsed.summary || 'Listo, apliqué los cambios.',
      patch: parsed.patch || {},
      caption: parsed.caption || '',
      hashtags: Array.isArray(parsed.hashtags) ? parsed.hashtags : [],
      ruleCandidate: parsed.ruleCandidate || { title: 'Regla OpenAI', summary: instruction.slice(0, 60) },
      source: 'openai',
      createdAt: new Date().toISOString(),
    };
  }

  await new Promise((resolve) => setTimeout(resolve, 220));
  return parseLocalInstruction(instruction, recipe, client);
}
