/**
 * Główna strona Annota3D identyczna ze specyfikacją PDF
 * Wykorzystuje oryginalną grafikę tła i logo oraz umożliwia kopiowanie dowolnego tekstu
 */
import React, { useRef, useState } from 'react';
import { Annota3DLogo } from './Annota3DLogo';
import { LandingBackground3D } from './LandingBackground3D';
import { ModelItem } from '../types';
import {
  Info as InfoIcon,
  Share2 as ShareIcon,
  Check,
  Sparkles,
  X,
} from 'lucide-react';

interface Annota3DLandingProps {
  onFileUpload: (file: File) => void;
  onSelectSampleModel: (model: ModelItem) => void;
  sampleModels: ModelItem[];
  onOpenViewerDirectly: () => void;
}

export const Annota3DLanding: React.FC<Annota3DLandingProps> = ({
  onFileUpload,
  onSelectSampleModel,
  sampleModels,
  onOpenViewerDirectly,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isHoveringDropzone, setIsHoveringDropzone] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      e.target.value = '';
    }
  };

  const handleShareClick = () => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(() => {
        setShowShareToast(true);
        setTimeout(() => setShowShareToast(false), 3000);
      });
    } else {
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    }
  };

  // Obsługa kliknięcia w dropzone: nie otwieraj dialogu jeśli użytkownik zaznaczał tekst do skopiowania
  const handleDropzoneClick = (e: React.MouseEvent) => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim().length > 0) {
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="relative min-h-screen w-full bg-white text-zinc-900 font-sans flex flex-col justify-between overflow-x-hidden select-text">
      {/* Niewidoczny input do plików */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".stl,.3mf,.obj,.glb,.gltf"
        className="hidden"
        id="landing-file-input"
      />

      {/* Tło z oryginalną grafiką dostarczoną w załączniku (background_ea44048c.png) */}
      <LandingBackground3D />

      {/* Górny pasek nawigacji (Header) */}
      <header className="relative z-20 w-full px-6 md:px-12 py-5 flex items-center justify-between">
        <Annota3DLogo onClick={onOpenViewerDirectly} />

        {/* 3 ikony po prawej stronie: Upload, Info, Share */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-full hover:bg-zinc-100/80 active:scale-95 transition-all text-zinc-800 cursor-pointer"
            title="Wgraj plik modelu 3D"
            aria-label="Wgraj plik"
          >
            {/* Wektor ikony upload ze strzałką i tacką identyczną z PDF */}
            <svg
              className="w-6 h-6 stroke-zinc-800"
              viewBox="0 0 24 24"
              fill="none"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
              <polyline points="16 7 12 3 8 7" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => setShowInfoModal(true)}
            className="p-2.5 rounded-full hover:bg-zinc-100/80 active:scale-95 transition-all text-zinc-800 cursor-pointer"
            title="Informacje o Annota3D"
            aria-label="Informacje o projekcie"
          >
            <InfoIcon className="w-6 h-6 stroke-[1.8]" />
          </button>

          <button
            type="button"
            onClick={handleShareClick}
            className="p-2.5 rounded-full hover:bg-zinc-100/80 active:scale-95 transition-all text-zinc-800 cursor-pointer"
            title="Udostępnij stronę"
            aria-label="Udostępnij"
          >
            <ShareIcon className="w-6 h-6 stroke-[1.8]" />
          </button>
        </div>
      </header>

      {/* Główna sekcja z nagłówkiem i centralnym polem dropzone */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl mx-auto flex flex-col items-center text-center">
          {/* Tytuł główny - można zaznaczać i kopiować */}
          <h1 className="text-3xl sm:text-4xl md:text-[44px] font-extrabold text-black tracking-tight leading-tight select-text">
            Podgląd modeli 3D w przeglądarce
          </h1>

          {/* Podtytuł - można zaznaczać i kopiować */}
          <p className="mt-2.5 text-sm sm:text-base md:text-[17px] text-zinc-800 max-w-xl mx-auto leading-relaxed select-text">
            Bez instalacji i rejestracji. Przeciągnij plik, aby obracać, skalować i
            <br className="hidden sm:inline" /> przesuwać model.
          </p>

          {/* Centralny prostokąt Dropzone z pomarańczową przerywaną ramką */}
          <div
            onClick={handleDropzoneClick}
            onDragOver={(e) => {
              e.preventDefault();
              setIsHoveringDropzone(true);
            }}
            onDragLeave={() => setIsHoveringDropzone(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsHoveringDropzone(false);
              if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                onFileUpload(e.dataTransfer.files[0]);
              }
            }}
            className={`mt-8 w-full max-w-2xl mx-auto rounded-[32px] p-10 md:p-14 border-2 border-dashed transition-all duration-200 cursor-pointer flex flex-col items-center justify-center ${
              isHoveringDropzone
                ? 'border-[#FF5E1E] bg-orange-50/90 scale-102 shadow-xl shadow-orange-500/10'
                : 'border-[#FF5E1E] bg-white/80 backdrop-blur-xs hover:bg-white/95 hover:shadow-lg hover:shadow-orange-500/5'
            }`}
          >
            {/* Duża pomarańczowa ikona Upload (strzałka nad tacką) */}
            <div className="mb-6 text-[#FF5E1E] transition-transform duration-200 group-hover:scale-110 pointer-events-none">
              <svg
                className="w-16 h-16 md:w-20 md:h-20"
                viewBox="0 0 64 64"
                fill="none"
                stroke="#FF5E1E"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Tacka / podstawa */}
                <path d="M12 42V48C12 50.2091 13.7909 52 16 52H48C50.2091 52 52 50.2091 52 48V42" />
                {/* Pionowa strzałka w górę */}
                <path d="M32 40V14" />
                <path d="M20 25L32 13L44 25" />
              </svg>
            </div>

            {/* Tekst główny wewnątrz pola - kliknięcie z przeciągnięciem pozwala skopiować */}
            <h2
              className="text-xl sm:text-2xl font-bold text-black tracking-tight select-text cursor-text"
              onClick={(e) => e.stopPropagation()}
            >
              Przeciągnij i upuść plik tutaj
            </h2>

            {/* Pomarańczowy link */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                fileInputRef.current?.click();
              }}
              className="mt-2 text-sm sm:text-base font-normal text-[#FF5E1E] hover:underline cursor-pointer select-text"
            >
              lub wybierz plik z komputera
            </button>

            {/* Obsługiwane formaty plików - można zaznaczać i kopiować */}
            <div
              className="mt-8 text-base sm:text-lg font-normal text-zinc-800 tracking-wide select-text cursor-text"
              onClick={(e) => e.stopPropagation()}
            >
              .stl .3mf .obj
            </div>
          </div>

          {/* Dolny pasek zalet / cech identyczny ze specyfikacją */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-xs sm:text-sm text-zinc-800 select-text">
            {/* 1. Bez instalacji */}
            <div className="flex items-center gap-1.5 select-text">
              <svg
                className="w-4 h-4 text-zinc-700 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>Bez instalacji</span>
            </div>

            <span className="text-zinc-400 font-bold">·</span>

            {/* 2. Pełna kontrola nad modelem */}
            <div className="flex items-center gap-1.5 select-text">
              <svg
                className="w-4 h-4 text-zinc-700 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                <path d="m3.3 7 8.7 5 8.7-5" />
                <path d="M12 22V12" />
              </svg>
              <span>Pełna kontrola nad modelem</span>
            </div>

            <span className="text-zinc-400 font-bold">·</span>

            {/* 3. Działa w każdej przeglądarce */}
            <div className="flex items-center gap-1.5 select-text">
              <svg
                className="w-4 h-4 text-zinc-700 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect width="20" height="14" x="2" y="3" rx="2" />
                <line x1="8" x2="16" y1="21" y2="21" />
                <line x1="12" x2="12" y1="17" y2="21" />
              </svg>
              <span>Działa w każdej przeglądarce</span>
            </div>
          </div>

          {/* Szybki wybór modeli demonstracyjnych */}
          <div className="mt-8 flex flex-col items-center">
            <span className="text-xs font-medium text-zinc-500 mb-2.5 flex items-center gap-1.5 select-text">
              <Sparkles className="w-3.5 h-3.5 text-[#FF5E1E]" />
              Lub wypróbuj gotowy model demonstracyjny:
            </span>
            <div className="flex flex-wrap justify-center gap-2 max-w-xl">
              {sampleModels.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => onSelectSampleModel(model)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-zinc-100 hover:bg-orange-100 hover:text-[#FF5E1E] text-zinc-700 transition-all cursor-pointer border border-zinc-200/80 shadow-2xs select-text"
                >
                  {model.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Stopka */}
      <footer className="relative z-10 py-3 text-center text-xs text-zinc-400 select-text">
        Annota3D &bull; Projekt dyplomowy &bull; Przeglądarka modeli 3D bez instalacji
      </footer>

      {/* Toast skopiowania linku */}
      {showShareToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-900 text-white text-xs font-medium shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Skopiowano link do strony do schowka!</span>
        </div>
      )}

      {/* Modal z informacją o projekcie (Info) */}
      {showInfoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in">
          <div className="max-w-md w-full bg-white rounded-3xl p-6 shadow-2xl border border-zinc-200 select-text">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Annota3DLogo />
              </div>
              <button
                type="button"
                onClick={() => setShowInfoModal(false)}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-3 text-xs text-zinc-600 leading-relaxed select-text">
              <p>
                <strong>Annota3D</strong> to nowoczesna, przeglądarkowa przeglądarka modeli 3D stworzona z myślą o natychmiastowej prezentacji projektów klientom bez konieczności instalowania jakiegokolwiek oprogramowania.
              </p>
              <div className="p-3 rounded-2xl bg-orange-50 border border-orange-200/70 text-zinc-800 space-y-1.5 select-text">
                <div className="font-semibold text-[#FF5E1E]">Obsługiwane formaty:</div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['.stl', '.3mf', '.obj', '.glb', '.gltf'].map((ext) => (
                    <span
                      key={ext}
                      className="px-2 py-0.5 rounded-md bg-white border border-orange-200 text-orange-700 font-mono text-[11px] font-bold"
                    >
                      {ext}
                    </span>
                  ))}
                </div>
              </div>
              <p>
                Modele można obracać (LPM), przybliżać (scroll) i przesuwać (PPM/Shift). Dostępne są predefiniowane rzuty kamery (Przód, Góra, Bok, Izometria) oraz tryb pełnoekranowy.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowInfoModal(false)}
              className="w-full py-2.5 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 text-white font-medium text-xs transition-colors cursor-pointer"
            >
              Zamknij
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
