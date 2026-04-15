import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';

interface BlockProps {
  position: [number, number, number];
  color: string;
  label: string;
  size?: [number, number, number];
  floatSpeed?: number;
  floatIntensity?: number;
}

/** Matte plastic blocks with HTML labels (no drei Text / remote font → no Suspense flash). */
const Block: React.FC<BlockProps> = ({
  position,
  color,
  label,
  size = [1.2, 0.6, 1.2],
  floatSpeed = 1,
  floatIntensity = 0.5,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3 + position[0]) * 0.08;
    }
  });

  const studPositions: [number, number, number][] = [
    [-0.3, 0, -0.3],
    [0.3, 0, -0.3],
    [-0.3, 0, 0.3],
    [0.3, 0, 0.3],
  ];

  return (
    <Float speed={floatSpeed} floatIntensity={floatIntensity} rotationIntensity={0.12}>
      <group position={position}>
        <RoundedBox
          ref={meshRef}
          args={size}
          radius={0.08}
          smoothness={4}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={color}
            roughness={0.55}
            metalness={0.05}
            emissive="#000000"
            emissiveIntensity={0}
          />
        </RoundedBox>
        {studPositions.map((pos, i) => (
          <mesh key={i} position={[pos[0], size[1] / 2 + 0.08, pos[2]]} castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.16, 16]} />
            <meshStandardMaterial
              color={color}
              roughness={0.5}
              metalness={0.05}
              emissive="#000000"
              emissiveIntensity={0}
            />
          </mesh>
        ))}
        <Html
          position={[0, 0, size[2] / 2 + 0.02]}
          center
          transform
          style={{ pointerEvents: 'none' }}
        >
          <span
            style={{
              fontFamily: 'ui-monospace, JetBrains Mono, monospace',
              fontSize: '11px',
              fontWeight: 700,
              color: 'rgba(255,255,255,0.92)',
              letterSpacing: '0.06em',
              textShadow: '0 1px 2px rgba(0,0,0,0.5)',
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {label}
          </span>
        </Html>
      </group>
    </Float>
  );
};

const Scene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.22;
    }
  });

  return (
    <group ref={groupRef}>
      <Block
        position={[0, -1.2, 0]}
        color="#4a9d7a"
        label="DB"
        size={[2, 0.6, 1.5]}
        floatSpeed={0.5}
        floatIntensity={0.18}
      />
      <Block
        position={[-0.3, -0.4, 0.1]}
        color="#4a8fa8"
        label="API"
        size={[1.5, 0.6, 1.2]}
        floatSpeed={0.65}
        floatIntensity={0.22}
      />
      <Block
        position={[0.2, 0.4, -0.1]}
        color="#8b7cb8"
        label="AUTH"
        size={[1.2, 0.6, 1.2]}
        floatSpeed={0.75}
        floatIntensity={0.28}
      />
      <Block
        position={[-0.1, 1.2, 0.2]}
        color="#c9855c"
        label="UI"
        size={[1.8, 0.6, 1.4]}
        floatSpeed={0.85}
        floatIntensity={0.32}
      />
    </group>
  );
};

export const BuildingBlocks: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={className || 'w-full h-full min-h-[400px]'}>
      <Canvas
        shadows
        camera={{ position: [3, 2, 5], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        className="bg-transparent"
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
        }}
      >
        <hemisphereLight args={['#e8eaef', '#1a1d28', 0.55]} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={0.95}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={20}
          shadow-camera-left={-5}
          shadow-camera-right={5}
          shadow-camera-top={5}
          shadow-camera-bottom={-5}
        />
        <directionalLight position={[-3, 2, -2]} intensity={0.25} color="#a8b4c8" />
        <Scene />
      </Canvas>
    </div>
  );
};
