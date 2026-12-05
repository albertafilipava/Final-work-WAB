/**
 * Pasek narzędziowy z przyciskami rzutów kamery, resetem widoku, pełnym ekranem i motywem
 */
import React, { useState } from 'react';
import {
  RotateCcw,
  Maximize,
  Minimize,
  Sun,
  Moon,
  Box,
  Eye,
  ArrowUp,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import { ViewPreset, ThemeMode } from '../types';

interface ToolbarProps {
  onSelectPreset: (preset: ViewPreset) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onToggleLibrary: () => void;
  isLibraryOpen: boolean;
}

interface TooltipButtonProps {
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  onClick: () => void;
  active?: boolean;
}

function TooltipButton({ icon, label, shortcut, onClick, active }: TooltipButtonProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="relative flex items-center justify-center">
      <button
        type="button"
        onClick={onClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        className={`p-2.5 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center ${
          active
            ? 'bg-[#FF5E1E] text-white shadow-md shadow-orange-500/25'
            : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-[#FF5E1E] dark:hover:text-orange-400'
        }`}
        aria-label={label}
      >
        {icon}
      </button>

      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 px-2.5 py-1 bg-zinc-900 dark:bg-zinc-800 text-white text-xs font-medium rounded-lg shadow-xl whitespace-nowrap pointer-events-none z-50 flex items-center gap-1.5 border border-zinc-700/50 animate-in fade-in zoom-in-95 duration-150">
          <span>{label}</span>
          {shortcut && (
            <kbd className="px-1.5 py-0.5 text-[10px] font-semibold bg-zinc-800 dark:bg-zinc-700 rounded border border-zinc-600">
              {shortcut}
            </kbd>
          )}
        </div>
      )}
    </div>
  );
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onSelectPreset,
  theme,
  onToggleTheme,
  onToggleLibrary,
  isLibraryOpen,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => {
        console.warn('Błąd włączania pełnego ekranu:', err);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => {
          setIsFullscreen(false);
        }).catch((err) => {
          console.warn('Błąd wyłączania pełnego ekranu:', err);
        });
      }
    }
  };

  return (
    <aside
      aria-label="Pasek narzędzi widoku"
      className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 max-w-[95vw]"
    >
      <div className="flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-[0_4px_16px_rgba(0,0,0,0.06)]">
        {/* Przycisk biblioteki modeli */}
        <TooltipButton
          icon={<FolderOpen className="w-5 h-5" />}
          label="Biblioteka modeli"
          onClick={onToggleLibrary}
          active={isLibraryOpen}
        />

        <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

        {/* Rzuty kamery */}
        <TooltipButton
          icon={<Eye className="w-5 h-5" />}
          label="Widok z przodu"
          shortcut="1"
          onClick={() => onSelectPreset('front')}
        />

        <TooltipButton
          icon={<ArrowUp className="w-5 h-5" />}
          label="Widok z góry"
          shortcut="2"
          onClick={() => onSelectPreset('top')}
        />

        <TooltipButton
          icon={<ArrowRight className="w-5 h-5" />}
          label="Widok z boku"
          shortcut="3"
          onClick={() => onSelectPreset('side')}
        />

        <TooltipButton
          icon={<Box className="w-5 h-5" />}
          label="Widok izometryczny"
          shortcut="4"
          onClick={() => onSelectPreset('isometric')}
        />

        <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

        {/* Reset widoku */}
        <TooltipButton
          icon={<RotateCcw className="w-5 h-5" />}
          label="Zresetuj widok"
          shortcut="R"
          onClick={() => onSelectPreset('reset')}
        />

        {/* Pełny ekran */}
        <TooltipButton
          icon={
            isFullscreen ? (
              <Minimize className="w-5 h-5" />
            ) : (
              <Maximize className="w-5 h-5" />
            )
          }
          label={isFullscreen ? 'Opuść pełny ekran' : 'Pełny ekran'}
          shortcut="F"
          onClick={toggleFullscreen}
        />

        <div className="w-px h-6 bg-zinc-200 dark:bg-zinc-800 mx-1" />

        {/* Przełącznik motywu */}
        <TooltipButton
          icon={
            theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-zinc-700" />
            )
          }
          label={theme === 'dark' ? 'Jasny motyw' : 'Ciemny motyw'}
          onClick={onToggleTheme}
        />
      </div>
    </aside>
  );
};
