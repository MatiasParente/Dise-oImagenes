import {
  CalendarDays,
  Code2,
  Download,
  Film,
  LogOut,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Play,
  Redo2,
  Save,
  Send,
  Settings2,
  Square,
  Undo2,
  UserPlus,
  Video,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { BrandMark } from '../BrandMark';
import { PLATFORM_LIST } from '../../lib/defaults';
import { AuthSession, ClientProfile, PlatformKey } from '../../types/studio';

interface StudioTopBarProps {
  session: AuthSession;
  clients: ClientProfile[];
  activeClientId: string;
  platform: PlatformKey;
  canUndo: boolean;
  canRedo: boolean;
  showLeftPanel: boolean;
  showBottomStrip: boolean;
  showRightPanel: boolean;
  isPlayingAnim: boolean;
  exportingGif: boolean;
  recordingVideo: boolean;
  busyExport: boolean;
  exportFormat: 'png' | 'jpg' | 'webp';
  onSelectClient: (clientId: string) => void;
  onEditClient: () => void;
  onNewClient: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleLeftPanel: () => void;
  onToggleBottomStrip: () => void;
  onToggleRightPanel: () => void;
  onSelectPlatform: (platform: PlatformKey) => void;
  onTogglePlayAnim: () => void;
  onOpenJson: () => void;
  onOpenCalendar: () => void;
  onOpenTelegram: () => void;
  onExportGif: () => void;
  onExportVideo: () => void;
  onChangeExportFormat: (fmt: 'png' | 'jpg' | 'webp') => void;
  onOpenSave: () => void;
  onDownloadCurrent: () => void;
  onLogout: () => void;
}

export function StudioTopBar({
  session,
  clients,
  activeClientId,
  platform,
  canUndo,
  canRedo,
  showLeftPanel,
  showBottomStrip,
  showRightPanel,
  isPlayingAnim,
  exportingGif,
  recordingVideo,
  busyExport,
  exportFormat,
  onSelectClient,
  onEditClient,
  onNewClient,
  onUndo,
  onRedo,
  onToggleLeftPanel,
  onToggleBottomStrip,
  onToggleRightPanel,
  onSelectPlatform,
  onTogglePlayAnim,
  onOpenJson,
  onOpenCalendar,
  onOpenTelegram,
  onExportGif,
  onExportVideo,
  onChangeExportFormat,
  onOpenSave,
  onDownloadCurrent,
  onLogout,
}: StudioTopBarProps) {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-b border-[#1F1A17]/10 bg-[#FFFBF5] px-4 py-2.5">
      <div className="flex items-center gap-3">
        <Link to="/" title="Ir a portada">
          <BrandMark compact />
        </Link>

        <select
          value={activeClientId}
          onChange={(e) => onSelectClient(e.target.value)}
          className="rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-bold outline-none focus:border-[#2558FF]"
        >
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onEditClient}
          title="Editar cliente"
          className="rounded-xl border border-[#1F1A17]/12 p-1.5 text-[#5C5047] hover:bg-[#F7EFE3]"
        >
          <Settings2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onNewClient}
          className="inline-flex items-center gap-1 rounded-xl bg-[#F7EFE3] px-2.5 py-1.5 text-[11px] font-bold hover:bg-[#FFB800]"
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Nuevo</span>
        </button>

        <div className="mx-1 hidden h-5 w-px bg-[#1F1A17]/12 sm:block" />
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          title="Deshacer (Ctrl+Z)"
          className="rounded-lg p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3] disabled:opacity-30"
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          title="Rehacer (Ctrl+Shift+Z)"
          className="rounded-lg p-1.5 text-[#1F1A17] hover:bg-[#F7EFE3] disabled:opacity-30"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <div className="mx-1 hidden h-5 w-px bg-[#1F1A17]/12 md:block" />
        <div className="hidden items-center gap-1 md:flex">
          <button
            type="button"
            onClick={onToggleLeftPanel}
            title="Mostrar / ocultar panel izquierdo"
            className={`rounded-lg p-1.5 transition ${
              showLeftPanel ? 'bg-[#F7EFE3] text-[#1F1A17]' : 'text-[#6C6057] hover:bg-[#F7EFE3]'
            }`}
          >
            <PanelLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleBottomStrip}
            title="Mostrar / ocultar tira de estructuras"
            className={`rounded-lg p-1.5 transition ${
              showBottomStrip ? 'bg-[#F7EFE3] text-[#1F1A17]' : 'text-[#6C6057] hover:bg-[#F7EFE3]'
            }`}
          >
            <PanelBottom className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onToggleRightPanel}
            title="Mostrar / ocultar panel derecho"
            className={`rounded-lg p-1.5 transition ${
              showRightPanel ? 'bg-[#F7EFE3] text-[#1F1A17]' : 'text-[#6C6057] hover:bg-[#F7EFE3]'
            }`}
          >
            <PanelRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="hidden items-center gap-1 rounded-full bg-[#F7EFE3] p-1 xl:flex">
        {PLATFORM_LIST.map((p) => {
          const active = platform === p.key;
          return (
            <button
              key={p.key}
              type="button"
              onClick={() => onSelectPlatform(p.key)}
              className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                active ? 'text-[#FFFBF5]' : 'text-[#5C5047] hover:text-[#1F1A17]'
              }`}
              style={active ? { backgroundColor: p.accent } : undefined}
            >
              {p.shortLabel} <span className="font-mono opacity-80">{p.ratioLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlayAnim}
          title={isPlayingAnim ? 'Detener vista previa' : 'Reproducir animaciones'}
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
            isPlayingAnim
              ? 'bg-[#FF5A36] text-[#FFFBF5]'
              : 'bg-[#F7EFE3] text-[#1F1A17] hover:bg-[#FFB800]'
          }`}
        >
          {isPlayingAnim ? (
            <Square className="h-3 w-3 fill-current" />
          ) : (
            <Play className="h-3 w-3 fill-current" />
          )}
          <span className="hidden lg:inline">{isPlayingAnim ? 'Parar' : 'Animar'}</span>
        </button>
        <button
          type="button"
          onClick={onOpenJson}
          title="Importar / Exportar JSON"
          className="inline-flex items-center gap-1 rounded-xl bg-[#F7EFE3] px-2.5 py-1.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
        >
          <Code2 className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">JSON</span>
        </button>
        <button
          type="button"
          onClick={onOpenCalendar}
          title="Calendario editorial"
          className="inline-flex items-center gap-1 rounded-xl bg-[#F7EFE3] px-2.5 py-1.5 text-xs font-bold text-[#1F1A17] hover:bg-[#FFB800]"
        >
          <CalendarDays className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Calendario</span>
        </button>
        <button
          type="button"
          onClick={onOpenTelegram}
          title="Configurar envío a Telegram"
          className="inline-flex items-center gap-1 rounded-xl bg-[#E8F4FF] px-2.5 py-1.5 text-xs font-bold text-[#1D8CF8] hover:bg-[#1D8CF8] hover:text-[#FFFBF5]"
        >
          <Send className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Telegram</span>
        </button>
        <button
          type="button"
          onClick={onExportGif}
          disabled={exportingGif}
          title="Descargar GIF animado"
          className="inline-flex items-center gap-1 rounded-xl bg-[#E84D8A] px-2.5 py-1.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#d13c78] disabled:opacity-50"
        >
          <Film className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">{exportingGif ? 'GIF...' : 'GIF'}</span>
        </button>
        <button
          type="button"
          onClick={onExportVideo}
          disabled={recordingVideo}
          title="Descargar video animado (.webm)"
          className="inline-flex items-center gap-1 rounded-xl bg-[#2558FF] px-2.5 py-1.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#1b46d9] disabled:opacity-50"
        >
          <Video className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">{recordingVideo ? 'Grabando...' : 'Video'}</span>
        </button>
        <select
          value={exportFormat}
          onChange={(e) => onChangeExportFormat(e.target.value as 'png' | 'jpg' | 'webp')}
          className="rounded-xl border border-[#1F1A17]/15 bg-[#FFFBF5] px-2 py-1.5 font-mono text-[11px] font-semibold uppercase outline-none"
        >
          <option value="png">PNG</option>
          <option value="jpg">JPG</option>
          <option value="webp">WEBP</option>
        </select>
        <button
          type="button"
          onClick={onOpenSave}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14A86B] px-3 py-1.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#11915c]"
        >
          <Save className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Guardar</span>
        </button>
        <button
          type="button"
          onClick={onDownloadCurrent}
          disabled={busyExport}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F1A17] px-3 py-1.5 text-xs font-bold text-[#FFFBF5] hover:bg-[#FF5A36] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Bajar</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          title={`Salir (${session.email})`}
          className="rounded-xl border border-[#1F1A17]/12 p-1.5 text-[#6C6057] hover:bg-[#FFEBE6] hover:text-[#B92E10]"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
