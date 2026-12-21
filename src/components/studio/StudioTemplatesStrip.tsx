import { FolderArchive } from 'lucide-react';
import { CanvasPreview } from '../CanvasPreview';
import { ClientProfile, TemplateVariant } from '../../types/studio';

export type TemplateFilter =
  | 'Todas'
  | 'Propias'
  | 'Exótica'
  | 'Atmósfera'
  | 'Multi-foto'
  | 'Libre';

const FILTER_OPTIONS: TemplateFilter[] = [
  'Todas',
  'Propias',
  'Exótica',
  'Atmósfera',
  'Multi-foto',
  'Libre',
];

interface StudioTemplatesStripProps {
  visibleTemplates: TemplateVariant[];
  customCount: number;
  templateFilter: TemplateFilter;
  activeTemplateId: string;
  selectedZipCount: number;
  busyExport: boolean;
  activeClient?: ClientProfile;
  logoImage: HTMLImageElement | null;
  onChangeFilter: (filter: TemplateFilter) => void;
  onSelectTemplate: (tpl: TemplateVariant) => void;
  onToggleZipTemplate: (id: string) => void;
  onDownloadZip: () => void;
}

export function StudioTemplatesStrip({
  visibleTemplates,
  customCount,
  templateFilter,
  activeTemplateId,
  selectedZipCount,
  busyExport,
  activeClient,
  logoImage,
  onChangeFilter,
  onSelectTemplate,
  onToggleZipTemplate,
  onDownloadZip,
}: StudioTemplatesStripProps) {
  return (
    <div className="shrink-0 border-t border-[#1F1A17]/10 bg-[#FFFBF5] px-4 py-2.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-display text-xs font-bold text-[#1F1A17]">
            Estructuras ({visibleTemplates.length})
          </span>
          {FILTER_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChangeFilter(cat)}
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                templateFilter === cat
                  ? 'bg-[#1F1A17] text-[#FFFBF5]'
                  : 'bg-[#F7EFE3] text-[#5C5047] hover:text-[#1F1A17]'
              }`}
            >
              {cat}
              {cat === 'Propias' && customCount > 0 ? ` (${customCount})` : ''}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onDownloadZip}
          disabled={busyExport || selectedZipCount === 0}
          className="inline-flex items-center gap-1 rounded-full bg-[#2558FF] px-3 py-1 text-[11px] font-bold text-[#FFFBF5] hover:bg-[#1b46d9] disabled:opacity-45"
        >
          <FolderArchive className="h-3 w-3" />
          <span>ZIP ({selectedZipCount})</span>
        </button>
      </div>
      <div className="flex gap-2.5 overflow-x-auto pb-1 studio-scroll">
        {visibleTemplates.map((tpl) => {
          const isCurrent = activeTemplateId === tpl.id;
          return (
            <div
              key={tpl.id}
              className={`relative w-[96px] shrink-0 overflow-hidden rounded-xl border-2 bg-[#F7EFE3] transition ${
                isCurrent
                  ? 'border-[#FF5A36] shadow-md'
                  : 'border-transparent hover:border-[#1F1A17]/25'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectTemplate(tpl)}
                className="block w-full text-left"
              >
                <div className="flex h-[94px] items-center justify-center p-1">
                  <CanvasPreview
                    recipe={tpl.recipe}
                    client={activeClient}
                    logoImage={logoImage}
                    scale={0.14}
                  />
                </div>
                <div className="truncate bg-[#FFFBF5] px-1.5 py-1 text-[10px] font-bold text-[#1F1A17]">
                  {tpl.name}
                </div>
              </button>
              {tpl.tag !== 'Propias' && (
                <input
                  type="checkbox"
                  checked={tpl.selectedForExport}
                  onChange={() => onToggleZipTemplate(tpl.id)}
                  title="Incluir en ZIP"
                  className="absolute right-1 top-1 h-3.5 w-3.5 accent-[#2558FF]"
                />
              )}
              {tpl.tag === 'Propias' && (
                <span className="pointer-events-none absolute left-1 top-1 rounded-full bg-[#14A86B] px-1.5 py-0.5 text-[8px] font-bold text-[#FFFBF5]">
                  Tuya
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
