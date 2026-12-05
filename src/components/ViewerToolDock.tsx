/**
 * Pływający pionowy pasek narzędzi adnotacji i rysowania po lewej stronie widoku 3D
 */
import React from 'react';
import {
  MousePointer2,
  MessageSquarePlus,
  Layers,
  Pencil,
  Eraser,
  Undo2,
  Redo2,
  Trash2,
  MapPin,
  MapPinOff,
} from 'lucide-react';
import { ViewerTool } from '../types';

interface ViewerToolDockProps {
  activeTool: ViewerTool;
  onSelectTool: (tool: ViewerTool) => void;
  showAnnotations: boolean;
  onToggleAnnotations: () => void;
  showPins: boolean;
  onTogglePins: () => void;
  drawColor: string;
  onChangeDrawColor: (color: string) => void;
  drawWidth: number;
  onChangeDrawWidth: (width: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  hasStrokes: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClearStrokes: () => void;
}

const DRAW_COLORS = [
  { id: 'red', value: '#EF4444', label: 'Czerwony' },
  { id: 'cyan', value: '#06B6D4', label: 'Błękitny' },
  { id: 'amber', value: '#F59E0B', label: 'Pomarańczowy' },
  { id: 'dark', value: '#18181B', label: 'Grafitowy' },
];

const STROKE_WIDTHS = [
  { value: 2.5, label: 'Cienka', barClass: 'h-[2px]' },
  { value: 5, label: 'Średnia', barClass: 'h-[3.5px]' },
  { value: 8.5, label: 'Gruba', barClass: 'h-[5.5px]' },
];

export const ViewerToolDock: React.FC<ViewerToolDockProps> = ({
  activeTool,
  onSelectTool,
  showAnnotations,
  onToggleAnnotations,
  showPins,
  onTogglePins,
  drawColor,
  onChangeDrawColor,
  drawWidth,
  onChangeDrawWidth,
  canUndo,
  canRedo,
  hasStrokes,
  onUndo,
  onRedo,
  onClearStrokes,
}) => {
  const toolButtonClass = (isActive: boolean) =>
    `w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
      isActive
        ? 'bg-[#FF5E1E] text-white shadow-md shadow-orange-500/25'
        : 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-white'
    }`;

  return (
    <div className="relative flex items-center gap-3 pointer-events-auto">
      {/* Pionowy pasek narzędzi */}
      <div className="flex flex-col items-center gap-1 p-1.5 rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-[0_4px_16px_rgba(0,0,0,0.05)]">
        {/* 1. Obrót / Zaznaczanie */}
        <button
          type="button"
          onClick={() => onSelectTool('orbit')}
          className={toolButtonClass(activeTool === 'orbit')}
          title="Obrót i wybór pinezek (V)"
          aria-label="Obrót i wybór"
        >
          <MousePointer2 className="w-4 h-4" />
        </button>

        {/* 2. Przypnij komentarz na modelu */}
        <button
          type="button"
          onClick={() => onSelectTool('pin')}
          className={toolButtonClass(activeTool === 'pin')}
          title="Dodaj pinezkę komentarza na modelu (C)"
          aria-label="Dodaj pinezkę komentarza"
        >
          <MessageSquarePlus className="w-4 h-4" />
        </button>

        {/* 3. Pokaż / Ukryj warstwy adnotacji */}
        <button
          type="button"
          onClick={onToggleAnnotations}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            showAnnotations
              ? 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500'
          }`}
          title={showAnnotations ? 'Ukryj adnotacje na modelu' : 'Pokaż adnotacje na modelu'}
          aria-label="Widoczność adnotacji"
        >
          <Layers className="w-4 h-4" />
        </button>

        {/* 3b. Pokaż / Ukryj same pinezki 3D */}
        <button
          type="button"
          onClick={onTogglePins}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
            showPins && showAnnotations
              ? 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
              : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500'
          }`}
          title={showPins ? 'Ukryj pinezki na modelu' : 'Pokaż pinezki na modelu'}
          aria-label="Widoczność pinezek"
        >
          {showPins && showAnnotations ? (
            <MapPin className="w-4 h-4" />
          ) : (
            <MapPinOff className="w-4 h-4" />
          )}
        </button>

        <div className="w-5 h-px bg-zinc-200 dark:bg-zinc-800 my-0.5" />

        {/* 4. Rysowanie odręczne (Pióro) */}
        <button
          type="button"
          onClick={() => onSelectTool(activeTool === 'draw' ? 'orbit' : 'draw')}
          className={toolButtonClass(activeTool === 'draw')}
          title="Rysuj 3D bezpośrednio na modelu (P)"
          aria-label="Rysowanie odręczne"
        >
          <Pencil className="w-4 h-4" />
        </button>

        {/* 5. Gumka */}
        <button
          type="button"
          onClick={() => onSelectTool(activeTool === 'erase' ? 'orbit' : 'erase')}
          className={toolButtonClass(activeTool === 'erase')}
          title="Gumka do szkiców (E)"
          aria-label="Gumka"
        >
          <Eraser className="w-4 h-4" />
        </button>

        <div className="w-5 h-px bg-zinc-200 dark:bg-zinc-800 my-0.5" />

        {/* 6. Cofnij */}
        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            canUndo
              ? 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer'
              : 'text-zinc-300 dark:text-zinc-700 cursor-not-allowed'
          }`}
          title="Cofnij szkic"
          aria-label="Cofnij"
        >
          <Undo2 className="w-4 h-4" />
        </button>

        {/* 7. Ponów */}
        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
            canRedo
              ? 'text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer'
              : 'text-zinc-300 dark:text-zinc-700 cursor-not-allowed'
          }`}
          title="Ponów szkic"
          aria-label="Ponów"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      {/* Pływający panel ustawień pióra (Kolor i Grubość), gdy wybrane narzędzie rysowania */}
      {activeTool === 'draw' && (
        <div className="p-3.5 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800/80 shadow-xl shadow-zinc-950/10 dark:shadow-black/40 w-44 animate-in fade-in slide-in-from-left-2 duration-150">
          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">
            Kolor
          </div>
          <div className="flex items-center justify-between gap-2 mb-3.5">
            {DRAW_COLORS.map((c) => {
              const selected = drawColor === c.value;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onChangeDrawColor(c.value)}
                  className={`w-7 h-7 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                    selected ? 'ring-2 ring-offset-2 ring-[#FF5E1E] dark:ring-offset-zinc-900 scale-110' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                  aria-label={c.label}
                />
              );
            })}
          </div>

          <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 mb-2">
            Grubość
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {STROKE_WIDTHS.map((sw) => {
              const selected = drawWidth === sw.value;
              return (
                <button
                  key={sw.value}
                  type="button"
                  onClick={() => onChangeDrawWidth(sw.value)}
                  className={`h-8 rounded-lg flex items-center justify-center px-2 transition-all cursor-pointer ${
                    selected
                      ? 'bg-orange-50 dark:bg-orange-950/50 border border-[#FF5E1E] text-[#FF5E1E]'
                      : 'bg-zinc-50 dark:bg-zinc-800 border border-transparent text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-700'
                  }`}
                  title={sw.label}
                  aria-label={sw.label}
                >
                  <span
                    className={`w-full rounded-full ${sw.barClass}`}
                    style={{ backgroundColor: selected ? '#FF5E1E' : 'currentColor' }}
                  />
                </button>
              );
            })}
          </div>

          {hasStrokes && (
            <button
              type="button"
              onClick={onClearStrokes}
              className="mt-3 w-full py-1.5 rounded-lg text-[11px] font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Wyczyść szkice</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};
