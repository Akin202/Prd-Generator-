import React, { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, RoundedBox, Text, Environment } from '@react-three/drei';
import * as THREE from 'three';

interface BlockProps {
  position: [number, number, number];
  color: string;
  label: string;
  size?: [number, number, number];
  floatSpeed?: number;
  floatIntensity?: number;
}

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
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3 + position[0]) * 0.1;
    }
  });

  return (
    <Float speed={floatSpeed} floatIntensity={floatIntensity} rotationIntensity={0.2}>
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
            roughness={0.3}
            metalness={0.1}
            emissive={color}
            emissiveIntensity={0.15}
          />
        </RoundedBox>
        {/* LEGO-style studs on top */}
        {[[-0.3, 0, -0.3], [0.3, 0, -0.3], [-0.3, 0, 0.3], [0.3, 0, 0.3]].map((pos, i) => (
          <mesh key={i} position={[pos[0], size[1] / 2 + 0.08, pos[2]]}>
            <cylinderGeometry args={[0.12, 0.12, 0.16, 16]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.1} />
          </mesh>
        ))}
        <Text
          position={[0, 0, size[2] / 2 + 0.01]}
          fontSize={0.18}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
          font="https://fonts.gstatic.com/s/jetbrainsmono/v18/tDbY2o-flEEny0FZhsfKu5WU4zr3E_BX0PnT8RD8yKxTOlOV.woff2"
        >
          {label}
        </Text>
      </group>
    </Float>
  );
};

const Scene: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.15) * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Stack of LEGO-like blocks representing app components */}
      <Block position={[0, -1.2, 0]} color="#00ff88" label="DB" size={[2, 0.6, 1.5]} floatSpeed={0.5} floatIntensity={0.2} />
      <Block position={[-0.3, -0.4, 0.1]} color="#00d4ff" label="API" size={[1.5, 0.6, 1.2]} floatSpeed={0.7} floatIntensity={0.3} />
      <Block position={[0.2, 0.4, -0.1]} color="#a78bfa" label="AUTH" size={[1.2, 0.6, 1.2]} floatSpeed={0.8} floatIntensity={0.4} />
      <Block position={[-0.1, 1.2, 0.2]} color="#ff6b35" label="UI" size={[1.8, 0.6, 1.4]} floatSpeed={1} floatIntensity={0.5} />
    </group>
  );
};

const Fallback: React.FC = () => (
  <div className="w-full h-full flex items-center justify-center">
    <img
      src="https://placehold.co/600x400/0a0a0f/00ff88?text=Building+Blocks"
      alt="3D Building Blocks"
      className="rounded-2xl opacity-60"
    />
  </div>
);

export const BuildingBlocks: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={className || 'w-full h-full min-h-[400px]'}>
      <Suspense fallback={<Fallback />}>
        <Canvas
          camera={{ position: [3, 2, 5], fov: 40 }}
          gl={{ antialias: true, alpha: true }}
          style={{ background: 'transparent' }}
        >
          <ambientLight intensity={0.4} />
          <directionalLight position={[5, 5, 5]} intensity={0.8} castShadow />
          <pointLight position={[-3, 2, -3]} intensity={0.3} color="#00ff88" />
          <pointLight position={[3, -1, 2]} intensity={0.2} color="#00d4ff" />
          <Scene />
          <Environment preset="night" />
        </Canvas>
      </Suspense>
    </div>
  );
};
