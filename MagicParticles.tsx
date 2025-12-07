import React, { useRef, useMemo, useLayoutEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { TreeMorphState } from '../types';
import { CONFIG, COLORS } from '../constants';

interface MagicParticlesProps {
  treeState: TreeMorphState;
}

export const MagicParticles: React.FC<MagicParticlesProps> = ({ treeState }) => {
  const leafMeshRef = useRef<THREE.InstancedMesh>(null);
  const ornamentMeshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Generate data once
  const { leavesData, ornamentsData } = useMemo(() => {
    const _leaves = [];
    const _ornaments = [];

    // Helper to get random point in sphere
    const getRandomScatterPos = () => {
      const u = Math.random();
      const v = Math.random();
      const theta = 2 * Math.PI * u;
      const phi = Math.acos(2 * v - 1);
      const r = CONFIG.SCATTER_RADIUS * Math.cbrt(Math.random());
      const sinPhi = Math.sin(phi);
      return new THREE.Vector3(
        r * sinPhi * Math.cos(theta),
        r * sinPhi * Math.sin(theta),
        r * Math.cos(phi)
      );
    };

    // 1. Generate Leaves (Pyramid/Cone shape)
    for (let i = 0; i < CONFIG.LEAF_COUNT; i++) {
      // Tree Position: Spiral Cone
      const y = Math.random() * CONFIG.TREE_HEIGHT; // Height from 0 to max
      const percentHeight = y / CONFIG.TREE_HEIGHT;
      // Radius decreases as we go up
      const rAtHeight = CONFIG.TREE_RADIUS * (1 - percentHeight); 
      // Add some randomness to radius for "fluffiness"
      const r = Math.random() * rAtHeight; 
      const theta = Math.random() * Math.PI * 2;

      // Adjust Y to center the tree vertically roughly
      const treePos = new THREE.Vector3(
        r * Math.cos(theta),
        y - CONFIG.TREE_HEIGHT / 2, 
        r * Math.sin(theta)
      );

      _leaves.push({
        id: i,
        scatterPosition: getRandomScatterPos(),
        treePosition: treePos,
        // Random rotation for leaves
        rotation: new THREE.Euler(Math.random() * Math.PI, Math.random() * Math.PI, 0),
        scale: 0.5 + Math.random() * 0.5,
        velocity: Math.random() * 0.02, // individual speed variance
      });
    }

    // 2. Generate Ornaments (Surface of Cone)
    for (let i = 0; i < CONFIG.ORNAMENT_COUNT; i++) {
      // Ornaments mostly on the outer surface
      const y = Math.random() * CONFIG.TREE_HEIGHT;
      const percentHeight = y / CONFIG.TREE_HEIGHT;
      const rBase = CONFIG.TREE_RADIUS * (1 - percentHeight);
      // Keep ornaments near the edge (0.8 to 1.1 of radius)
      const r = rBase * (0.85 + Math.random() * 0.25); 
      const theta = Math.random() * Math.PI * 2 * 6; // Spiral winding

      const treePos = new THREE.Vector3(
        r * Math.cos(theta),
        y - CONFIG.TREE_HEIGHT / 2,
        r * Math.sin(theta)
      );

      _ornaments.push({
        id: i,
        scatterPosition: getRandomScatterPos(),
        treePosition: treePos,
        rotation: new THREE.Euler(0, 0, 0),
        scale: 0.3 + Math.random() * 0.7,
        velocity: Math.random() * 0.02,
      });
    }

    return { leavesData: _leaves, ornamentsData: _ornaments };
  }, []);

  // Current position trackers for interpolation
  const leafCurrentPositions = useMemo(() => new Float32Array(CONFIG.LEAF_COUNT * 3), [leavesData]);
  const ornamentCurrentPositions = useMemo(() => new Float32Array(CONFIG.ORNAMENT_COUNT * 3), [ornamentsData]);
  
  // Initialize current positions to scattered
  useLayoutEffect(() => {
    leavesData.forEach((d, i) => {
      d.scatterPosition.toArray(leafCurrentPositions, i * 3);
    });
    ornamentsData.forEach((d, i) => {
      d.scatterPosition.toArray(ornamentCurrentPositions, i * 3);
    });
  }, []);

  useFrame((state, delta) => {
    if (!leafMeshRef.current || !ornamentMeshRef.current) return;

    // Smooth damp factor
    const targetFactor = treeState === TreeMorphState.TREE_SHAPE ? 1 : 0;
    // We'll use a global progress variable approximated here or just lerp positions directly
    // Direct position lerping gives a nice organic feel if we add noise or individual speeds
    
    const time = state.clock.getElapsedTime();

    // UPDATE LEAVES
    for (let i = 0; i < CONFIG.LEAF_COUNT; i++) {
      const leaf = leavesData[i];
      const ix = i * 3;
      
      const currentPos = new THREE.Vector3(
        leafCurrentPositions[ix],
        leafCurrentPositions[ix + 1],
        leafCurrentPositions[ix + 2]
      );

      const targetPos = targetFactor === 1 ? leaf.treePosition : leaf.scatterPosition;
      
      // Add a subtle float/hover effect when in tree mode
      const floatY = targetFactor === 1 ? Math.sin(time + leaf.id) * 0.05 : 0;
      const actualTarget = targetPos.clone().add(new THREE.Vector3(0, floatY, 0));

      // Lerp towards target
      // Calculate speed based on distance to ensure they arrive somewhat together but with style
      const dist = currentPos.distanceTo(actualTarget);
      const step = (dist * CONFIG.ANIMATION_SPEED * delta) + 0.01;
      
      if (dist > 0.01) {
          currentPos.lerp(actualTarget, THREE.MathUtils.clamp(step, 0, 0.2));
      } else {
          currentPos.copy(actualTarget);
      }
      
      // Save back to buffer
      currentPos.toArray(leafCurrentPositions, ix);

      // Update Instance
      dummy.position.copy(currentPos);
      dummy.rotation.copy(leaf.rotation);
      // Rotate leaves slowly
      dummy.rotation.x += delta * 0.5;
      dummy.rotation.y += delta * 0.5;
      
      dummy.scale.setScalar(leaf.scale);
      dummy.updateMatrix();
      leafMeshRef.current.setMatrixAt(i, dummy.matrix);
    }
    leafMeshRef.current.instanceMatrix.needsUpdate = true;

    // UPDATE ORNAMENTS
    for (let i = 0; i < CONFIG.ORNAMENT_COUNT; i++) {
      const ornament = ornamentsData[i];
      const ix = i * 3;

      const currentPos = new THREE.Vector3(
        ornamentCurrentPositions[ix],
        ornamentCurrentPositions[ix + 1],
        ornamentCurrentPositions[ix + 2]
      );

      const targetPos = targetFactor === 1 ? ornament.treePosition : ornament.scatterPosition;
      
      // Ornaments might orbit slightly in scattered mode? No, just keep simple lerp for stability
      const dist = currentPos.distanceTo(targetPos);
      // Ornaments move slightly slower/heavier
      const step = (dist * (CONFIG.ANIMATION_SPEED * 0.8) * delta) + 0.005;

      if (dist > 0.01) {
        currentPos.lerp(targetPos, THREE.MathUtils.clamp(step, 0, 0.2));
      } else {
        currentPos.copy(targetPos);
      }

      currentPos.toArray(ornamentCurrentPositions, ix);

      dummy.position.copy(currentPos);
      dummy.rotation.copy(ornament.rotation);
      dummy.scale.setScalar(ornament.scale);
      dummy.updateMatrix();
      ornamentMeshRef.current.setMatrixAt(i, dummy.matrix);
      
      // Optional: Color variation update (e.g. blink) can go here if using instanceColor
    }
    ornamentMeshRef.current.instanceMatrix.needsUpdate = true;

  });

  return (
    <>
      {/* Leaves - Cone/Tetrahedron geometry for sharp look */}
      <instancedMesh
        ref={leafMeshRef}
        args={[undefined, undefined, CONFIG.LEAF_COUNT]}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[0.2, 0.6, 4]} />
        <meshStandardMaterial
          color={COLORS.DEEP_EMERALD}
          emissive={COLORS.EMERALD}
          emissiveIntensity={0.2}
          roughness={0.4}
          metalness={0.6}
        />
      </instancedMesh>

      {/* Ornaments - Spheres with high gloss */}
      <instancedMesh
        ref={ornamentMeshRef}
        args={[undefined, undefined, CONFIG.ORNAMENT_COUNT]}
        castShadow
        receiveShadow
      >
        <sphereGeometry args={[0.3, 32, 32]} />
        <meshStandardMaterial
          color={COLORS.GOLD}
          emissive={new THREE.Color("#ffaa00")}
          emissiveIntensity={0.5}
          roughness={0.1} // Very shiny
          metalness={1.0} // Pure metal
        />
      </instancedMesh>
    </>
  );
};