import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, Sparkles, Stars } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Generates a soft procedural cosmic band texture for a planet sphere
 * without relying on external image files.
 */
function createPlanetTexture(primary, secondary) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, primary);
  grad.addColorStop(0.35, secondary);
  grad.addColorStop(0.65, primary);
  grad.addColorStop(1, secondary);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  // Subtle nebula bands
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(23,17,46,0.14)';
    const y = (i / 14) * 128;
    ctx.beginPath();
    ctx.ellipse(128, y, 140, 4 + (i % 3) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Planet3D({ planet, index, isSelected, hasSelection, onSelect }) {
  const groupRef = useRef();
  const sphereRef = useRef();
  const ringRef = useRef();
  const moonRef = useRef();
  const [hovered, setHovered] = useState(false);

  const texture = useMemo(
    () => createPlanetTexture(planet.colors.primary, planet.colors.secondary),
    [planet.colors.primary, planet.colors.secondary]
  );

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    document.body.style.cursor = hovered && !hasSelection ? 'pointer' : 'auto';
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, [hovered, hasSelection]);

  const targetPos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }, delta) => {
    if (!groupRef.current || !sphereRef.current) return;
    const t = clock.getElapsedTime() + index * 1.7;

    // Target position: selected planet glides gracefully toward the camera
    if (isSelected) {
      targetPos.set(-0.9, 0.08, 2.35);
    } else if (hasSelection) {
      targetPos.set(
        planet.position3D[0] * 1.35,
        planet.position3D[1] * 1.25,
        planet.position3D[2] - 3.2
      );
    } else {
      targetPos.set(
        planet.position3D[0],
        planet.position3D[1] + Math.sin(t * 0.85) * 0.14,
        planet.position3D[2]
      );
    }

    groupRef.current.position.lerp(targetPos, Math.min(1, delta * 3.8));

    const targetScale = isSelected
      ? 1.52
      : hasSelection
        ? 0.55
        : hovered
          ? 1.12
          : 1.0;

    groupRef.current.scale.lerp(
      new THREE.Vector3(targetScale, targetScale, targetScale),
      Math.min(1, delta * 4.5)
    );

    sphereRef.current.rotation.y += delta * (isSelected ? 0.28 : 0.16);
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.09;
    }
    if (moonRef.current) {
      moonRef.current.position.x = Math.cos(t * 1.15) * (planet.size3D + 0.48);
      moonRef.current.position.z = Math.sin(t * 1.15) * (planet.size3D + 0.48);
    }
  });

  const radius = planet.size3D;

  return (
    <group
      ref={groupRef}
      position={planet.position3D}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(planet);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {/* Core Planet Sphere */}
      <mesh ref={sphereRef}>
        <sphereGeometry args={[radius, 40, 40]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.38}
          metalness={0.14}
          emissive={planet.colors.secondary}
          emissiveIntensity={isSelected ? 0.34 : hovered ? 0.26 : 0.14}
        />
      </mesh>

      {/* Atmospheric Outer Glow Shell */}
      <mesh>
        <sphereGeometry args={[radius * 1.12, 32, 32]} />
        <meshBasicMaterial
          color={planet.colors.primary}
          transparent
          opacity={isSelected ? 0.18 : hovered ? 0.15 : 0.08}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Primary Tilted Orbital Ring */}
      <mesh
        ref={ringRef}
        rotation={[Math.PI * 0.38, index * 0.35, 0.22]}
      >
        <torusGeometry args={[radius * 1.52, 0.022, 16, 72]} />
        <meshBasicMaterial
          color={planet.colors.ring}
          transparent
          opacity={isSelected ? 0.85 : 0.62}
        />
      </mesh>

      {/* Second Ring on Chaos & Wish Planets */}
      {(planet.id === 'chaos' || planet.id === 'wish') && (
        <mesh rotation={[-Math.PI * 0.32, -0.4, 0.5]}>
          <torusGeometry args={[radius * 1.78, 0.014, 12, 72]} />
          <meshBasicMaterial
            color={planet.colors.primary}
            transparent
            opacity={0.4}
          />
        </mesh>
      )}

      {/* Orbiting Moonlet on Laugh & Forever Planets */}
      {(planet.id === 'laugh' || planet.id === 'forever') && (
        <mesh ref={moonRef} position={[radius + 0.48, 0.12, 0]}>
          <sphereGeometry args={[0.11, 16, 16]} />
          <meshStandardMaterial
            color="#F8EACB"
            emissive="#F8EACB"
            emissiveIntensity={0.45}
          />
        </mesh>
      )}

      {/* Floating Planet Title Label when browsing the galaxy */}
      {!hasSelection && (
        <Html
          position={[0, -(radius + 0.48), 0]}
          center
          distanceFactor={8}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full border border-[#D9B8F0]/30 bg-[#17112E]/75 px-3 py-1 text-center backdrop-blur-md">
            <span className="font-serif text-xs font-medium tracking-[0.14em] text-[#F8EACB]">
              {planet.name}
            </span>
          </div>
        </Html>
      )}
    </group>
  );
}

function GalaxyCameraRig({ hasSelection }) {
  const { camera } = useThree();
  const targetCam = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer }, delta) => {
    if (hasSelection) {
      targetCam.set(0, 0.08, 5.25);
    } else {
      targetCam.set(pointer.x * 0.55, pointer.y * 0.32 + 0.05, 7.2);
    }
    camera.position.lerp(targetCam, Math.min(1, delta * 3.2));
    camera.lookAt(0, 0, 0);
  });

  return null;
}

export default function MemoryGalaxy3DScene({
  planets,
  selectedPlanet,
  onSelectPlanet,
}) {
  const hasSelection = Boolean(selectedPlanet);

  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.05, 7.2], fov: 46 }}
      gl={{ alpha: true, antialias: true }}
      className="h-full w-full"
    >
      <GalaxyCameraRig hasSelection={hasSelection} />

      <ambientLight intensity={0.65} color="#d9b8f0" />
      <directionalLight position={[5, 4, 5]} intensity={1.3} color="#F8EACB" />
      <pointLight position={[-4, -2, 3]} intensity={1.1} color="#F5C9DD" />
      <pointLight position={[0, 3, -3]} intensity={0.9} color="#8064B8" />

      <Stars
        radius={45}
        depth={30}
        count={900}
        factor={2.6}
        saturation={0.25}
        fade
        speed={0.4}
      />

      <Sparkles
        count={hasSelection ? 90 : 60}
        scale={[12, 7, 6]}
        size={2.4}
        speed={0.28}
        color={selectedPlanet ? selectedPlanet.colors.primary : '#D9B8F0'}
      />

      {planets.map((planet, index) => (
        <Planet3D
          key={planet.id}
          planet={planet}
          index={index}
          isSelected={selectedPlanet?.id === planet.id}
          hasSelection={hasSelection}
          onSelect={onSelectPlanet}
        />
      ))}
    </Canvas>
  );
}
