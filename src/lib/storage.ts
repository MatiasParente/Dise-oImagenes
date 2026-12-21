import {
  AiSettings,
  AuthSession,
  ClientProfile,
  LearnedRule,
  SavedDesign,
} from '../types/studio';
import { INITIAL_CLIENTS, INITIAL_DESIGNS, INITIAL_RULES } from './defaults';
import { isSupabaseConfigured, supabase } from './supabase';

const KEYS = {
  clients: 'mp_studio_clients_v1',
  rules: 'mp_studio_rules_v1',
  designs: 'mp_studio_designs_v2',
  session: 'mp_studio_session_v1',
  ai: 'mp_studio_ai_settings_v1',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar error de cuota si las imágenes en modo local son muy pesadas
  }
}

// --- AUTENTICACIÓN ---
export async function getActiveSession(): Promise<AuthSession | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;
    return {
      email: user.email || 'estudio@matiasparente.com',
      name: (user.user_metadata?.name as string) || 'Matías Parente',
      mode: 'supabase',
    };
  }
  return readJson<AuthSession | null>(KEYS.session, null);
}

export async function signInStudio(email: string, password: string): Promise<AuthSession> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) throw new Error(error?.message || 'Credenciales inválidas.');
    return {
      email: data.user.email || email,
      name: (data.user.user_metadata?.name as string) || 'Matías Parente',
      mode: 'supabase',
    };
  }
  // Modo local para desarrollo/demo antes de conectar Supabase
  if (!email.trim() || !password.trim()) {
    throw new Error('Ingresá tu email y contraseña para entrar al estudio.');
  }
  const session: AuthSession = {
    email: email.trim(),
    name: 'Matías Parente',
    mode: 'local',
  };
  writeJson(KEYS.session, session);
  return session;
}

export async function signOutStudio() {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }
  localStorage.removeItem(KEYS.session);
}

// --- AJUSTES DE IA ---
export function loadAiSettings(): AiSettings {
  return readJson<AiSettings>(KEYS.ai, {
    provider: isSupabaseConfigured ? 'supabase' : 'local',
    apiKey: '',
    model: '',
  });
}

export function saveAiSettings(settings: AiSettings) {
  writeJson(KEYS.ai, settings);
}

// --- CLIENTES ---
export async function fetchClients(): Promise<ClientProfile[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: true });
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        name: row.name,
        handle: row.handle || '',
        industry: row.industry || '',
        primaryColor: row.primary_color,
        secondaryColor: row.secondary_color,
        accentColor: row.accent_color,
        fontFamily: row.font_family,
        toneOfVoice: row.tone_of_voice || '',
        defaultHashtags: row.default_hashtags || [],
        logoUrl: row.logo_url,
        createdAt: row.created_at,
      }));
    }
  }
  const existing = readJson<ClientProfile[] | null>(KEYS.clients, null);
  if (!existing) {
    writeJson(KEYS.clients, INITIAL_CLIENTS);
    return INITIAL_CLIENTS;
  }
  return existing;
}

