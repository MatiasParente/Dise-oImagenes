import { Eye, EyeOff, Globe, Trash2 } from 'lucide-react';
import { saveAiSettings } from '../../lib/storage';
import { isSupabaseConfigured } from '../../lib/supabase';
import { AiSettings, SavedDesign } from '../../types/studio';

interface StudioSavedPanelProps {
  aiSettings: AiSettings;
  savedDesigns: SavedDesign[];
  onChangeAiSettings: (next: AiSettings) => void;
  onTogglePublished: (design: SavedDesign) => void;
  onUseStructure: (design: SavedDesign) => void;
  onDeleteDesign: (id: string) => void;
}

export function StudioSavedPanel({
  aiSettings,
  savedDesigns,
  onChangeAiSettings,
  onTogglePublished,
  onUseStructure,
  onDeleteDesign,
}: StudioSavedPanelProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
            Motor de IA
          </h4>
          <span
            className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
              isSupabaseConfigured ? 'bg-[#E8FBF2] text-[#0F7A4D]' : 'bg-[#FFF2DC] text-[#9A5B00]'
            }`}
          >
            {isSupabaseConfigured ? 'Supabase ON' : 'Modo local'}
          </span>
        </div>
        <select
          value={aiSettings.provider}
          onChange={(e) => {
            const next = { ...aiSettings, provider: e.target.value as AiSettings['provider'] };
            onChangeAiSettings(next);
            saveAiSettings(next);
          }}
          className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-xs font-semibold outline-none"
        >
          <option value="supabase">Supabase Edge Function (ai-assistant)</option>
          <option value="local">Intérprete local instantáneo</option>
          <option value="gemini">Gemini API directa</option>
          <option value="openai">OpenAI API directa</option>
        </select>
        {(aiSettings.provider === 'gemini' || aiSettings.provider === 'openai') && (
          <input
            type="password"
            value={aiSettings.apiKey}
            onChange={(e) => {
              const next = { ...aiSettings, apiKey: e.target.value };
              onChangeAiSettings(next);
              saveAiSettings(next);
            }}
            placeholder="Pegá tu API key..."
            className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-xs outline-none"
          />
        )}
      </section>

      <section className="space-y-2">
        <h4 className="font-display text-xs font-extrabold uppercase tracking-wider text-[#5C5047]">
          Biblioteca ({savedDesigns.length})
        </h4>
        {savedDesigns.map((d) => (
          <div
            key={d.id}
            className="flex items-center gap-3 rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-2"
          >
            <img
              src={d.imageUrl}
              alt={d.title}
              className="h-12 w-12 shrink-0 rounded-xl object-cover bg-[#F7EFE3]"
            />
            <div className="min-w-0 flex-1">
              <div className="truncate font-display text-xs font-bold">{d.title}</div>
              <div className="text-[10px] text-[#6C6057]">{d.clientName}</div>
              <div className="mt-1 flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onTogglePublished(d)}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    d.isPublished
                      ? 'bg-[#E8FBF2] text-[#0F7A4D]'
                      : 'bg-[#F7EFE3] text-[#6C6057]'
                  }`}
                >
                  {d.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  <span>{d.isPublished ? 'Portada' : 'Privado'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUseStructure(d)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#E8EEFF] px-2 py-0.5 text-[10px] font-bold text-[#2558FF]"
                >
                  <Globe className="h-3 w-3" />
                  <span>Usar estructura</span>
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onDeleteDesign(d.id)}
              className="rounded p-1 text-[#6C6057] hover:bg-[#FFEBE6] hover:text-[#B92E10]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}
