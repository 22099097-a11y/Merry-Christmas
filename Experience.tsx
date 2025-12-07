import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import * as THREE from 'three';
import { MagicParticles } from './MagicParticles';
import { EnvironmentDecor } from './EnvironmentDecor';
import { TreeMorphState } from '../types';

interface ExperienceProps {
  treeState: TreeMorphState;
}

export const Experience: React.FC<ExperienceProps> = ({ treeState }) => {
  return (
    <div className="w-full h-screen bg-black">
      <Canvas
        shadows
        dpr={[1, 2]} // Quality scaling
        gl={{ 
            antialias: false, 
            toneMapping: THREE.ReinhardToneMapping, 
            toneMappingExposure: 1.5 
        }}
      >
        <PerspectiveCamera makeDefault position={[0, 2, 25]} fov={45} />
        <OrbitControls 
            enablePan={false} 
            minPolarAngle={Math.PI / 4} 
            maxPolarAngle={Math.PI / 2}
            minDistance={10}
            maxDistance={40}
            autoRotate={treeState === TreeMorphState.TREE_SHAPE}
            autoRotateSpeed={0.5}
        />

        {/* Lighting Setup for Cinematic Look */}
        <ambientLight intensity={0.2} color="#00140d" />
        
        {/* Main Golden Spotlight */}
        <spotLight
          position={[10, 20, 10]}
          angle={0.3}
          penumbra={1}
          intensity={1000}
          castShadow
          shadow-bias={-0.0001}
          color="#ffd700"
        />
        
        {/* Backlight/Rim Light for drama */}
        <spotLight
          position={[-10, 5, -10]}
          angle={0.5}
          intensity={500}
          color="#00ff88"
        />

        {/* Fill Light */}
        <pointLight position={[0, -5, 5]} intensity={100} color="#ffaa00" />

        <Suspense fallback={null}>
          <MagicParticles treeState={treeState} />
          <EnvironmentDecor />
        </Suspense>

        {/* Post Processing */}
        <EffectComposer disableNormalPass>
            {/* Cinematic Bloom - Key for the "Luxury/Glow" look */}
            <Bloom 
                luminanceThreshold={1.1} // Only very bright things glow
                mipmapBlur 
                intensity={1.2} 
                radius={0.6}
            />
            <Vignette eskil={false} offset={0.1} darkness={1.1} />
            <Noise opacity={0.02} /> 
        </EffectComposer>

        {/* Fog to hide the floor edges and add depth */}
        <fog attach="fog" args={['#020403', 15, 50]} />
      </Canvas>
    </div>
  );
};