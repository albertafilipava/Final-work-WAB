/**
 * Górny pasek nawigacji widoku 3D z menu eksportu modelu, zrzutu widoku i adnotacji
 */
import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Info,
  Share2,
  MessageSquare,
  FolderOpen,
  Download,
  ChevronDown,
  Box,
  FileCode,
  Camera,
  FileJson,
} from 'lucide-react';
import { Annota3DLogo } from './Annota3DLogo';
import type { ExportFormat } from '../utils/exportModel';

interface NavigationHeaderProps {
  onOpenLibrary: () => void;
  onExport: (format: ExportFormat) => void;
  canExportModel: boolean;
  isExporting?: boolean;
  onOpenHelp: () => void;
  onBackToLanding: () => void;
  onShareLink: () => void;
  commentsCount: number;
  onToggleMobileSidebar?: () => void;
  isMobileSidebarOpen?: boolean;
}

export const NavigationHeader: React.FC<NavigationHeaderProps> = ({
  onOpenLibrary,
  onExport,
  canExportModel,
  isExporting = false,
  onOpenHelp,
  onBackToLanding,
  onShareLink,
  commentsCount,
  onToggleMobileSidebar,
  isMobileSidebarOpen,
}) => {
  const [showTeamPopover, setShowTeamPopover] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  const teamRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (teamRef.current && !teamRef.current.contains(target)) {
        setShowTeamPopover(false);
      }
      if (exportRef.current && !exportRef.current.contains(target)) {
        setShowExportMenu(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowTeamPopover(false);
        setShowExportMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSelectExport = (format: ExportFormat) => {
    setShowExportMenu(false);
    onExport(format);
  };

  return (
    <header className="relative z-30 h-16 w-full px-4 md:px-6 bg-white dark:bg-zinc-900 border-b border-zinc-200/90 dark:border-zinc-800 flex items-center justify-between gap-3 shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.06)]">
      {/* Lewa strona: Logo Annota3D + dyskretny powrót */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onBackToLanding}
          className="p-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
          title="Wróć na stronę główną"
          aria-label="Wróć na stronę główną"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <Annota3DLogo onClick={onBackToLanding} adaptDark />
      </div>

      {/* Prawa strona: awatary AF DV +1, Eksport, info (i), Udostępnij */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Grupa awatarów (AF, DV, +1) */}
        <div ref={teamRef} className="relative hidden sm:flex items-center">
          <button
            type="button"
            onClick={() => setShowTeamPopover((prev) => !prev)}
            className="flex items-center -space-x-1.5 hover:opacity-90 transition-opacity cursor-pointer"
            title="Uczestnicy przeglądu"
          >
            <span className="w-8 h-8 rounded-full bg-[#F2845C] text-white text-xs font-semibold flex items-center justify-center ring-2 ring-white dark:ring-zinc-900">
              AF
            </span>
            <span className="w-8 h-8 rounded-full bg-[#4DA1FF] text-white text-xs font-semibold flex items-center justify-center ring-2 ring-white dark:ring-zinc-900">
              DV
            </span>
            <span className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center ring-2 ring-white dark:ring-zinc-900">
              +1
            </span>
          </button>

          {showTeamPopover && (
            <div className="absolute top-full right-0 mt-2 w-56 p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl z-50 text-xs">
              <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-2">
                Uczestnicy (3)
              </div>
              <div className="space-y-2 text-zinc-600 dark:text-zinc-300">
                <div className="flex items-center justify-between">
                  <span>Anna F.</span>
                  <span className="text-[10px] text-zinc-400">AF</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Dawid V.</span>
                  <span className="text-[10px] text-zinc-400">DV</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Zespół Studio</span>
                  <span className="text-[10px] text-zinc-400">ZS</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Przycisk Eksportu modelu i adnotacji (zamiast importu w trybie 3D) */}
        <div ref={exportRef} className="relative">
          <button
            type="button"
            disabled={isExporting}
            onClick={() => setShowExportMenu((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-sm font-medium flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-60 ${
              showExportMenu
                ? 'border-[#FF5E1E] bg-orange-50/70 dark:bg-orange-950/30 text-[#FF5E1E]'
                : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800/80 text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
            title="Eksportuj model 3D, widok lub adnotacje"
            aria-label="Eksportuj"
            aria-expanded={showExportMenu}
          >
            <Download className="w-4 h-4 stroke-[2]" />
            <span className="hidden sm:inline">Eksport</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                showExportMenu ? 'rotate-180 text-[#FF5E1E]' : ''
              }`}
            />
          </button>

          {showExportMenu && (
            <div className="absolute top-full right-0 mt-2 w-64 p-1.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Eksport modelu 3D
              </div>

              <button
                type="button"
                disabled={!canExportModel}
                onClick={() => handleSelectExport('glb')}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-950/40 text-[#FF5E1E] flex items-center justify-center shrink-0">
                  <Box className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Eksportuj jako GLB
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    Model 3D z materiałami
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={!canExportModel}
                onClick={() => handleSelectExport('stl')}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                  <FileCode className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Eksportuj jako STL
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    Format CAD i druk 3D
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={!canExportModel}
                onClick={() => handleSelectExport('obj')}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                  <FileCode className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Eksportuj jako OBJ
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    Uniwersalna siatka 3D
                  </div>
                </div>
              </button>

              <div className="my-1.5 h-px bg-zinc-100 dark:bg-zinc-800" />

              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                Widok i dokumentacja
              </div>

              <button
                type="button"
                onClick={() => handleSelectExport('png')}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Zrzut widoku 3D (.png)
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    Aktualny kadr ze sceny
                  </div>
                </div>
              </button>

              <button
                type="button"
                disabled={!canExportModel}
                onClick={() => handleSelectExport('json')}
                className="w-full px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
              >
                <div className="w-8 h-8 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center shrink-0">
                  <FileJson className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Adnotacje i uwagi (.json)
                  </div>
                  <div className="text-[11px] text-zinc-400 truncate">
                    Komentarze, pinezki i szkice 3D
                  </div>
                </div>
              </button>
            </div>
          )}
        </div>

        {/* Ikona biblioteki modeli na bardzo małych ekranach */}
        <button
          type="button"
          onClick={onOpenLibrary}
          className="p-1.5 rounded-lg text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer sm:hidden"
          title="Biblioteka modeli"
          aria-label="Biblioteka modeli"
        >
          <FolderOpen className="w-5 h-5 stroke-[1.8]" />
        </button>

        {/* Ikona informacji / sterowania (i) */}
        <button
          type="button"
          onClick={onOpenHelp}
          className="p-1.5 rounded-lg text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Instrukcja sterowania i skróty"
          aria-label="Pomoc sterowania"
        >
          <Info className="w-5 h-5 stroke-[1.8]" />
        </button>

        {/* Przycisk otwierania panelu komentarzy na mobile */}
        {onToggleMobileSidebar && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className={`md:hidden relative p-1.5 rounded-lg transition-colors cursor-pointer ${
              isMobileSidebarOpen
                ? 'bg-orange-100 text-[#FF5E1E]'
                : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
            title="Pokaż komentarze"
            aria-label="Komentarze"
          >
            <MessageSquare className="w-5 h-5 stroke-[1.8]" />
            {commentsCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5E1E] text-white text-[10px] font-bold flex items-center justify-center">
                {commentsCount}
              </span>
            )}
          </button>
        )}

        {/* Pomarańczowy przycisk Udostępnij */}
        <button
          type="button"
          onClick={onShareLink}
          className="px-4 py-2 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 active:scale-[0.98] text-white text-sm font-medium flex items-center gap-2 transition-all cursor-pointer"
        >
          <Share2 className="w-4 h-4 stroke-[2]" />
          <span className="hidden sm:inline">Udostępnij</span>
        </button>
      </div>
    </header>
  );
};
