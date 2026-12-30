import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useMuseum } from '../../context/MuseumContext';
import { museumAudio } from '../../utils/audio';

/** Giant Canvas-rendered live Countdown Display Screen in Chapter 2027. */
const LiveCountdownScreen: React.FC<{ targetIsoDate: string; subtitle: string; celebrating: boolean }> = ({
  targetIsoDate,
  subtitle,
  celebrating,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texture = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 460;
    canvasRef.current = c;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);

  useEffect(() => {
    const draw = () => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#12101A';
      ctx.fillRect(0, 0, 1024, 460);

      // Luxurious double gold border
      ctx.strokeStyle = '#D4B483';
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, 988, 424);
      ctx.strokeStyle = 'rgba(212,180,131,0.38)';
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, 960, 396);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#D4B483';
      ctx.font = '500 28px "Cinzel", Georgia, serif';
      ctx.fillText('CHAPTER 2027  —  A NEW BEGINNING', 512, 100);

      const now = Date.now();
      const target = new Date(targetIsoDate).getTime();
      const diff = Math.max(0, target - now);

      if (celebrating || diff <= 0) {
        ctx.fillStyle = '#FFF4DC';
        ctx.font = '600 92px "Cinzel", Georgia, serif';
        ctx.fillText('HAPPY 2027', 512, 248);
        ctx.fillStyle = '#E8C6BE';
        ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(subtitle, 512, 336);
      } else {
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff % 86400000) / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        const pad = (n: number) => String(n).padStart(2, '0');

        const labels = [
          [pad(days), 'JOURS'],
          [pad(hours), 'HEURES'],
          [pad(mins), 'MINUTES'],
          [pad(secs), 'SECONDES'],
        ];
        labels.forEach(([val, lab], i) => {
          const cx = 192 + i * 214;
          ctx.fillStyle = '#FFF5DF';
          ctx.font = '600 78px "Cinzel", Georgia, serif';
          ctx.fillText(val, cx, 248);
          ctx.fillStyle = '#C9A46B';
          ctx.font = '400 20px "Inter", sans-serif';
          ctx.fillText(lab, cx, 294);
          if (i < 3) {
            ctx.fillStyle = 'rgba(212,180,131,0.55)';
            ctx.font = '400 58px "Cinzel", serif';
            ctx.fillText(':', cx + 107, 240);
          }
        });
        ctx.fillStyle = '#E6D6BC';
        ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(subtitle, 512, 378);
      }

      texture.needsUpdate = true;
    };

    draw();
    const timer = window.setInterval(draw, 1000);
    return () => window.clearInterval(timer);
  }, [targetIsoDate, subtitle, celebrating, texture]);

  return (
    <group position={[0, 4.9, -53.55]}>
      <mesh position={[0, 0, -0.08]}>
        <boxGeometry args={[12.8, 5.9, 0.16]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.86} roughness={0.28} />
      </mesh>
      <mesh>
        <planeGeometry args={[12.2, 5.4]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#FFF1D6"
          emissiveIntensity={0.85}
          roughness={0.28}
        />
      </mesh>
    </group>
  );
};

/** Ornate Grand Museum Clock above the countdown screen with ticking brass hands. */
const GrandClock: React.FC = () => {
  const hourRef = useRef<THREE.Mesh>(null);
  const minRef = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const d = new Date();
    const secs = d.getSeconds() + d.getMilliseconds() / 1000;
    const mins = d.getMinutes() + secs / 60;
    const hrs = (d.getHours() % 12) + mins / 60;
    if (minRef.current) minRef.current.rotation.z = -(mins / 60) * Math.PI * 2;
    if (hourRef.current) hourRef.current.rotation.z = -(hrs / 12) * Math.PI * 2;
  });

  return (
    <group position={[0, 9.15, -53.45]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.45, 1.45, 0.16, 40]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.9} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0, 0.09]}>
        <circleGeometry args={[1.28, 40]} />
        <meshStandardMaterial color="#FBF5E8" emissive="#FFEAD0" emissiveIntensity={0.25} roughness={0.5} />
      </mesh>
      {/* 12 hour markers */}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.sin(a) * 1.04, Math.cos(a) * 1.04, 0.11]} rotation={[0, 0, -a]}>
            <boxGeometry args={[i % 3 === 0 ? 0.08 : 0.04, i % 3 === 0 ? 0.2 : 0.12, 0.02]} />
            <meshStandardMaterial color="#2C221B" />
          </mesh>
        );
      })}
      {/* Hour hand */}
      <mesh ref={hourRef} position={[0, 0, 0.13]}>
        <boxGeometry args={[0.075, 0.72, 0.02]} />
        <meshStandardMaterial color="#2C221B" />
      </mesh>
      {/* Minute hand */}
      <mesh ref={minRef} position={[0, 0, 0.145]}>
        <boxGeometry args={[0.045, 1.02, 0.02]} />
        <meshStandardMaterial color="#9A7843" />
      </mesh>
      <mesh position={[0, 0, 0.16]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.9} roughness={0.2} />
      </mesh>
    </group>
  );
};

