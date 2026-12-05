/**
 * Modal z instrukcją sterowania myszą, gestami dotykowymi i skrótami klawiszowymi
 */
import React from 'react';
import { X, MousePointer, Hand, Keyboard, Move3d, ZoomIn, Eye } from 'lucide-react';

interface ControlsHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ControlsHelpModal: React.FC<ControlsHelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-[#FF5E1E]">
              <Move3d className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                Sterowanie modelem 3D
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Wygodna nawigacja na komputerze i telefonie
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Zamknij instrukcję sterowania"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 space-y-4">
          {/* Myszka */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF5E1E]">
              <MousePointer className="w-4 h-4" />
              <span>Sterowanie myszą</span>
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Obrót kamery (Orbit)</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Lewy przycisk myszy</span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Przybliżanie / oddalanie</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Kółko myszy (Scroll)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Przesunięcie kadru (Pan)</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Prawy przycisk myszy / Shift + LPM</span>
              </div>
            </div>
          </div>

          {/* Dotyk / Mobile */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF5E1E]">
              <Hand className="w-4 h-4" />
              <span>Gesty dotykowe (Smartfon / Tablet)</span>
            </div>
            <div className="grid grid-cols-1 gap-2 text-xs text-zinc-600 dark:text-zinc-300">
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Obrót</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">1 palec (przeciągnięcie)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Zoom (zbliżenie)</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">Uszczypnięcie (2 palce)</span>
              </div>
              <div className="p-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 flex items-center justify-between">
                <span>Przesunięcie</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">2 palce (przesuwanie)</span>
              </div>
            </div>
          </div>

          {/* Skróty klawiszowe */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF5E1E]">
              <Keyboard className="w-4 h-4" />
              <span>Szybkie skróty klawiszowe</span>
            </div>
            <div className="flex flex-wrap gap-1.5 text-xs">
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">1</kbd> Przód
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">2</kbd> Góra
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">3</kbd> Bok
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">4</kbd> Izometria
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">R</kbd> Reset widoku
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">F</kbd> Pełny ekran
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">V</kbd> Obrót
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">C</kbd> Pinezka
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">P</kbd> Rysowanie
              </span>
              <span className="px-2 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                <kbd className="font-bold">E</kbd> Gumka
              </span>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 px-4 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Rozumiem, przejdź do modelu
          </button>
        </div>
      </div>
    </div>
  );
};
