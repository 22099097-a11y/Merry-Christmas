import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshReflectorMaterial, Sparkles, Float, Center } from '@react-three/drei';
import * as THREE from 'three';
import { COLORS } from '../constants';

export const EnvironmentDecor: React.FC = () => {
  const sparklesRef = useRef<THREE.Group>(null);
  const starRef = useRef<THREE.Mesh>(null);

  // Generate a 5-pointed star shape
  const starShape = useMemo(() => {
    const shape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.9;
    const innerRadius = 0.45;
    const angleOffset = -Math.PI / 2; // Point upwards

    for (let i = 0; i < points * 2; i++) {
      const r = (i % 2 === 0) ? outerRadius : innerRadius;
      const angle = (i / (points * 2)) * Math.PI * 2 + angleOffset;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    shape.closePath();
    return shape;
  }, []);

  useFrame((state, delta) => {
    // 1. Slow ambient drift for the sparkles background
    if (sparklesRef.current) {
        sparklesRef.current.rotation.y += delta * 0.02; // Slow rotation of the galaxy
        sparklesRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.2) * 0.5; // Gentle vertical breathing
    }

    // 2. Animate the Star Topper
    if (starRef.current) {
        // Continuous spin
        starRef.current.rotation.y += delta * 1.0;

        // Blinking/Pulsing effect
        const time = state.clock.elapsedTime;
        // Pulse intensity between roughly 1.0 and 4.0
        const pulse = 2.5 + Math.sin(time * 4) * 1.5;
        
        const mat = starRef.current.material as THREE.MeshStandardMaterial;
        if (mat) {
            mat.emissiveIntensity = pulse;
        }
    }
  });

  return (
    <group>
      {/* Reflective Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -8, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <MeshReflectorMaterial
          blur={[300, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={40} // Strength of reflection
          roughness={0.8} // Matte luxury floor
          depthScale={1.2}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#050505"
          metalness={0.5}
          mirror={0.5} // Mirror parameter for type safety
        />
      </mesh>

      {/* Ambient Gold Dust with Drift Animation */}
      <group ref={sparklesRef}>
        <Sparkles
            count={500}
            scale={[25, 25, 25]}
            size={4}
            speed={0.4}
            opacity={0.6}
            color={COLORS.GOLD}
        />
      </group>
      
      {/* Centerpiece Star Topper */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
        <group position={[0, 8.2, 0]}>
            <Center>
                <mesh ref={starRef}>
                    <extrudeGeometry 
                        args={[
                            starShape, 
                            { 
                                depth: 0.25, 
                                bevelEnabled: true, 
                                bevelThickness: 0.1, 
                                bevelSize: 0.05, 
                                bevelSegments: 3 
                            }
                        ]} 
                    />
                    <meshStandardMaterial 
                        color={COLORS.GOLD} 
                        emissive={COLORS.GOLD}
                        emissiveIntensity={2}
                        toneMapped={false} 
                        roughness={0.1}
                        metalness={1.0}
                    />
                    <pointLight distance={15} intensity={150} color={COLORS.GOLD} />
                </mesh>
            </Center>
        </group>
      </Float>
    </group>
  );
};