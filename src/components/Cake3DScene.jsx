import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

function Candle3D({ position, isLit, index, onExtinguish }) {
  const flameRef = useRef();
  const lightRef = useRef();

  useFrame(({ clock }) => {
    if (!isLit || !flameRef.current) return;
    const t = clock.getElapsedTime() + index * 1.3;
    flameRef.current.scale.y = 1 + Math.sin(t * 7.5) * 0.12;
    flameRef.current.scale.x = 1 + Math.cos(t * 6.2) * 0.07;
    flameRef.current.position.x = Math.sin(t * 5) * 0.014;
    if (lightRef.current) {
      lightRef.current.intensity = 1.15 + Math.sin(t * 8) * 0.2;
    }
  });

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        if (isLit) {
          document.body.style.cursor = 'auto';
          onExtinguish(index);
        }
      }}
      onPointerOver={() => {
        if (isLit) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Invisible slightly wider hit cylinder for easy clicking */}
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.9, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Candle body */}
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.048, 0.5, 16]} />
        <meshStandardMaterial
          color="#F8EACB"
          emissive={isLit ? '#F5C9DD' : '#000000'}
          emissiveIntensity={isLit ? 0.12 : 0}
          roughness={0.35}
        />
      </mesh>

      {/* Wick */}
      <mesh position={[0, 0.53, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.07, 8]} />
        <meshStandardMaterial color="#2a1c3f" />
      </mesh>

      {/* Animated Flame */}
      {isLit && (
        <group position={[0, 0.64, 0]}>
          <pointLight
            ref={lightRef}
            color="#ffdca8"
            intensity={1.2}
            distance={2.8}
            decay={2}
          />
          <mesh ref={flameRef}>
            <coneGeometry args={[0.048, 0.16, 14]} />
            <meshBasicMaterial color="#ffd98e" />
          </mesh>
          <mesh position={[0, -0.02, 0]}>
            <sphereGeometry args={[0.036, 12, 12]} />
            <meshBasicMaterial color="#fff7db" />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CakeAssembly({ litCandles, onExtinguish }) {
  const cakeGroupRef = useRef();

  useFrame(({ clock, pointer }) => {
    if (!cakeGroupRef.current) return;
    const t = clock.getElapsedTime();
    cakeGroupRef.current.rotation.y = Math.sin(t * 0.28) * 0.25 + pointer.x * 0.35;
    cakeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
      cakeGroupRef.current.rotation.x,
      0.16 - pointer.y * 0.12,
      0.06
    );
  });

  const total = litCandles.length;
  const candlePositions = litCandles.map((_, i) => {
    const angle = ((i - (total - 1) / 2) / Math.max(1, total - 1)) * Math.PI * 0.72;
    const radius = 0.52;
    return [Math.sin(angle) * radius, 0.96, Math.cos(angle) * radius * 0.65];
  });

  return (
    <Float speed={1.5} rotationIntensity={0.08} floatIntensity={0.32}>
      <group ref={cakeGroupRef} position={[0, -0.35, 0]}>
        {/* Pedestal plate */}
        <mesh position={[0, -0.38, 0]} receiveShadow>
          <cylinderGeometry args={[1.65, 1.45, 0.12, 48]} />
          <meshStandardMaterial color="#e8d4b4" metalness={0.45} roughness={0.28} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <cylinderGeometry args={[0.32, 0.56, 0.4, 32]} />
          <meshStandardMaterial color="#d8be98" metalness={0.45} roughness={0.32} />
        </mesh>

        {/* Bottom Cake Tier */}
        <mesh position={[0, -0.02, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.28, 1.32, 0.62, 48]} />
          <meshStandardMaterial color="#4a3175" roughness={0.42} metalness={0.08} />
        </mesh>
        {/* Bottom Tier Champagne Trim */}
        <mesh position={[0, -0.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.31, 0.04, 12, 48]} />
          <meshStandardMaterial color="#F8EACB" roughness={0.3} metalness={0.25} />
        </mesh>

        {/* Middle Cake Tier */}
        <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.96, 1.0, 0.52, 48]} />
          <meshStandardMaterial color="#8064B8" roughness={0.38} metalness={0.08} />
        </mesh>
        {/* Middle Tier Blush Trim */}
        <mesh position={[0, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.0, 0.036, 12, 48]} />
          <meshStandardMaterial color="#F5C9DD" roughness={0.3} />
        </mesh>

        {/* Top Frosting Crown */}
        <mesh position={[0, 0.88, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.74, 0.78, 0.28, 48]} />
          <meshStandardMaterial color="#D9B8F0" roughness={0.32} metalness={0.06} />
        </mesh>
        <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.74, 0.03, 12, 48]} />
          <meshStandardMaterial color="#F8EACB" roughness={0.25} />
        </mesh>

        {/* Candles */}
        {litCandles.map((isLit, idx) => (
          <Candle3D
            key={idx}
            index={idx}
            position={candlePositions[idx]}
            isLit={isLit}
            onExtinguish={onExtinguish}
          />
        ))}
      </group>
    </Float>
  );
}

export default function Cake3DScene({ litCandles, onExtinguish, allOut }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 1.35, 4.3], fov: 42 }}
      gl={{ alpha: true, antialias: true }}
      className="h-full w-full"
    >
      <ambientLight intensity={allOut ? 0.55 : 0.72} color="#d9b8f0" />
      <directionalLight position={[3, 5, 4]} intensity={1.15} color="#f8eacb" />
      <pointLight position={[-3, 2, 2]} intensity={0.75} color="#f5c9dd" />

      <CakeAssembly litCandles={litCandles} onExtinguish={onExtinguish} />

      <Sparkles
        count={allOut ? 65 : 36}
        scale={[4.2, 2.8, 3.2]}
        size={allOut ? 3.2 : 2.1}
        speed={0.35}
        color={allOut ? '#F8EACB' : '#D9B8F0'}
      />
    </Canvas>
  );
}
