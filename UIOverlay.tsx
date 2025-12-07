import React from 'react';
import { TreeMorphState } from '../types';
import { UI_TEXT } from '../constants';

interface UIOverlayProps {
  treeState: TreeMorphState;
  setTreeState: (state: TreeMorphState) => void;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({ treeState, setTreeState }) => {
  const isTree = treeState === TreeMorphState.TREE_SHAPE;

  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none flex flex-col justify-between p-8 md:p-12 z-10">
      {/* Header */}
      <header className="flex flex-col items-center md:items-start space-y-2 opacity-90">
        <h1 className="text-4xl md:text-6xl font-display text-arix-gold tracking-widest uppercase drop-shadow-[0_0_10px_rgba(255,215,0,0.3)]">
          {UI_TEXT.TITLE}
        </h1>
        <div className="h-[1px] w-24 bg-arix-gold" />
        <p className="text-arix-darkGold font-serif italic text-lg md:text-xl tracking-wide">
          {UI_TEXT.SUBTITLE}
        </p>
      </header>

      {/* Controls */}
      <footer className="flex flex-col items-center pb-8">
         <div className="pointer-events-auto group relative">
            <div className="absolute -inset-1 bg-gradient-to-r from-arix-darkGold to-arix-gold rounded-full blur opacity-25 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>
            <button
                onClick={() => setTreeState(isTree ? TreeMorphState.SCATTERED : TreeMorphState.TREE_SHAPE)}
                className="relative px-12 py-4 bg-black/80 ring-1 ring-arix-gold/50 text-arix-gold font-display tracking-[0.2em] text-sm md:text-base uppercase hover:bg-arix-gold hover:text-black transition-all duration-500 ease-out backdrop-blur-md rounded-full"
            >
                {isTree ? UI_TEXT.BUTTON_SCATTER : UI_TEXT.BUTTON_ASSEMBLE}
            </button>
         </div>
         
         <div className="mt-6 text-arix-darkGold/40 text-xs font-sans tracking-widest uppercase">
            Interact • Drag to Rotate • Scroll to Zoom
         </div>
      </footer>
    </div>
  );
};