/** Soft glowing radial spark texture so particles render as luminous bokeh orbs instead of squares. */
function createGlowSpriteTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,244,218,0.85)');
  g.addColorStop(0.65, 'rgba(255,220,160,0.22)');
  g.addColorStop(1, 'rgba(255,220,160,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.needsUpdate = true;
  return t;
}

/** Towering Champagne-Gold Illuminated New Year Tree. */
const GoldenNewYearTree: React.FC<{ position?: [number, number, number]; scale?: number }> = ({
  position = [-7.2, 0, -47.2],
  scale = 1,
}) => {
  const starRef = useRef<THREE.Mesh>(null);
  const bulbs = useMemo(() => {
    const arr: { pos: [number, number, number]; col: string }[] = [];
    const colors = ['#FFE9AE', '#F2B8B0', '#FFF6E0', '#E2BD75'];
    for (let i = 0; i < 64; i++) {
      const t = i / 64;
      const y = 0.85 + t * 5.85;
      const r = (1 - t) * 2.45 + 0.14;
      const a = t * Math.PI * 16;
      arr.push({
        pos: [Math.cos(a) * r, y, Math.sin(a) * r],
        col: colors[i % colors.length],
      });
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (starRef.current) {
      starRef.current.rotation.y = clock.elapsedTime * 0.9;
      starRef.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 3) * 0.08);
    }
  });

  return (
    <group position={position} scale={scale}>
      {/* Circular champagne dais */}
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <cylinderGeometry args={[3.1, 3.3, 0.28, 36]} />
        <meshStandardMaterial color="#25202E" roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.29, 0]}>
        <torusGeometry args={[3.12, 0.06, 10, 48]} />
        <meshStandardMaterial color="#D4B483" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Tiered evergreen foliage */}
      {[
        [1.9, 2.75, 2.6],
        [3.3, 2.25, 2.3],
        [4.65, 1.72, 2.0],
        [5.8, 1.15, 1.6],
      ].map(([y, r, h], i) => (
        <mesh key={i} position={[0, y, 0]} castShadow>
          <coneGeometry args={[r, h, 20]} />
          <meshStandardMaterial color="#1F302A" roughness={0.78} metalness={0.08} />
        </mesh>
      ))}

      {/* Shimmering garland fairy bulbs & blush/gold baubles */}
      {bulbs.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <sphereGeometry args={[i % 3 === 0 ? 0.11 : 0.075, 10, 10]} />
          <meshStandardMaterial
            color={b.col}
            emissive={b.col}
            emissiveIntensity={i % 2 === 0 ? 2.6 : 1.5}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Radiant Top Star */}
      <mesh ref={starRef} position={[0, 7.05, 0]}>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color="#FFF7DE"
          emissive="#FFD470"
          emissiveIntensity={3.6}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
};

