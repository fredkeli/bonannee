import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { useMuseum } from '../../context/MuseumContext';

/** Warm floating golden dust motes drifting across the entire museum. */
const GoldenDustParticles: React.FC<{ count: number }> = ({ count }) => {
  const ref = useRef<THREE.Points>(null);
  const dustTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    g.addColorStop(0, 'rgba(255,250,235,1)');
    g.addColorStop(0.35, 'rgba(246,225,180,0.65)');
    g.addColorStop(1, 'rgba(246,225,180,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }, []);

  const [positions, speeds] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 46;
      pos[i * 3 + 1] = 0.6 + Math.random() * 7.8;
      pos[i * 3 + 2] = -52 + Math.random() * 74;
      spd[i] = 0.25 + Math.random() * 0.45;
    }
    return [pos, spd];
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.elapsedTime;
    const attr = ref.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const y = attr.getY(i);
      const nextY = y + Math.sin(t * speeds[i] + i) * 0.0025 + 0.0012;
      attr.setY(i, nextY > 8.6 ? 0.6 : nextY);
      attr.setX(i, attr.getX(i) + Math.cos(t * 0.22 + i * 1.3) * 0.0015);
    }
    attr.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.26}
        map={dustTex}
        color="#F6E1B4"
        transparent
        opacity={0.75}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

/** Subtle floating luminous heart accents placed in intimate zones of the museum. */
const FloatingHearts: React.FC = () => {
  const spots: [number, number, number][] = useMemo(
    () => [
      [0, 2.7, 5.2], // Above the Book
      [14.2, 2.5, -9.5], // Love Letter room
      [-14.2, 2.6, -24.5], // Promise room
      [14.0, 4.4, -24.5], // Wishing tree
      [0, 4.8, -40.5], // New Year hall
      [-15.5, 2.9, 5.8], // Salle 1
      [15.5, 2.9, 5.8], // Salle 2
    ],
    []
  );

  const heartShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.14);
    s.bezierCurveTo(0.18, -0.02, 0.22, 0.14, 0.1, 0.18);
    s.bezierCurveTo(0.03, 0.2, 0, 0.14, 0, 0.1);
    s.bezierCurveTo(0, 0.14, -0.03, 0.2, -0.1, 0.18);
    s.bezierCurveTo(-0.22, 0.14, -0.18, -0.02, 0, -0.14);
    return s;
  }, []);

  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      child.position.y = spots[i][1] + Math.sin(t * 0.9 + i * 1.4) * 0.22;
      child.rotation.y = Math.sin(t * 0.45 + i) * 0.5;
    });
  });

  return (
    <group ref={groupRef}>
      {spots.map((pos, i) => (
        <mesh key={i} position={pos} scale={0.75}>
          <shapeGeometry args={[heartShape]} />
          <meshStandardMaterial
            color="#F2CFC8"
            emissive="#E8A9A0"
            emissiveIntensity={1.6}
            side={THREE.DoubleSide}
            transparent
            opacity={0.78}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
};

export const Atmosphere: React.FC = () => {
  const { celebrationActive, currentRoom, qualityTier } = useMuseum();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const dirRef = useRef<THREE.DirectionalLight>(null);
  const fogRef = useRef<THREE.Fog>(null);

  const isDarkRoom = currentRoom === 'wishing' || currentRoom === 'newyear';
  const shadowSize = qualityTier === 'high' ? 2048 : qualityTier === 'balanced' ? 1024 : 512;
  const dustCount = qualityTier === 'high' ? 280 : qualityTier === 'balanced' ? 170 : 90;

  useFrame((_, delta) => {
    const k = Math.min(delta * 2.2, 0.08);
    const targetAmbient = celebrationActive ? 0.18 : isDarkRoom ? 0.34 : 0.62;
    const targetHemi = celebrationActive ? 0.22 : isDarkRoom ? 0.38 : 0.72;
    const targetDir = celebrationActive ? 0.25 : isDarkRoom ? 0.45 : 1.05;

    if (ambientRef.current) ambientRef.current.intensity = THREE.MathUtils.lerp(ambientRef.current.intensity, targetAmbient, k);
    if (hemiRef.current) hemiRef.current.intensity = THREE.MathUtils.lerp(hemiRef.current.intensity, targetHemi, k);
    if (dirRef.current) dirRef.current.intensity = THREE.MathUtils.lerp(dirRef.current.intensity, targetDir, k);
    if (fogRef.current) {
      const targetColor = new THREE.Color(
        celebrationActive ? '#12101C' : isDarkRoom ? '#241F2E' : '#F3EBDE'
      );
      fogRef.current.color.lerp(targetColor, k);
    }
  });

  return (
    <>
      <color attach="background" args={[celebrationActive ? '#110F1B' : isDarkRoom ? '#1F1B29' : '#ECE3D3']} />
      <fog ref={fogRef} attach="fog" args={['#F3EBDE', 28, 82]} />

      {/* Procedural HDR-like environment for crisp champagne gold & marble reflections */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#FFF6E5" scale={[24, 14, 1]} position={[0, 10, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#FFE4C2" scale={[18, 8, 1]} position={[-14, 5, 0]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.6} color="#F7E4DC" scale={[18, 8, 1]} position={[14, 5, 0]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="ring" intensity={2.0} color="#E6C68A" scale={10} position={[0, 6, -15]} />
      </Environment>

      {/* Main lighting rig */}
      <ambientLight ref={ambientRef} intensity={0.62} color="#FFF5E4" />
      <hemisphereLight ref={hemiRef} args={['#FFF8EE', '#D8C3A5', 0.72]} />
      <directionalLight
        ref={dirRef}
        position={[14, 24, 18]}
        intensity={1.05}
        color="#FFF0D4"
        castShadow={qualityTier !== 'eco'}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-28}
        shadow-camera-right={28}
        shadow-camera-top={32}
        shadow-camera-bottom={-40}
        shadow-bias={-0.0004}
      />

      {/* Curated warm gallery accent point lights (kept disciplined for 60 FPS everywhere!) */}
      <pointLight position={[0, 5.5, 5.5]} intensity={14} distance={20} decay={2} color="#FFE8C2" />
      <pointLight position={[-15.5, 5.5, 5.8]} intensity={16} distance={22} decay={2} color="#FFEBCE" />
      <pointLight position={[15.5, 5.5, 5.8]} intensity={16} distance={22} decay={2} color="#FFEBCE" />
      <pointLight position={[0, 5.4, -9.5]} intensity={14} distance={18} decay={2} color="#FFE7C4" />
      <pointLight position={[-14.5, 5.2, -9.5]} intensity={13} distance={17} decay={2} color="#FBE3D8" />
      <pointLight position={[14.2, 2.8, -9.5]} intensity={12} distance={14} decay={2} color="#FFC77A" />
      <pointLight position={[0, 5.4, -24.5]} intensity={14} distance={18} decay={2} color="#FFE6C2" />
      <pointLight position={[-14.2, 4.8, -24.5]} intensity={14} distance={16} decay={2} color="#F6DDD6" />
      <pointLight position={[14.0, 5.0, -24.5]} intensity={14} distance={18} decay={2} color="#D8C2F0" />
      <pointLight position={[0, 7.6, -42.5]} intensity={celebrationActive ? 10 : 24} distance={34} decay={2} color="#FFDCA0" />

      <GoldenDustParticles count={dustCount} />
      <FloatingHearts />
    </>
  );
};