export async function upsertClient(client: ClientProfile): Promise<ClientProfile> {
  if (isSupabaseConfigured && supabase) {
    let logoUrl = client.logoUrl ?? null;
    if (logoUrl && logoUrl.startsWith('data:image/')) {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (userId) {
        const res = await fetch(logoUrl);
        const blob = await res.blob();
        const ext = blob.type.includes('png') ? 'png' : blob.type.includes('svg') ? 'svg' : 'webp';
        const path = `${userId}/logos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: uploadErr } = await supabase.storage.from('media').upload(path, blob, {
          contentType: blob.type,
          upsert: false,
        });
        if (!uploadErr) {
          logoUrl = supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
        }
      }
    }

    const payload = {
      name: client.name,
      handle: client.handle,
      industry: client.industry,
      primary_color: client.primaryColor,
      secondary_color: client.secondaryColor,
      accent_color: client.accentColor,
      font_family: client.fontFamily,
      tone_of_voice: client.toneOfVoice,
      default_hashtags: client.defaultHashtags,
      logo_url: logoUrl,
    };
    const isUuid = /^[0-9a-f-]{36}$/i.test(client.id);
    const query = isUuid
      ? supabase.from('clients').update(payload).eq('id', client.id).select().single()
      : supabase.from('clients').insert(payload).select().single();
    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return { ...client, id: data.id, logoUrl, createdAt: data.created_at };
  }

  const list = await fetchClients();
  const idx = list.findIndex((c) => c.id === client.id);
  const next = idx >= 0 ? list.map((c, i) => (i === idx ? client : c)) : [...list, client];
  writeJson(KEYS.clients, next);
  return client;
}

export async function deleteClient(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('clients').delete().eq('id', id);
    return;
  }
  const list = await fetchClients();
  writeJson(KEYS.clients, list.filter((c) => c.id !== id));
}

// --- REGLAS APRENDIDAS ---
export async function fetchRules(): Promise<LearnedRule[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('learned_rules')
      .select('*')
      .order('is_pinned', { ascending: false })
      .order('created_at', { ascending: false });
    if (!error && data) {
      return data.map((row) => ({
        id: row.id,
        clientId: row.client_id,
        title: row.title,
        instruction: row.instruction,
        summary: row.summary || '',
        platform: row.platform,
        recipePatch: row.recipe_patch || {},
        timesUsed: row.times_used || 0,
        isPinned: Boolean(row.is_pinned),
        createdAt: row.created_at,
      }));
    }
  }
  const existing = readJson<LearnedRule[] | null>(KEYS.rules, null);
  if (!existing) {
    writeJson(KEYS.rules, INITIAL_RULES);
    return INITIAL_RULES;
  }
  return existing;
}

export async function saveRule(rule: LearnedRule): Promise<LearnedRule> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('learned_rules')
      .insert({
        client_id: rule.clientId,
        title: rule.title,
        instruction: rule.instruction,
        summary: rule.summary,
        platform: rule.platform ?? null,
        recipe_patch: rule.recipePatch,
        times_used: rule.timesUsed,
        is_pinned: rule.isPinned,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...rule, id: data.id, createdAt: data.created_at };
  }
  const list = await fetchRules();
  const next = [rule, ...list.filter((r) => r.id !== rule.id)];
  writeJson(KEYS.rules, next);
  return rule;
}

export async function deleteRule(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('learned_rules').delete().eq('id', id);
    return;
  }
  const list = await fetchRules();
  writeJson(KEYS.rules, list.filter((r) => r.id !== id));
}

// --- DISEÑOS / PORTAFOLIO ---
export async function fetchDesigns(onlyPublished = false): Promise<SavedDesign[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase.from('designs').select('*').order('created_at', { ascending: false });
      if (onlyPublished) query = query.eq('is_published', true);
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data.map((row) => ({
          id: row.id,
          clientId: row.client_id,
          clientName: row.client_name,
          title: row.title,
          platform: row.platform,
          imageUrl: row.image_url,
          caption: row.caption || '',
          hashtags: row.hashtags || [],
          recipe: row.recipe,
          isPublished: Boolean(row.is_published),
          createdAt: row.created_at,
        }));
      }
    } catch {
      // Fallback limpio si Supabase no responde todavía
    }
    if (onlyPublished) return INITIAL_DESIGNS;
    return [];
  }
  const existing = readJson<SavedDesign[] | null>(KEYS.designs, null);
  const all = existing ?? INITIAL_DESIGNS;
  if (!existing) writeJson(KEYS.designs, INITIAL_DESIGNS);
  return onlyPublished ? all.filter((d) => d.isPublished) : all;
}

export async function saveDesign(design: SavedDesign): Promise<SavedDesign> {
  if (isSupabaseConfigured && supabase) {
    let finalUrl = design.imageUrl;
    if (design.imageUrl.startsWith('data:image/')) {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error('Necesitás iniciar sesión para subir imágenes.');
      const res = await fetch(design.imageUrl);
      const blob = await res.blob();
      const ext = blob.type.includes('png') ? 'png' : blob.type.includes('webp') ? 'webp' : 'jpg';
      const path = `${userId}/designs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error: uploadErr } = await supabase.storage.from('media').upload(path, blob, {
        contentType: blob.type,
        upsert: false,
      });
      if (uploadErr) {
        throw new Error(`No se pudo subir la imagen: ${uploadErr.message}`);
      }
      finalUrl = supabase.storage.from('media').getPublicUrl(path).data.publicUrl;
    }

    const { data, error } = await supabase
      .from('designs')
      .insert({
        client_id: design.clientId && /^[0-9a-f-]{36}$/i.test(design.clientId) ? design.clientId : null,
        client_name: design.clientName,
        title: design.title,
        platform: design.platform,
        image_url: finalUrl,
        caption: design.caption,
        hashtags: design.hashtags,
        recipe: design.recipe,
        is_published: design.isPublished,
      })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { ...design, id: data.id, imageUrl: finalUrl, createdAt: data.created_at };
  }

  const list = await fetchDesigns(false);
  const next = [design, ...list.filter((d) => d.id !== design.id)].slice(0, 30);
  writeJson(KEYS.designs, next);
  return design;
}

export async function toggleDesignPublished(id: string, isPublished: boolean): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('designs').update({ is_published: isPublished }).eq('id', id);
    return;
  }
  const list = await fetchDesigns(false);
  writeJson(
    KEYS.designs,
    list.map((d) => (d.id === id ? { ...d, isPublished } : d))
  );
}

export async function deleteDesign(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.from('designs').delete().eq('id', id);
    return;
  }
  const list = await fetchDesigns(false);
  writeJson(KEYS.designs, list.filter((d) => d.id !== id));
}
