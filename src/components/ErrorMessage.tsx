/**
 * Komunikat o błędzie z opcjami naprawy dla użytkownika
 */
import React from 'react';
import { AlertTriangle, RefreshCw, FolderOpen, ArrowRight } from 'lucide-react';

interface ErrorMessageProps {
  error: string;
  onRetry: () => void;
  onOpenLibrary: () => void;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ error, onRetry, onOpenLibrary }) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm animate-in fade-in">
      <div className="max-w-md w-full p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-red-200 dark:border-red-900/50 shadow-2xl text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <AlertTriangle className="w-7 h-7" />
        </div>

        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 mb-2">
          Nie udało się załadować modelu
        </h3>

        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
          {error}
        </p>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={onRetry}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 text-sm font-medium transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Spróbuj ponownie</span>
          </button>

          <button
            type="button"
            onClick={onOpenLibrary}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 text-white text-sm font-medium transition-colors shadow-md shadow-orange-600/25 cursor-pointer"
          >
            <FolderOpen className="w-4 h-4" />
            <span>Wybierz inny model</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
