/**
 * Ekran ładowania z paskiem postępu i informacjami
 */
import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingScreenProps {
  progress: number;
  modelName?: string;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress, modelName }) => {
  return (
    <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center bg-black/20 backdrop-blur-xs">
      <div className="p-6 rounded-2xl bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border border-zinc-200 dark:border-zinc-800 shadow-2xl flex flex-col items-center max-w-xs w-full text-center">
        <div className="p-3 rounded-full bg-orange-50 dark:bg-orange-950/60 text-[#FF5E1E] mb-3 animate-spin">
          <Loader2 className="w-6 h-6" />
        </div>

        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
          Wczytywanie modelu 3D
        </h4>
        {modelName && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-3 truncate max-w-[200px]">
            {modelName}
          </p>
        )}

        {/* Pasek postępu */}
        <div className="w-full bg-zinc-200 dark:bg-zinc-800 h-2 rounded-full overflow-hidden mb-2">
          <div
            className="bg-[#FF5E1E] h-full rounded-full transition-all duration-200 ease-out"
            style={{ width: `${Math.max(5, Math.min(100, progress))}%` }}
          />
        </div>

        <div className="flex justify-between w-full text-[11px] text-zinc-400">
          <span>Przygotowywanie sceny...</span>
          <span className="font-semibold text-zinc-600 dark:text-zinc-300">{Math.round(progress)}%</span>
        </div>
      </div>
    </div>
  );
};
