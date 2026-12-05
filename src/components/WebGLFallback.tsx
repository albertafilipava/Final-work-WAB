/**
 * Komponent wyświetlany w przypadku braku obsługi WebGL w przeglądarce klienta
 */
import React from 'react';
import { AlertOctagon, HelpCircle } from 'lucide-react';

export const WebGLFallback: React.FC = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-zinc-950 text-white">
      <div className="max-w-lg w-full p-8 rounded-3xl bg-zinc-900 border border-zinc-800 shadow-2xl text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center mb-5">
          <AlertOctagon className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-bold mb-3 tracking-tight">
          Akceleracja 3D (WebGL) jest niedostępna
        </h2>

        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          ShowModel wymaga akceleracji WebGL do wyświetlania modeli 3D w czasie rzeczywistym.
          W Twojej przeglądarce funkcja ta jest obecnie wyłączona lub nieobsługiwana przez kartę graficzną.
        </p>

        <div className="p-4 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 text-left text-xs text-zinc-300 space-y-2 mb-6">
          <div className="font-semibold text-white flex items-center gap-1.5">
            <HelpCircle className="w-4 h-4 text-indigo-400" />
            Jak włączyć WebGL?
          </div>
          <p>
            1. W ustawieniach przeglądarki wyszukaj <em>&bdquo;Używaj akceleracji sprzętowej, gdy jest dostępna&rdquo;</em> i upewnij się, że jest włączona.
          </p>
          <p>
            2. Zaktualizuj sterowniki karty graficznej lub spróbuj otworzyć stronę w nowoczesnej przeglądarce (Chrome, Firefox, Safari, Edge).
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          Odśwież stronę
        </button>
      </div>
    </div>
  );
};
