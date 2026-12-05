/**
 * Główna aplikacja Annota3D
 * Strona główna (landing) pozostaje bez zmian, natomiast tryb przeglądarki 3D
 * oferuje pełny układ z izolowanymi adnotacjami na model, przestrzennym rysowaniem 3D i panelem komentarzy.
 */
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Check, Download, FileText, Image as ImageIcon, X } from 'lucide-react';
import {
  ModelItem,
  ViewPreset,
  ThemeMode,
  ViewerTool,
  AnnotationComment,
  AttachedImage,
  DrawingStroke,
} from './types';
import { INITIAL_SAMPLE_MODELS, fetchModelsFromConfig } from './data/sampleModels';
import {
  getInitialCommentsForModel,
  getInitialImagesForModel,
} from './data/sampleAnnotations';
import { useModelLoader } from './hooks/useModelLoader';
import { useWebGLSupport } from './hooks/useWebGLSupport';
import { Viewer3D } from './components/Viewer3D';
import { Toolbar } from './components/Toolbar';
import { ModelLibrary } from './components/ModelLibrary';
import { ModelInfoCard } from './components/ModelInfoCard';
import { ViewerToolDock } from './components/ViewerToolDock';
import { CommentsSidebar } from './components/CommentsSidebar';
import { LoadingScreen } from './components/LoadingScreen';
import { ErrorMessage } from './components/ErrorMessage';
import { DropZoneOverlay } from './components/DropZoneOverlay';
import { NavigationHeader } from './components/NavigationHeader';
import { ControlsHelpModal } from './components/ControlsHelpModal';
import { WebGLFallback } from './components/WebGLFallback';
import { Annota3DLanding } from './components/Annota3DLanding';
import {
  ExportFormat,
  exportModelAsGLB,
  exportModelAsSTL,
  exportModelAsOBJ,
  exportViewportScreenshot,
  exportAnnotationsReport,
} from './utils/exportModel';

interface ModelAnnotationState {
  comments: AnnotationComment[];
  images: AttachedImage[];
  strokes: DrawingStroke[];
  redoStrokes: DrawingStroke[];
}

function createInitialModelAnnotations(modelId: string): ModelAnnotationState {
  return {
    comments: getInitialCommentsForModel(modelId),
    images: getInitialImagesForModel(modelId),
    strokes: [],
    redoStrokes: [],
  };
}

