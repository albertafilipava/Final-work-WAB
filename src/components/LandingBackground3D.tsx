/**
 * Tło strony głównej Annota3D wykorzystujące oryginalną grafikę tła (background_ea44048c.png)
 */
import React from 'react';

export const LandingBackground3D: React.FC = () => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <img
        src="/assets/aistudio/background_ea44048c.png"
        alt=""
        className="w-full h-full object-cover object-center pointer-events-none"
        draggable={false}
      />
    </div>
  );
};
