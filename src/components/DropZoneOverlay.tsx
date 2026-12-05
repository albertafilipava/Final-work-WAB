/**
 * Nakładka Drag-and-Drop dla całego okna aplikacji
 */
import React from 'react';
import { UploadCloud, FileType } from 'lucide-react';

interface DropZoneOverlayProps {
  isDragging: boolean;
}

export const DropZoneOverlay: React.FC<DropZoneOverlayProps> = ({ isDragging }) => {
  if (!isDragging) return null;

  return (
    <div className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-6 bg-indigo-950/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-lg p-10 rounded-3xl border-3 border-dashed border-indigo-400 bg-white/90 dark:bg-zinc-900/90 shadow-2xl flex flex-col items-center text-center transform scale-102 transition-transform">
        <div className="w-20 h-20 rounded-2xl bg-orange-50 dark:bg-orange-950/60 text-[#FF5E1E] flex items-center justify-center mb-5 shadow-inner">
          <UploadCloud className="w-10 h-10 animate-bounce" />
        </div>
        <h3 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
          Upuść plik modelu 3D
        </h3>
        <p className="text-sm text-zinc-600 dark:text-zinc-300 max-w-sm mb-4">
          Upuść plik w dowolnym miejscu, aby natychmiast go załadować i wyświetlić w 3D.
        </p>
        <div className="flex items-center gap-2">
          {['.STL', '.3MF', '.OBJ', '.GLB'].map((ext) => (
            <span
              key={ext}
              className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-orange-100 dark:bg-orange-900/50 text-[#FF5E1E] dark:text-orange-300 flex items-center gap-1 font-mono"
            >
              <FileType className="w-3.5 h-3.5" />
              {ext}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
