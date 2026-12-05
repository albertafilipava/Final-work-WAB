/**
 * Komponent biblioteki modeli: boczny panel na desktopie i wysuwany bottom-sheet na urządzeniach mobilnych
 */
import React, { useRef } from 'react';
import { X, Upload, Check, Box, FileCode } from 'lucide-react';
import { ModelItem } from '../types';

interface ModelLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  models: ModelItem[];
  selectedModel: ModelItem | null;
  onSelectModel: (model: ModelItem) => void;
  onFileUpload: (file: File) => void;
}

export const ModelLibrary: React.FC<ModelLibraryProps> = ({
  isOpen,
  onClose,
  models,
  selectedModel,
  onSelectModel,
  onFileUpload,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      // Reset inputu aby ponowny wybór tego samego pliku też wywołał zdarzenie
      e.target.value = '';
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Tło przyciemniające dla urządzeń mobilnych oraz kliknięcia poza panelem */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-xs md:bg-transparent md:pointer-events-none transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Kontener panelu: Boczny panel na desktopie (md:), Bottom Sheet na mobile */}
      <section
        aria-label="Biblioteka modeli 3D"
        className={`fixed z-50 transition-all duration-300 ease-out 
          /* Mobile: Bottom Sheet */
          inset-x-0 bottom-0 max-h-[85vh] rounded-t-3xl md:rounded-3xl
          /* Desktop: Boczny panel */
          md:inset-y-6 md:left-6 md:right-auto md:w-96 md:max-h-[calc(100vh-3rem)]
          bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md 
          border border-zinc-200/90 dark:border-zinc-800/90
          shadow-2xl shadow-zinc-950/20 flex flex-col overflow-hidden`}
      >
        {/* Uchwyt do przeciągania na mobile */}
        <div className="md:hidden flex justify-center pt-3 pb-1" onClick={onClose}>
          <div className="w-12 h-1.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        </div>

        {/* Nagłówek panelu */}
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Biblioteka modeli
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Wybierz model demonstracyjny lub dodaj własny
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Zamknij panel biblioteki"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sekcja wgrywania własnego pliku */}
        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-800/30">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileInputChange}
            accept=".stl,.3mf,.obj,.glb,.gltf"
            className="hidden"
            id="library-model-upload"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full flex items-center justify-center gap-2.5 px-4 py-3 bg-[#FF5E1E] hover:bg-orange-600 active:scale-[0.99] text-white text-sm font-medium rounded-xl shadow-md shadow-orange-600/25 transition-all cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            <span>Wgraj własny model 3D</span>
          </button>
          <div className="mt-2 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
            Obsługiwane formaty: .stl, .3mf, .obj, .glb
          </div>
        </div>

        {/* Lista modeli */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 divide-y divide-transparent">
          <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 px-1 mb-1">
            Przykładowe modele ({models.length})
          </div>

          {models.map((item) => {
            const isSelected = selectedModel?.id === item.id;

            return (
              <div
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  onSelectModel(item);
                  // Na telefonach zamknij po wyborze dla wygody
                  if (window.innerWidth < 768) {
                    onClose();
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    onSelectModel(item);
                    if (window.innerWidth < 768) onClose();
                  }
                }}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative ${
                  isSelected
                    ? 'bg-orange-50/80 dark:bg-orange-950/30 border-[#FF5E1E] shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-800/40 border-zinc-200/60 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 hover:bg-zinc-100/70 dark:hover:bg-zinc-800/70'
                }`}
              >
                <div
                  className={`mt-0.5 p-2 rounded-xl flex items-center justify-center shrink-0 ${
                    isSelected
                      ? 'bg-[#FF5E1E] text-white'
                      : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {item.format === 'glb' || item.format === 'gltf' ? (
                    <Box className="w-5 h-5" />
                  ) : (
                    <FileCode className="w-5 h-5" />
                  )}
                </div>

                <div className="flex-1 min-w-0 pr-6">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 truncate">
                      {item.name}
                    </span>
                    <span className="text-[10px] font-medium uppercase px-1.5 py-0.5 rounded-md bg-zinc-200/70 dark:bg-zinc-700/70 text-zinc-600 dark:text-zinc-300">
                      {item.format}
                    </span>
                  </div>
                  {item.category && (
                    <span className="inline-block text-[11px] font-medium text-[#FF5E1E] mb-1">
                      {item.category}
                    </span>
                  )}
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {isSelected && (
                  <div className="absolute top-3.5 right-3.5 w-5 h-5 rounded-full bg-[#FF5E1E] text-white flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Stopka informacyjna */}
        <div className="p-3.5 bg-zinc-50/80 dark:bg-zinc-900/80 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-zinc-500 dark:text-zinc-400 text-center">
          Annota3D &bull; Prezentacja modeli 3D bez instalacji oprogramowania
        </div>
      </section>
    </>
  );
};
