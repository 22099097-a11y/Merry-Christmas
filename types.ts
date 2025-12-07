import * as THREE from 'three';

export enum TreeMorphState {
  SCATTERED = 'SCATTERED',
  TREE_SHAPE = 'TREE_SHAPE',
}

export interface ParticleData {
  id: number;
  scatterPosition: THREE.Vector3;
  treePosition: THREE.Vector3;
  rotation: THREE.Euler;
  scale: number;
  color: THREE.Color;
  type: 'LEAF' | 'ORNAMENT';
}

export interface TreeConfig {
  height: number;
  radius: number;
  leafCount: number;
  ornamentCount: number;
}