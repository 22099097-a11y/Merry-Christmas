import React, { useState } from 'react';
import { Experience } from './components/Experience';
import { UIOverlay } from './components/UIOverlay';
import { TreeMorphState } from './types';

const App: React.FC = () => {
  const [treeState, setTreeState] = useState<TreeMorphState>(TreeMorphState.SCATTERED);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-arix-black selection:bg-arix-gold selection:text-black">
      <Experience treeState={treeState} />
      <UIOverlay treeState={treeState} setTreeState={setTreeState} />
    </div>
  );
};

export default App;