export default function App() {
  const isWebGLAvailable = useWebGLSupport();

  // Tryb widoku: 'landing' (strona główna) lub 'viewer' (przeglądarka 3D)
  const [viewMode, setViewMode] = useState<'landing' | 'viewer'>('landing');

  // Motyw graficzny (jasny / ciemny)
  const [theme, setTheme] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('annotad3d_theme') as ThemeMode | null;
      if (saved) return saved;
      return 'light';
    }
    return 'light';
  });

  // Lista modeli i aktywny model
  const [models, setModels] = useState<ModelItem[]>(INITIAL_SAMPLE_MODELS);
  const [selectedModel, setSelectedModel] = useState<ModelItem | null>(null);

  // Stan okien modalnych i paneli
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<AttachedImage | null>(null);
  const [showPdfEmbed, setShowPdfEmbed] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [uploadErrorToast, setUploadErrorToast] = useState<string | null>(null);

  // Stan narzędzi adnotacji i rysowania 3D
  const [activeTool, setActiveTool] = useState<ViewerTool>('orbit');
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [drawColor, setDrawColor] = useState<string>('#EF4444');
  const [drawWidth, setDrawWidth] = useState<number>(5);

  // Niezależny stan komentarzy, obrazów oraz rysunków 3D dla każdego modelu osobno
  const [annotationsByModel, setAnnotationsByModel] = useState<
    Record<string, ModelAnnotationState>
  >({});
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [pendingPinPosition, setPendingPinPosition] = useState<[number, number, number] | null>(
    null
  );

  // Stan przeciągania pliku (Drag and Drop)
  const [isDragging, setIsDragging] = useState(false);
  const dragCounterRef = useRef(0);

  // Aktywny rzut kamery do animacji
  const [activePreset, setActivePreset] = useState<ViewPreset | null>(null);

  // Referencje do kontenera widoku 3D (zrzut PNG) oraz URL plików użytkownika
  const viewerMainRef = useRef<HTMLElement>(null);
  const customBlobUrlRef = useRef<string | null>(null);

  // Ładowanie modelu 3D
  const { scene, stats, loading, progress, error } = useModelLoader(selectedModel);

  const currentModelId = selectedModel?.id ?? '';
  const currentAnnotations: ModelAnnotationState = currentModelId
    ? annotationsByModel[currentModelId] ?? createInitialModelAnnotations(currentModelId)
    : { comments: [], images: [], strokes: [], redoStrokes: [] };

  const { comments, images, strokes, redoStrokes } = currentAnnotations;

  const updateCurrentModelAnnotations = useCallback(
    (updater: (prev: ModelAnnotationState) => ModelAnnotationState) => {
      if (!currentModelId) return;
      setAnnotationsByModel((prevMap) => {
        const existing =
          prevMap[currentModelId] ?? createInitialModelAnnotations(currentModelId);
        return {
          ...prevMap,
          [currentModelId]: updater(existing),
        };
      });
    },
    [currentModelId]
  );

  // Synchronizacja motywu z klasą html
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('annotad3d_theme', theme);
  }, [theme]);

  // Pobranie modeli z /models.json po starcie
  useEffect(() => {
    fetchModelsFromConfig().then((loadedModels) => {
      if (loadedModels.length > 0) {
        setModels(loadedModels);
      }
    });
  }, []);

  // Synchronizacja aktywnej pinezki i reset narzędzia przy zmianie modelu
  useEffect(() => {
    if (!selectedModel) return;
    const stateForModel =
      annotationsByModel[selectedModel.id] ?? createInitialModelAnnotations(selectedModel.id);
    setActiveCommentId(stateForModel.comments[0]?.id ?? null);
    setPendingPinPosition(null);
    setActiveTool('orbit');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedModel?.id]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Obsługa wczytania pliku użytkownika (.stl, .3mf, .obj, .glb, .gltf)
  const handleFileUpload = useCallback((file: File) => {
    const filename = file.name.toLowerCase();
    let format: 'glb' | 'gltf' | 'obj' | 'stl' | '3mf' = 'glb';

    if (filename.endsWith('.stl')) format = 'stl';
    else if (filename.endsWith('.3mf')) format = '3mf';
    else if (filename.endsWith('.obj')) format = 'obj';
    else if (filename.endsWith('.gltf')) format = 'gltf';
    else if (filename.endsWith('.glb')) format = 'glb';
    else {
      setUploadErrorToast(
        'Nieobsługiwany format pliku. Wybierz plik .stl, .3mf, .obj, .glb lub .gltf.'
      );
      setTimeout(() => setUploadErrorToast(null), 4000);
      return;
    }

    if (customBlobUrlRef.current) {
      URL.revokeObjectURL(customBlobUrlRef.current);
    }

    const objectUrl = URL.createObjectURL(file);
    customBlobUrlRef.current = objectUrl;

    const sizeFormatted =
      file.size > 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.round(file.size / 1024)} KB`;

    const newModel: ModelItem = {
      id: `custom-${Date.now()}`,
      name: file.name.replace(/\.[^/.]+$/, ''),
      file: objectUrl,
      category: 'Własny plik',
      description: `Wgrany plik modelu 3D (${sizeFormatted}).`,
      format,
      isCustom: true,
      fileSize: file.size,
    };

    setModels((prev) => [newModel, ...prev.filter((m) => !m.isCustom)]);
    setSelectedModel(newModel);
    setViewMode('viewer');
  }, []);

  const handleSelectSampleModel = useCallback((model: ModelItem) => {
    setSelectedModel(model);
    setViewMode('viewer');
  }, []);

  const handleOpenViewerDirectly = useCallback(() => {
    if (!selectedModel && models.length > 0) {
      setSelectedModel(models[0]);
    }
    setViewMode('viewer');
  }, [models, selectedModel]);

  const handleShareLink = useCallback(() => {
    const url = window.location.href;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 3000);
  }, []);

  // Akcje rysowania przestrzennego 3D (przypisane osobno do aktywnego modelu)
  const handleAddStroke = useCallback(
    (stroke: DrawingStroke) => {
      updateCurrentModelAnnotations((prev) => ({
        ...prev,
        strokes: [...prev.strokes, stroke],
        redoStrokes: [],
      }));
    },
    [updateCurrentModelAnnotations]
  );

  const handleDeleteStroke = useCallback(
    (strokeId: string) => {
      updateCurrentModelAnnotations((prev) => ({
        ...prev,
        strokes: prev.strokes.filter((s) => s.id !== strokeId),
      }));
    },
    [updateCurrentModelAnnotations]
  );

  const handleUndoStroke = useCallback(() => {
    updateCurrentModelAnnotations((prev) => {
      if (prev.strokes.length === 0) return prev;
      const last = prev.strokes[prev.strokes.length - 1];
      return {
        ...prev,
        strokes: prev.strokes.slice(0, -1),
        redoStrokes: [...prev.redoStrokes, last],
      };
    });
  }, [updateCurrentModelAnnotations]);

  const handleRedoStroke = useCallback(() => {
    updateCurrentModelAnnotations((prev) => {
      if (prev.redoStrokes.length === 0) return prev;
      const restored = prev.redoStrokes[prev.redoStrokes.length - 1];
      return {
        ...prev,
        strokes: [...prev.strokes, restored],
        redoStrokes: prev.redoStrokes.slice(0, -1),
      };
    });
  }, [updateCurrentModelAnnotations]);

  const handleClearStrokes = useCallback(() => {
    updateCurrentModelAnnotations((prev) => ({
      ...prev,
      strokes: [],
      redoStrokes: [],
    }));
  }, [updateCurrentModelAnnotations]);

  // Akcje komentarzy i pinezek 3D (przypisane osobno do aktywnego modelu)
  const handlePlacePin = useCallback((position: [number, number, number]) => {
    setPendingPinPosition(position);
    setActiveCommentId(null);
    setShowAnnotations(true);
    setShowPins(true);
    setIsMobileSidebarOpen(true);
    setActiveTool('orbit');
  }, []);

  const handleAddComment = useCallback(
    (text: string, attachment?: AttachedImage) => {
      const commentId = `comment-${Date.now()}`;
      updateCurrentModelAnnotations((prev) => {
        const nextNum = prev.comments.reduce((max, c) => Math.max(max, c.number), 0) + 1;
        const newComment: AnnotationComment = {
          id: commentId,
          number: nextNum,
          author: 'Ty',
          initials: 'TY',
          avatarColor: '#FF5E1E',
          timestamp: 'Przed chwilą',
          text,
          partLabel: pendingPinPosition ? 'Punkt na modelu' : 'Uwaga ogólna',
          position: pendingPinPosition || undefined,
          replies: [],
          attachment,
        };
        return {
          ...prev,
          comments: [newComment, ...prev.comments],
          images: attachment ? [attachment, ...prev.images] : prev.images,
        };
      });
      setActiveCommentId(commentId);
      setPendingPinPosition(null);
    },
    [pendingPinPosition, updateCurrentModelAnnotations]
  );

  const handleDeleteComment = useCallback(
    (commentId: string) => {
      updateCurrentModelAnnotations((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));
      setActiveCommentId((prev) => (prev === commentId ? null : prev));
    },
    [updateCurrentModelAnnotations]
  );

  const handleReplyComment = useCallback(
    (commentId: string, text: string) => {
      updateCurrentModelAnnotations((prev) => ({
        ...prev,
        comments: prev.comments.map((c) =>
          c.id === commentId
            ? {
                ...c,
                replies: [
                  ...c.replies,
                  {
                    id: `reply-${Date.now()}`,
                    author: 'Ty',
                    initials: 'TY',
                    color: '#FF5E1E',
                    text,
                    timestamp: 'Teraz',
                  },
                ],
              }
            : c
        ),
      }));
    },
    [updateCurrentModelAnnotations]
  );

  const handleUploadImageOnly = useCallback(
    (img: AttachedImage) => {
      updateCurrentModelAnnotations((prev) => ({
        ...prev,
        images: [img, ...prev.images],
      }));
    },
    [updateCurrentModelAnnotations]
  );

  const handleOpenPreview = useCallback((img: AttachedImage) => {
    setShowPdfEmbed(false);
    setPreviewImage(img);
  }, []);

  const showExportFeedback = useCallback((message: string) => {
    setExportToast(message);
    setTimeout(() => setExportToast(null), 3200);
  }, []);

  // Eksport modelu 3D, zrzutu widoku lub adnotacji z nagłówka
  const handleExport = useCallback(
    async (format: ExportFormat) => {
      if (!selectedModel) return;
      setIsExporting(true);
      try {
        if (format === 'glb') {
          if (!scene) return;
          await exportModelAsGLB(scene, selectedModel.name);
          showExportFeedback('Wyeksportowano model 3D (.glb)');
        } else if (format === 'stl') {
          if (!scene) return;
          exportModelAsSTL(scene, selectedModel.name);
          showExportFeedback('Wyeksportowano model CAD (.stl)');
        } else if (format === 'obj') {
          if (!scene) return;
          exportModelAsOBJ(scene, selectedModel.name);
          showExportFeedback('Wyeksportowano model 3D (.obj)');
        } else if (format === 'png') {
          const canvas = viewerMainRef.current?.querySelector('canvas') ?? null;
          const ok = exportViewportScreenshot(canvas, selectedModel.name);
          if (ok) {
            showExportFeedback('Zapisano zrzut widoku 3D (.png)');
          }
        } else if (format === 'json') {
          exportAnnotationsReport(selectedModel, comments, strokes);
          showExportFeedback('Wyeksportowano adnotacje i uwagi (.json)');
        }
      } catch (err) {
        console.error('Błąd eksportu:', err);
        setUploadErrorToast('Nie udało się wyeksportować pliku. Spróbuj ponownie.');
        setTimeout(() => setUploadErrorToast(null), 3500);
      } finally {
        setIsExporting(false);
      }
    },
    [comments, scene, selectedModel, showExportFeedback, strokes]
  );

  // Obsługa globalnego przeciągania plików 3D
  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      dragCounterRef.current += 1;
      if (e.dataTransfer && e.dataTransfer.types.includes('Files')) {
        setIsDragging(true);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      dragCounterRef.current -= 1;
      if (dragCounterRef.current === 0) {
        setIsDragging(false);
      }
    };

    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
      dragCounterRef.current = 0;
      setIsDragging(false);

      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const file = e.dataTransfer.files[0];
        handleFileUpload(file);
      }
    };

    window.addEventListener('dragenter', handleDragEnter);
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('dragleave', handleDragLeave);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragenter', handleDragEnter);
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('dragleave', handleDragLeave);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleFileUpload]);

  // Globalne skróty klawiszowe w trybie przeglądarki 3D
  useEffect(() => {
    if (viewMode !== 'viewer') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      if (e.key === '1') setActivePreset('front');
      else if (e.key === '2') setActivePreset('top');
      else if (e.key === '3') setActivePreset('side');
      else if (e.key === '4') setActivePreset('isometric');
      else if (e.key === 'r' || e.key === 'R') setActivePreset('reset');
      else if (e.key === 'v' || e.key === 'V') setActiveTool('orbit');
      else if (e.key === 'c' || e.key === 'C') setActiveTool('pin');
      else if (e.key === 'p' || e.key === 'P') setActiveTool('draw');
      else if (e.key === 'e' || e.key === 'E') setActiveTool('erase');
      else if (e.key === 'h' || e.key === 'H') setIsHelpOpen((prev) => !prev);
      else if (e.key === 'Escape') {
        setIsLibraryOpen(false);
        setIsHelpOpen(false);
        setPreviewImage(null);
        setActiveTool('orbit');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode]);

  if (!isWebGLAvailable) {
    return <WebGLFallback />;
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white dark:bg-zinc-950 font-sans">
      {/* 1. Strona główna (pozostaje nienaruszona) */}
      {viewMode === 'landing' ? (
        <Annota3DLanding
          onFileUpload={handleFileUpload}
          onSelectSampleModel={handleSelectSampleModel}
          sampleModels={models}
          onOpenViewerDirectly={handleOpenViewerDirectly}
        />
      ) : (
        /* 2. Strona przeglądarki 3D (Viewer) */
        <div className="relative w-full h-full flex flex-col">
          {/* Górny pełnoszerokościowy pasek nawigacyjny */}
          <NavigationHeader
            onOpenLibrary={() => setIsLibraryOpen(true)}
            onExport={handleExport}
            canExportModel={Boolean(scene && !loading)}
            isExporting={isExporting}
            onOpenHelp={() => setIsHelpOpen(true)}
            onBackToLanding={() => setViewMode('landing')}
            onShareLink={handleShareLink}
            commentsCount={comments.length}
            onToggleMobileSidebar={() => setIsMobileSidebarOpen((prev) => !prev)}
            isMobileSidebarOpen={isMobileSidebarOpen}
          />

          {/* Główny obszar roboczy: Widok 3D po lewej/środku + Prawy panel komentarzy */}
          <div className="relative flex-1 flex overflow-hidden">
            {/* Lewa/Centralna strefa widoku 3D */}
            <div className="relative flex-1 h-full overflow-hidden">
              {/* Scena 3D ze zintegrowanym rysowaniem przestrzennym 3D */}
              <main ref={viewerMainRef} className="w-full h-full">
                <Viewer3D
                  modelScene={scene}
                  activePreset={activePreset}
                  onPresetHandled={() => setActivePreset(null)}
                  theme={theme}
                  activeTool={activeTool}
                  showAnnotations={showAnnotations}
                  showPins={showPins}
                  comments={comments}
                  activeCommentId={activeCommentId}
                  pendingPinPosition={pendingPinPosition}
                  strokes={strokes}
                  drawColor={drawColor}
                  drawWidth={drawWidth}
                  onSelectComment={(id) => setActiveCommentId(id)}
                  onPlacePin={handlePlacePin}
                  onQuickReply={handleReplyComment}
                  onDeleteComment={handleDeleteComment}
                  onAddStroke={handleAddStroke}
                  onDeleteStroke={handleDeleteStroke}
                />
              </main>

              {/* Podpowiedź trybu aktywnego narzędzia */}
              {activeTool === 'pin' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-zinc-900/90 text-white text-xs font-medium shadow-lg pointer-events-none">
                  Kliknij dowolny fragment modelu, aby przypiąć komentarz
                </div>
              )}
              {activeTool === 'draw' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-zinc-900/90 text-white text-xs font-medium shadow-lg pointer-events-none">
                  Rysuj bezpośrednio na obiekcie 3D (V — powrót do obracania)
                </div>
              )}
              {activeTool === 'erase' && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-1.5 rounded-full bg-zinc-900/90 text-white text-xs font-medium shadow-lg pointer-events-none">
                  Kliknij lub przeciągnij po linii 3D, aby ją usunąć
                </div>
              )}

              {/* Lewy stos interfejsu: Karta info o modelu + Pasek narzędzi adnotacji */}
              <div className="absolute top-4 left-4 bottom-24 z-20 flex flex-col items-start gap-3 pointer-events-none">
                {selectedModel && <ModelInfoCard model={selectedModel} stats={stats} />}

                <ViewerToolDock
                  activeTool={activeTool}
                  onSelectTool={(tool) => setActiveTool(tool)}
                  showAnnotations={showAnnotations}
                  onToggleAnnotations={() => setShowAnnotations((prev) => !prev)}
                  showPins={showPins}
                  onTogglePins={() => setShowPins((prev) => !prev)}
                  drawColor={drawColor}
                  onChangeDrawColor={setDrawColor}
                  drawWidth={drawWidth}
                  onChangeDrawWidth={setDrawWidth}
                  canUndo={strokes.length > 0}
                  canRedo={redoStrokes.length > 0}
                  hasStrokes={strokes.length > 0}
                  onUndo={handleUndoStroke}
                  onRedo={handleRedoStroke}
                  onClearStrokes={handleClearStrokes}
                />
              </div>

              {/* Dolny pasek kamery wycentrowany względem płótna 3D */}
              <Toolbar
                onSelectPreset={(preset) => setActivePreset(preset)}
                theme={theme}
                onToggleTheme={toggleTheme}
                onToggleLibrary={() => setIsLibraryOpen((prev) => !prev)}
                isLibraryOpen={isLibraryOpen}
              />

              {/* Ekran ładowania modelu */}
              {loading && <LoadingScreen progress={progress} modelName={selectedModel?.name} />}

              {/* Komunikat o błędzie */}
              {error && (
                <ErrorMessage
                  error={error}
                  onRetry={() => {
                    if (selectedModel) {
                      setSelectedModel({ ...selectedModel });
                    }
                  }}
                  onOpenLibrary={() => setIsLibraryOpen(true)}
                />
              )}
            </div>

            {/* Prawy panel komentarzy i obrazów (stały na desktopie, wysuwany na mobile) */}
            <div
              className={`${
                isMobileSidebarOpen
                  ? 'fixed inset-x-0 bottom-0 top-16 z-30 flex md:static md:inset-auto'
                  : 'hidden md:flex'
              }`}
            >
              <CommentsSidebar
                key={selectedModel?.id ?? 'none'}
                comments={comments}
                images={images}
                activeCommentId={activeCommentId}
                pendingPinPosition={pendingPinPosition}
                showPins={showPins}
                onTogglePins={() => setShowPins((prev) => !prev)}
                onClearPendingPin={() => setPendingPinPosition(null)}
                onSelectComment={(id) => {
                  setActiveCommentId(id);
                  setShowAnnotations(true);
                  setShowPins(true);
                }}
                onAddComment={handleAddComment}
                onReplyComment={handleReplyComment}
                onDeleteComment={handleDeleteComment}
                onUploadImageOnly={handleUploadImageOnly}
                onPreviewImage={handleOpenPreview}
                onCloseMobile={() => setIsMobileSidebarOpen(false)}
              />
            </div>
          </div>

          {/* Szuflada / Bottom sheet biblioteki modeli */}
          <ModelLibrary
            isOpen={isLibraryOpen}
            onClose={() => setIsLibraryOpen(false)}
            models={models}
            selectedModel={selectedModel}
            onSelectModel={(model) => setSelectedModel(model)}
            onFileUpload={handleFileUpload}
          />
        </div>
      )}

      {/* Nakładka przeciągania pliku aktywna w obu trybach */}
      <DropZoneOverlay isDragging={isDragging} />

      {/* Modal z instrukcją sterowania */}
      <ControlsHelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Podgląd pełnoekranowy załączonego obrazu / rysunku technicznego CAD */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                  {previewImage.name}
                </h4>
                {previewImage.caption && (
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {previewImage.caption}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {previewImage.pdfUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => setShowPdfEmbed((prev) => !prev)}
                      className="px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 flex items-center gap-1.5 cursor-pointer"
                    >
                      {showPdfEmbed ? (
                        <>
                          <ImageIcon className="w-3.5 h-3.5 text-[#FF5E1E]" />
                          <span>Widok rysunku</span>
                        </>
                      ) : (
                        <>
                          <FileText className="w-3.5 h-3.5 text-[#FF5E1E]" />
                          <span>Dokument PDF</span>
                        </>
                      )}
                    </button>

                    <a
                      href={previewImage.pdfUrl}
                      download={previewImage.name}
                      className="px-3 py-1.5 rounded-xl bg-[#FF5E1E] hover:bg-orange-600 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Pobierz PDF</span>
                    </a>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                  aria-label="Zamknij podgląd obrazu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="bg-zinc-100 dark:bg-zinc-950 p-4 flex items-center justify-center h-[72vh] overflow-auto">
              {previewImage.pdfUrl && showPdfEmbed ? (
                <iframe
                  src={previewImage.pdfUrl}
                  title={previewImage.name}
                  className="w-full h-full rounded-xl bg-white border border-zinc-200 dark:border-zinc-800"
                />
              ) : (
                <img
                  src={previewImage.url}
                  alt={previewImage.name}
                  className="max-w-full max-h-full object-contain rounded-xl bg-white shadow-sm"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast skopiowania linku */}
      {showShareToast && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-900 text-white text-xs font-medium shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Skopiowano link do prezentacji modelu!</span>
        </div>
      )}

      {/* Toast eksportu */}
      {exportToast && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-900 text-white text-xs font-medium shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{exportToast}</span>
        </div>
      )}

      {/* Toast błędu pliku / eksportu */}
      {uploadErrorToast && (
        <div className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-red-600 text-white text-xs font-medium shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <span>{uploadErrorToast}</span>
        </div>
      )}
    </div>
  );
}
