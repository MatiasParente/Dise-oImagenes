import { useState } from 'react';
import { BookmarkPlus, Check, Copy, Send } from 'lucide-react';
import { QUICK_AI_PROMPTS } from './catalog';
import { saveAiSettings } from '../../lib/storage';
import { AiSettings, AiSuggestion, ClientProfile } from '../../types/studio';

interface StudioAiPanelProps {
  aiSettings: AiSettings;
  aiInput: string;
  aiLoading: boolean;
  aiTesting: boolean;
  aiStatus: { ok: boolean; text: string } | null;
  aiHistory: AiSuggestion[];
  latestCaption: string;
  latestHashtags: string[];
  activeClient?: ClientProfile;
  onChangeAiSettings: (next: AiSettings) => void;
  onClearStatus: () => void;
  onTestAi: () => void;
  onChangeInput: (val: string) => void;
  onRunAi: (promptOverride?: string) => void;
  onChangeCaption: (val: string) => void;
  onSaveRuleFromAi: (suggestion: AiSuggestion, scope: 'client' | 'global') => void;
}

export function StudioAiPanel({
  aiSettings,
  aiInput,
  aiLoading,
  aiTesting,
  aiStatus,
  aiHistory,
  latestCaption,
  latestHashtags,
  activeClient,
  onChangeAiSettings,
  onClearStatus,
  onTestAi,
  onChangeInput,
  onRunAi,
  onChangeCaption,
  onSaveRuleFromAi,
}: StudioAiPanelProps) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-[#1F1A17]">Asistente IA</h4>
          <button
            type="button"
            onClick={onTestAi}
            disabled={aiTesting}
            className="rounded-full bg-[#E8EEFF] px-2.5 py-1 font-mono text-[10px] font-bold text-[#2558FF] hover:bg-[#2558FF] hover:text-[#FFFBF5]"
          >
            {aiTesting ? 'Probando...' : 'Probar conexión'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <select
            value={aiSettings.provider}
            onChange={(e) => {
              const provider = e.target.value as AiSettings['provider'];
              const defaultModel =
                provider === 'gemini' ? 'gemini-2.5-pro' : provider === 'openai' ? 'gpt-4o' : '';
              const next = { ...aiSettings, provider, model: defaultModel };
              onChangeAiSettings(next);
              saveAiSettings(next);
              onClearStatus();
            }}
            className="rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-2 py-1.5 text-[11px] font-bold outline-none"
          >
            <option value="local">Local (sin API)</option>
            <option value="supabase">Supabase IA</option>
            <option value="gemini">Gemini directo</option>
            <option value="openai">OpenAI directo</option>
          </select>
          {aiSettings.provider === 'gemini' || aiSettings.provider === 'openai' ? (
            <select
              value={
                aiSettings.model || (aiSettings.provider === 'gemini' ? 'gemini-2.5-pro' : 'gpt-4o')
              }
              onChange={(e) => {
                const next = { ...aiSettings, model: e.target.value };
                onChangeAiSettings(next);
                saveAiSettings(next);
              }}
              className="rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-2 py-1.5 text-[11px] font-bold outline-none"
            >
              {aiSettings.provider === 'gemini' ? (
                <>
                  <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                  <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                </>
              ) : (
                <>
                  <option value="gpt-4o">GPT-4o (Potente)</option>
                  <option value="gpt-4o-mini">GPT-4o mini</option>
                </>
              )}
            </select>
          ) : (
            <div className="flex items-center justify-center rounded-xl bg-[#F7EFE3] px-2 text-[10px] font-semibold text-[#5C5047]">
              {aiSettings.provider === 'supabase' ? 'Edge Function' : 'Instantáneo'}
            </div>
          )}
        </div>

        {(aiSettings.provider === 'gemini' || aiSettings.provider === 'openai') && (
          <input
            type="password"
            value={aiSettings.apiKey}
            onChange={(e) => {
              const next = { ...aiSettings, apiKey: e.target.value };
              onChangeAiSettings(next);
              saveAiSettings(next);
            }}
            placeholder={`Pegá tu API key de ${aiSettings.provider === 'gemini' ? 'Gemini' : 'OpenAI'}...`}
            className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-3 py-2 text-xs outline-none focus:border-[#2558FF]"
          />
        )}

        {aiStatus && (
          <div
            className={`rounded-xl px-3 py-2 text-[11px] font-semibold leading-snug ${
              aiStatus.ok
                ? 'border border-[#14A86B]/30 bg-[#E8FBF2] text-[#0F7A4D]'
                : 'border border-[#FF5A36]/30 bg-[#FFEBE6] text-[#B92E10]'
            }`}
          >
            {aiStatus.text}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onRunAi();
          }}
          className="space-y-2"
        >
          <textarea
            rows={3}
            value={aiInput}
            onChange={(e) => onChangeInput(e.target.value)}
            placeholder='Ej.: "agregá un círculo coral, cambiá la fuente a Bebas Neue y sumá un sticker nuevo"'
            className="w-full rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] p-2.5 text-sm outline-none focus:border-[#2558FF]"
          />
          <button
            type="submit"
            disabled={aiLoading || !aiInput.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2558FF] py-2.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#1b46d9] disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{aiLoading ? 'Aplicando...' : 'Aplicar instrucciones'}</span>
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_AI_PROMPTS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => onRunAi(chip)}
              className="rounded-full bg-[#F7EFE3] px-2.5 py-1 text-left text-[11px] font-medium hover:bg-[#FFB800]/60"
            >
              {chip}
            </button>
          ))}
        </div>
      </div>

      {(latestCaption || latestHashtags.length > 0) && (
        <div className="rounded-2xl border border-[#14A86B]/30 bg-[#E8FBF2]/60 p-4 space-y-3">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <span className="font-mono text-[10px] font-bold uppercase text-[#0F7A4D]">
                Copy sugerido
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(latestCaption);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F7A4D]"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={latestCaption}
              onChange={(e) => onChangeCaption(e.target.value)}
              className="w-full rounded-xl border border-[#14A86B]/20 bg-[#FFFFFF] p-2 text-xs outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {latestHashtags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-medium"
              >
                #{tag.replace(/^#/, '')}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {aiHistory.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border border-[#1F1A17]/10 bg-[#FFFFFF] p-3"
          >
            <div className="text-xs font-bold text-[#1F1A17]">"{item.instruction}"</div>
            <p className="mt-1 text-xs text-[#5C5047]">{item.summary}</p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => onSaveRuleFromAi(item, 'client')}
                className="inline-flex items-center gap-1 rounded-full bg-[#FF5A36] px-2.5 py-1 text-[11px] font-bold text-[#FFFBF5]"
              >
                <BookmarkPlus className="h-3 w-3" />
                <span>Guardar para {activeClient?.name || 'cliente'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSaveRuleFromAi(item, 'global')}
                className="rounded-full bg-[#F7EFE3] px-2.5 py-1 text-[11px] font-bold"
              >
                Global
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
