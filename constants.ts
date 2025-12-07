import * as THREE from 'three';

export const COLORS = {
  EMERALD: new THREE.Color('#005c3b'),
  DEEP_EMERALD: new THREE.Color('#012b1d'),
  GOLD: new THREE.Color('#ffd700'),
  ROSE_GOLD: new THREE.Color('#e0bfb8'),
  PLATINUM: new THREE.Color('#e5e4e2'),
};

export const CONFIG = {
  TREE_HEIGHT: 14,
  TREE_RADIUS: 5.5,
  LEAF_COUNT: 2500, // High count for lush look
  ORNAMENT_COUNT: 400,
  SCATTER_RADIUS: 25,
  ANIMATION_SPEED: 2.5, // Lerp speed
};

export const UI_TEXT = {
  TITLE: "MERRY CHRISTMAS",
  SUBTITLE: "by Soukiyu",
  BUTTON_ASSEMBLE: "ASSEMBLE",
  BUTTON_SCATTER: "DISPERSE"
};