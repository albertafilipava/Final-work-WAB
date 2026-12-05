/**
 * Karta informacyjna o aktualnie wybranym modelu 3D w lewym górnym rogu obszaru roboczego
 */
import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp, Layers, Cpu, Maximize2 } from 'lucide-react';
import { ModelItem, ModelStats } from '../types';

interface ModelInfoCardProps {
  model: ModelItem | null;
  stats: ModelStats | null;
}

export const ModelInfoCard: React.FC<ModelInfoCardProps> = ({ model, stats }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (!model) return null;

  return (
    <div className="w-72 sm:w-80 max-w-[calc(100vw-2rem)] pointer-events-auto">
      <div className="rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 shadow-[0_4px_16px_rgba(0,0,0,0.05)] overflow-hidden transition-all duration-200">
        {/* Nagłówek karty z możliwością zwijania */}
        <div className="px-4 py-3 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/60">
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-[#FF5E1E] shrink-0">
              <Info className="w-4 h-4" />
            </span>
            <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
              {model.name}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-orange-50 dark:bg-orange-950/60 text-[#FF5E1E] border border-orange-200/60 dark:border-orange-800/50">
              {model.format}
            </span>
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              aria-label={isCollapsed ? 'Rozwiń informacje o modelu' : 'Zwiń informacje o modelu'}
            >
              {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Zawartość opisu i statystyk */}
        {!isCollapsed && (
          <div className="p-4 space-y-2.5 animate-in fade-in duration-150">
            {model.category && (
              <div className="text-xs font-medium text-[#FF5E1E]">
                {model.category} {model.isCustom && '• Model użytkownika'}
              </div>
            )}

            <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {model.description || 'Brak opisu dla tego modelu.'}
            </p>

            {/* Statystyki siatki 3D */}
            {stats && (
              <div className="pt-2.5 border-t border-zinc-100 dark:border-zinc-800/60 grid grid-cols-2 gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>
                    Trójkąty:{' '}
                    <strong className="text-zinc-800 dark:text-zinc-200">
                      {stats.triangles.toLocaleString('pl-PL')}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>
                    Wierzchołki:{' '}
                    <strong className="text-zinc-800 dark:text-zinc-200">
                      {stats.vertices.toLocaleString('pl-PL')}
                    </strong>
                  </span>
                </div>
                {stats.dimensions && (
                  <div className="col-span-2 flex items-center gap-1.5 pt-0.5">
                    <Maximize2 className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                    <span>
                      Wymiary:{' '}
                      <strong className="text-zinc-800 dark:text-zinc-200">
                        {stats.dimensions.x} × {stats.dimensions.y} × {stats.dimensions.z} m
                      </strong>
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
