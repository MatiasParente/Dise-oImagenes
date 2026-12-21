import { ChangeEvent, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Code2, Copy, Download, Upload, X } from 'lucide-react';
import {
  buildExternalAiPromptTemplate,
  downloadRecipeJsonFile,
  exportRecipeToJsonString,
  parseImportedRecipeJson,
} from '../lib/recipeJson';
import { ClientProfile, DesignRecipe } from '../types/studio';

interface JsonTransferModalProps {
  open: boolean;
  recipe: DesignRecipe;
  client?: ClientProfile;
  designName: string;
  caption: string;
  hashtags: string[];
  uploadedPhotos: string[];
  onClose: () => void;
  onImport: (data: {
    recipe: DesignRecipe;
    name?: string;
    caption?: string;
    hashtags?: string[];
  }) => void;
}

export function JsonTransferModal({
  open,
  recipe,
  client,
  designName,
  caption,
  hashtags,
  uploadedPhotos,
  onClose,
  onImport,
}: JsonTransferModalProps) {
  const [tab, setTab] = useState<'import' | 'export' | 'prompt'>('import');
  const [importText, setImportText] = useState('');
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const exportString = open
    ? exportRecipeToJsonString(recipe, { name: designName, caption, hashtags })
    : '';
  const promptText = buildExternalAiPromptTemplate(client, recipe.platform);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleApplyImport = (raw: string) => {
    setError('');
    try {
      const parsed = parseImportedRecipeJson(raw, uploadedPhotos);
      onImport(parsed);
      setImportText('');
      onClose();
    } catch (err) {
      setError(
        `El JSON no tiene un formato válido: ${err instanceof Error ? err.message : String(err)}`
      );
    }
  };

  const handleFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result);
      setImportText(content);
      handleApplyImport(content);
    };
    reader.readAsText(file);
    e.target.value = '';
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
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-[28px] bg-[#FFFBF5] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8EEFF] text-[#2558FF]">
                  <Code2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-extrabold text-[#1F1A17]">
                    Estructura JSON
                  </h3>
                  <p className="text-xs text-[#6C6057]">
                    Importá un diseño hecho por otra IA, guardá el archivo o volvé a abrirlo cuando quieras.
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

            <div className="mt-5 grid grid-cols-3 gap-1.5 rounded-2xl bg-[#F7EFE3] p-1">
              {(
                [
                  ['import', 'Importar JSON'],
                  ['export', 'Exportar actual'],
                  ['prompt', 'Prompt para IA'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    tab === key ? 'bg-[#1F1A17] text-[#FFFBF5]' : 'text-[#5C5047]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-4">
              {tab === 'import' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#5C5047]">
                      Pegá el JSON o subí un archivo <code>.json</code> exportado previamente.
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#F7EFE3] px-3.5 py-1.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Cargar archivo</span>
                      <input type="file" accept="application/json,.json" onChange={handleFile} className="hidden" />
                    </label>
                  </div>
                  <textarea
                    rows={10}
                    value={importText}
                    onChange={(e) => setImportText(e.target.value)}
                    placeholder='{ "recipe": { "platform": "instagram_feed", "elements": [...] } }'
                    className="w-full rounded-2xl border border-[#1F1A17]/15 bg-[#FFFFFF] p-3 font-mono text-[11px] leading-relaxed outline-none focus:border-[#2558FF]"
                  />
                  {error && (
                    <div className="rounded-xl border border-[#FF5A36]/30 bg-[#FFEBE6] px-3 py-2 text-xs font-semibold text-[#B92E10]">
                      {error}
                    </div>
                  )}
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleApplyImport(importText)}
                      disabled={!importText.trim()}
                      className="rounded-full bg-[#2558FF] px-6 py-2.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#1b46d9] disabled:opacity-45"
                    >
                      Aplicar estructura al lienzo
                    </button>
                  </div>
                </div>
              )}

              {tab === 'export' && (
                <div className="space-y-3">
                  <textarea
                    rows={10}
                    readOnly
                    value={exportString}
                    className="w-full rounded-2xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-3 font-mono text-[11px] leading-relaxed text-[#3E352F] outline-none"
                  />
                  <div className="flex flex-wrap justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(exportString, 'json')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F7EFE3] px-5 py-2.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
                    >
                      {copiedKey === 'json' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === 'json' ? 'Copiado' : 'Copiar JSON'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadRecipeJsonFile(recipe, { name: designName, caption, hashtags })}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#14A86B] px-6 py-2.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#11915c]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Descargar .json</span>
                    </button>
                  </div>
                </div>
              )}

              {tab === 'prompt' && (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-[#5C5047]">
                    Copiá este texto, pegalo en ChatGPT, Claude o Gemini contando tu idea, y luego traé el JSON que te devuelva a la pestaña <strong>Importar JSON</strong>.
                  </p>
                  <textarea
                    rows={10}
                    readOnly
                    value={promptText}
                    className="w-full rounded-2xl border border-[#1F1A17]/12 bg-[#FFFFFF] p-3 font-mono text-[11px] leading-relaxed text-[#3E352F] outline-none"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleCopy(promptText, 'prompt')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5A36] px-6 py-2.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#e84b28]"
                    >
                      {copiedKey === 'prompt' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      <span>{copiedKey === 'prompt' ? 'Prompt copiado' : 'Copiar prompt'}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