/** Multi-burst 3D virtual fireworks engine for the New Year finale! */
const Fireworks3D: React.FC<{ active: boolean }> = ({ active }) => {
  const MAX_PARTICLES = 600;
  const pointsRef = useRef<THREE.Points>(null);
  const sparkTex = useMemo(() => createGlowSpriteTexture(), []);

  const state = useMemo(() => {
    const positions = new Float32Array(MAX_PARTICLES * 3);
    const velocities = new Float32Array(MAX_PARTICLES * 3);
    const colors = new Float32Array(MAX_PARTICLES * 3);
    const ages = new Float32Array(MAX_PARTICLES).fill(99);
    return { positions, velocities, colors, ages, timer: 0, cursor: 0 };
  }, []);

  const palettes = useMemo(
    () => [
      new THREE.Color('#FFD984'),
      new THREE.Color('#FFF4D6'),
      new THREE.Color('#E8B4B0'),
      new THREE.Color('#D4B483'),
      new THREE.Color('#BBD4FF'),
    ],
    []
  );

  const spawnBurst = () => {
    const cx = (Math.random() - 0.5) * 16;
    const cy = 5.4 + Math.random() * 4.2;
    const cz = -44 - Math.random() * 7;
    const baseCol = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 90;

    for (let i = 0; i < count; i++) {
      const idx = (state.cursor + i) % MAX_PARTICLES;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 1.6 + Math.random() * 3.8;

      state.positions[idx * 3] = cx;
      state.positions[idx * 3 + 1] = cy;
      state.positions[idx * 3 + 2] = cz;

      state.velocities[idx * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      state.velocities[idx * 3 + 1] = Math.cos(phi) * speed + 1.0;
      state.velocities[idx * 3 + 2] = Math.sin(phi) * Math.sin(theta) * speed;

      state.colors[idx * 3] = baseCol.r;
      state.colors[idx * 3 + 1] = baseCol.g;
      state.colors[idx * 3 + 2] = baseCol.b;
      state.ages[idx] = 0;
    }
    state.cursor = (state.cursor + count) % MAX_PARTICLES;
    museumAudio.playFireworkBurst();
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    if (!pointsRef.current) return;

    if (active) {
      state.timer -= dt;
      if (state.timer <= 0) {
        spawnBurst();
        state.timer = 0.75 + Math.random() * 0.55;
      }
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      if (state.ages[i] < 2.8) {
        state.ages[i] += dt;
        state.velocities[i * 3 + 1] -= 2.4 * dt; // gentle gravity
        state.velocities[i * 3] *= 0.985;
        state.velocities[i * 3 + 2] *= 0.985;
        state.positions[i * 3] += state.velocities[i * 3] * dt;
        state.positions[i * 3 + 1] += state.velocities[i * 3 + 1] * dt;
        state.positions[i * 3 + 2] += state.velocities[i * 3 + 2] * dt;
      } else {
        state.positions[i * 3 + 1] = -999;
      }
    }

    (pointsRef.current.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    (pointsRef.current.geometry.attributes.color as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={MAX_PARTICLES} array={state.positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={MAX_PARTICLES} array={state.colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={0.55}
        map={sparkTex}
        vertexColors
        transparent
        opacity={0.98}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

export const NewYearHall: React.FC = () => {
  const { config, celebrationActive, triggerCelebration, setHoveredLabel } = useMuseum();
  const [hovered, setHovered] = useState(false);

  // Twinkling hanging starbursts
  const stars = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        pos: [
          ((i * 7) % 21) - 10,
          7.6 + ((i * 5) % 4) * 0.65,
          -34.5 - ((i * 11) % 17),
        ] as [number, number, number],
        scale: 0.14 + (i % 3) * 0.06,
      })),
    []
  );

  return (
    <group name="new-year-hall">
      {/* Framing twin festive trees flanking the unobstructed center countdown screen & clock */}
      <GoldenNewYearTree position={[-7.2, 0, -47.2]} scale={1.0} />
      <GoldenNewYearTree position={[7.2, 0, -47.2]} scale={0.78} />
      <LiveCountdownScreen
        targetIsoDate={config.newYear.targetIsoDate}
        subtitle={config.newYear.subtitle}
        celebrating={celebrationActive}
      />
      <GrandClock />

      {/* Hanging sparkling golden orbs */}
      {stars.map((s, i) => (
        <mesh key={i} position={s.pos}>
          <sphereGeometry args={[s.scale * 0.58, 10, 10]} />
          <meshStandardMaterial
            color="#FFF4D6"
            emissive="#F5CE82"
            emissiveIntensity={celebrationActive ? 2.4 : 1.5}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Interactive "OPEN OUR NEW CHAPTER" golden pedestal */}
      <group
        position={[0, 0, -38.8]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          triggerCelebration();
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel(config.newYear.buttonLabel);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.54, 1.1, 20]} />
          <meshStandardMaterial color="#2A2430" roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.14, 0]}>
          <cylinderGeometry args={[0.5, 0.45, 0.08, 24]} />
          <meshStandardMaterial color="#D4B483" metalness={0.88} roughness={0.22} />
        </mesh>
        <mesh position={[0, 1.24, 0]}>
          <sphereGeometry args={[0.24, 18, 16]} />
          <meshStandardMaterial
            color="#FFF2D1"
            emissive="#FFC96B"
            emissiveIntensity={hovered || celebrationActive ? 3.6 : 2.1}
            toneMapped={false}
          />
        </mesh>
      </group>

      <Fireworks3D active={celebrationActive} />
    </group>
  );
};
