/**
 * Logo Annota3D: używa dedykowanych plików SVG dla trybu jasnego i ciemnego
 */
import React from 'react';

interface Annota3DLogoProps {
  onClick?: () => void;
  adaptDark?: boolean;
}

export const Annota3DLogo: React.FC<Annota3DLogoProps> = ({
  onClick,
  adaptDark = false,
}) => {
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 ${
        onClick ? 'cursor-pointer hover:opacity-90 transition-opacity' : ''
      }`}
    >
      <img
        src="/assets/aistudio/LOGO_d847b3b5.svg"
        alt="Annota3D Logo"
        className={`w-10 h-10 object-contain shrink-0 ${adaptDark ? 'dark:hidden' : ''}`}
        draggable={false}
      />
      {adaptDark && (
        <img
          src="/assets/aistudio/LOGODark_mode_962877b7.svg"
          alt="Annota3D Logo"
          className="hidden dark:block w-10 h-10 object-contain shrink-0"
          draggable={false}
        />
      )}
      <span
        className={`text-2xl font-normal tracking-tight font-sans select-text ${
          adaptDark ? 'text-zinc-900 dark:text-white' : 'text-zinc-900'
        }`}
      >
        Annota3D
      </span>
    </div>
  );
};
