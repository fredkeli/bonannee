import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  getMarbleFloorTexture,
  getPlasterWallTexture,
  getWoodTexture,
  getRoomSignTexture,
  getNightWindowTexture,
} from '../../utils/textures';
import { NEWYEAR_WALL_HEIGHT, WALL_HEIGHT, WALL_THICKNESS } from '../../data/rooms';
import { useMuseum } from '../../context/MuseumContext';

interface WallSegmentProps {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  height?: number;
  color?: string;
  tint?: string;
  thickness?: number;
  darkTrim?: boolean;
}

/** Architectural wall with plaster finish, baseboard, wainscot dado rail, and crown molding. */
const WallSegment: React.FC<WallSegmentProps> = ({
  x1,
  z1,
  x2,
  z2,
  height = WALL_HEIGHT,
  color = '#F3ECE0',
  tint = '#F2EADE',
  thickness = WALL_THICKNESS,
  darkTrim = false,
}) => {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const angle = Math.atan2(dx, dz) - Math.PI / 2;
  const plasterTex = useMemo(() => getPlasterWallTexture(tint), [tint]);

  if (length < 0.05) return null;

  return (
    <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
      {/* Main plaster wall */}
      <mesh position={[0, height / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[length, height, thickness]} />
        <meshStandardMaterial
          map={plasterTex}
          color={color}
          roughness={0.86}
          metalness={0.02}
        />
      </mesh>
      {/* Ivory/Gold Baseboard */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <boxGeometry args={[length + 0.02, 0.32, thickness + 0.08]} />
        <meshStandardMaterial color={darkTrim ? '#3A302B' : '#E8DFCF'} roughness={0.52} metalness={0.08} />
      </mesh>
      {/* Hairline champagne wainscot rail */}
      <mesh position={[0, 1.15, 0]}>
        <boxGeometry args={[length + 0.01, 0.07, thickness + 0.09]} />
        <meshStandardMaterial color="#C9A46B" roughness={0.32} metalness={0.78} />
      </mesh>
      {/* Lower wainscot subtly toned panel */}
      <mesh position={[0, 0.72, 0]}>
        <boxGeometry args={[length - 0.02, 0.78, thickness + 0.03]} />
        <meshStandardMaterial color={darkTrim ? '#2A2322' : '#ECE3D4'} roughness={0.82} />
      </mesh>
      {/* Crown cornice molding */}
      <mesh position={[0, height - 0.16, 0]}>
        <boxGeometry args={[length + 0.04, 0.32, thickness + 0.18]} />
        <meshStandardMaterial color={darkTrim ? '#C9A46B' : '#EFE7D8'} roughness={0.45} metalness={darkTrim ? 0.65 : 0.08} />
      </mesh>
    </group>
  );
};

/** Fluted European museum column with square marble plinth and gold capital ring. */
const Column: React.FC<{ position: [number, number, number]; height?: number; radius?: number; dark?: boolean }> = ({
  position,
  height = WALL_HEIGHT,
  radius = 0.32,
  dark = false,
}) => (
  <group position={position}>
    {/* Plinth base */}
    <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
      <boxGeometry args={[radius * 2.8, 0.44, radius * 2.8]} />
      <meshStandardMaterial color={dark ? '#2D2522' : '#EFE7D8'} roughness={0.35} metalness={0.12} />
    </mesh>
    {/* Gold collar base */}
    <mesh position={[0, 0.48, 0]}>
      <cylinderGeometry args={[radius * 1.18, radius * 1.24, 0.1, 20]} />
      <meshStandardMaterial color="#C9A46B" roughness={0.28} metalness={0.85} />
    </mesh>
    {/* Fluted shaft */}
    <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[radius * 0.94, radius * 1.04, height - 1.0, 20]} />
      <meshStandardMaterial color={dark ? '#382E29' : '#F4EDE0'} roughness={0.42} metalness={0.05} />
    </mesh>
    {/* Gold capital collar */}
    <mesh position={[0, height - 0.52, 0]}>
      <cylinderGeometry args={[radius * 1.22, radius * 1.02, 0.14, 20]} />
      <meshStandardMaterial color="#C9A46B" roughness={0.28} metalness={0.85} />
    </mesh>
    {/* Capital block */}
    <mesh position={[0, height - 0.22, 0]}>
      <boxGeometry args={[radius * 2.85, 0.42, radius * 2.85]} />
      <meshStandardMaterial color={dark ? '#2D2522' : '#EFE7D8'} roughness={0.4} metalness={0.1} />
    </mesh>
  </group>
);

/** Decorative archway header bridging across a doorway opening with gold trim & optional sign. */
const ArchwayHeader: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  width: number;
  wallHeight?: number;
  openHeight?: number;
  signTitle?: string;
  signSubtitle?: string;
  darkSign?: boolean;
}> = ({
  position,
  rotationY = 0,
  width,
  wallHeight = WALL_HEIGHT,
  openHeight = 4.6,
  signTitle,
  signSubtitle,
  darkSign = false,
}) => {
  const lintelH = wallHeight - openHeight;
  const signTex = useMemo(
    () => (signTitle ? getRoomSignTexture(signTitle, signSubtitle, darkSign) : null),
    [signTitle, signSubtitle, darkSign]
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Lintel wall above archway */}
      <mesh position={[0, openHeight + lintelH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 0.3, lintelH, WALL_THICKNESS + 0.04]} />
        <meshStandardMaterial color={darkSign ? '#231E22' : '#F3ECE0'} roughness={0.84} />
      </mesh>
      {/* Champagne gold architrave bar */}
      <mesh position={[0, openHeight, 0]}>
        <boxGeometry args={[width + 0.45, 0.2, WALL_THICKNESS + 0.22]} />
        <meshStandardMaterial color="#C9A46B" roughness={0.28} metalness={0.82} />
      </mesh>
      {/* Left & right gold pilasters */}
      <mesh position={[-width / 2 - 0.14, openHeight / 2, 0]}>
        <boxGeometry args={[0.26, openHeight, WALL_THICKNESS + 0.18]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.5} />
      </mesh>
      <mesh position={[width / 2 + 0.14, openHeight / 2, 0]}>
        <boxGeometry args={[0.26, openHeight, WALL_THICKNESS + 0.18]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.5} />
      </mesh>
      {/* Optional double-sided museum signage plaque */}
      {signTex && (
        <>
          <mesh position={[0, openHeight + 0.92, WALL_THICKNESS / 2 + 0.06]}>
            <planeGeometry args={[Math.min(width * 0.88, 4.4), 1.02]} />
            <meshStandardMaterial map={signTex} roughness={0.42} metalness={0.08} />
          </mesh>
          <mesh position={[0, openHeight + 0.92, -WALL_THICKNESS / 2 - 0.06]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[Math.min(width * 0.88, 4.4), 1.02]} />
            <meshStandardMaterial map={signTex} roughness={0.42} metalness={0.08} />
          </mesh>
        </>
      )}
    </group>
  );
};

/** Elegant blush-rose & ivory floral urn decoration. */
const FloralUrn: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => (
  <group position={position} scale={scale}>
    {/* Marble pedestal */}
    <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.28, 0.34, 0.84, 16]} />
      <meshStandardMaterial color="#F2EBDF" roughness={0.32} />
    </mesh>
    {/* Gold rim */}
    <mesh position={[0, 0.86, 0]}>
      <cylinderGeometry args={[0.31, 0.29, 0.06, 16]} />
      <meshStandardMaterial color="#C9A46B" roughness={0.25} metalness={0.85} />
    </mesh>
    {/* Brass urn */}
    <mesh position={[0, 1.08, 0]} castShadow>
      <cylinderGeometry args={[0.24, 0.14, 0.4, 16]} />
      <meshStandardMaterial color="#D4B483" roughness={0.26} metalness={0.78} />
    </mesh>
    {/* Floral dome (blush, ivory, sage leaves) */}
    <mesh position={[0, 1.4, 0]}>
      <sphereGeometry args={[0.32, 14, 12]} />
      <meshStandardMaterial color="#E6C3BE" roughness={0.85} />
    </mesh>
    {[
      [0.2, 1.46, 0.14, '#FDF6EC', 0.14],
      [-0.18, 1.44, 0.16, '#E2B4AF', 0.13],
      [0.05, 1.56, -0.15, '#F9EFE6', 0.15],
      [-0.16, 1.38, -0.18, '#D9A7A2', 0.12],
      [0.24, 1.32, -0.06, '#8F9D82', 0.11],
      [-0.24, 1.34, 0.04, '#8F9D82', 0.11],
    ].map(([x, y, z, col, r], i) => (
      <mesh key={i} position={[x as number, y as number, z as number]}>
        <sphereGeometry args={[r as number, 10, 10]} />
        <meshStandardMaterial color={col as string} roughness={0.88} />
      </mesh>
    ))}
  </group>
);

/** Luxury European chandelier with warm glowing candle orbs. */
const Chandelier: React.FC<{ position: [number, number, number]; scale?: number }> = ({ position, scale = 1 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.12) * 0.04;
    }
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      {/* Suspension rod */}
      <mesh position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 2.2, 8]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Main golden ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.05, 0.04, 10, 32]} />
        <meshStandardMaterial color="#D4B483" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Inner tier ring */}
      <mesh position={[0, -0.35, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.58, 0.03, 10, 24]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Glowing warm bulbs */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a) * 1.05, 0.09, Math.sin(a) * 1.05]}>
            <sphereGeometry args={[0.085, 10, 10]} />
            <meshStandardMaterial
              color="#FFF6DC"
              emissive="#FFDCA0"
              emissiveIntensity={2.2}
              toneMapped={false}
            />
          </mesh>
        );
      })}
      {/* Center crystal drop */}
      <mesh position={[0, -0.58, 0]}>
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color="#FFF6E6" emissive="#F8DC9F" emissiveIntensity={1.6} roughness={0.05} metalness={0.2} />
      </mesh>
    </group>
  );
};

/** Plush museum bench with walnut base and champagne-gold feet. */
const MuseumBench: React.FC<{ position: [number, number, number]; rotationY?: number }> = ({
  position,
  rotationY = 0,
}) => {
  const woodTex = useMemo(() => getWoodTexture(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Cushion */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.16, 0.78]} />
        <meshStandardMaterial color="#E6DDD0" roughness={0.88} />
      </mesh>
      {/* Walnut frame */}
      <mesh position={[0, 0.39, 0]} castShadow>
        <boxGeometry args={[2.46, 0.12, 0.68]} />
        <meshStandardMaterial map={woodTex} roughness={0.48} />
      </mesh>
      {/* Four slender gold legs */}
      {[
        [-1.08, 0.17, -0.24],
        [1.08, 0.17, -0.24],
        [-1.08, 0.17, 0.24],
        [1.08, 0.17, 0.24],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.025, 0.34, 8]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.86} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
};

/** Monumental European double doors at z = 13 that swing smoothly open on entry. */
const MonumentalDoors: React.FC = () => {
  const { phase } = useMuseum();
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const woodTex = useMemo(() => getWoodTexture(), []);
  const openProgress = useRef(0);

  useFrame((_, delta) => {
    const target = phase === 'welcome' ? 0 : 1;
    openProgress.current = THREE.MathUtils.lerp(openProgress.current, target, Math.min(delta * 1.15, 0.08));
    const swing = openProgress.current * (Math.PI * 0.52);
    if (leftDoorRef.current) leftDoorRef.current.rotation.y = -swing;
    if (rightDoorRef.current) rightDoorRef.current.rotation.y = swing;
  });

  const doorPanel = (side: -1 | 1) => (
    <group position={[side * 1.15, 2.35, 0]}>
      {/* Main door slab */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2.28, 4.7, 0.18]} />
        <meshStandardMaterial map={woodTex} color="#785B45" roughness={0.42} metalness={0.08} />
      </mesh>
      {/* Recessed ivory-gold decorative molding panels */}
      {[1.15, -1.05].map((py, i) => (
        <mesh key={i} position={[0, py, 0]}>
          <boxGeometry args={[1.65, 1.68, 0.22]} />
          <meshStandardMaterial color="#EAE0CE" roughness={0.46} metalness={0.1} />
        </mesh>
      ))}
      {[1.15, -1.05].map((py, i) => (
        <mesh key={`g-${i}`} position={[0, py, 0]}>
          <boxGeometry args={[1.76, 1.8, 0.2]} />
          <meshStandardMaterial color="#C9A46B" roughness={0.28} metalness={0.82} />
        </mesh>
      ))}
      {/* Long brass handle bar */}
      <mesh position={[side * 0.86, -0.05, 0.17]}>
        <cylinderGeometry args={[0.04, 0.04, 1.05, 12]} />
        <meshStandardMaterial color="#E2C184" roughness={0.2} metalness={0.92} />
      </mesh>
      <mesh position={[side * 0.86, -0.05, -0.17]}>
        <cylinderGeometry args={[0.04, 0.04, 1.05, 12]} />
        <meshStandardMaterial color="#E2C184" roughness={0.2} metalness={0.92} />
      </mesh>
    </group>
  );

  return (
    <group position={[0, 0, 13]}>
      {/* Left door leaf hinged at x = -2.3 */}
      <group ref={leftDoorRef} position={[-2.3, 0, 0]}>
        {doorPanel(1)}
      </group>
      {/* Right door leaf hinged at x = +2.3 */}
      <group ref={rightDoorRef} position={[2.3, 0, 0]}>
        {doorPanel(-1)}
      </group>
    </group>
  );
};

export const MuseumArchitecture: React.FC = () => {
  const { map: marbleMap, roughnessMap: marbleRough } = useMemo(() => getMarbleFloorTexture(), []);
  const nightWinTex = useMemo(() => getNightWindowTexture(), []);

  return (
    <group name="museum-architecture">
      {/* ══ CONTINUOUS VEINED MARBLE FLOOR ══ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -14.5]} receiveShadow>
        <planeGeometry args={[56, 84]} />
        <meshPhysicalMaterial
          map={marbleMap}
          roughnessMap={marbleRough}
          roughness={0.22}
          metalness={0.04}
          clearcoat={0.62}
          clearcoatRoughness={0.18}
          envMapIntensity={0.95}
        />
      </mesh>

      {/* Subtle blush-champagne central runner carpet from foyer through Salle 4 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -10.5]} receiveShadow>
        <planeGeometry args={[3.4, 48]} />
        <meshStandardMaterial color="#EADAD2" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.72, 0.014, -10.5]}>
        <planeGeometry args={[0.1, 48]} />
        <meshStandardMaterial color="#C9A46B" roughness={0.35} metalness={0.78} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.72, 0.014, -10.5]}>
        <planeGeometry args={[0.1, 48]} />
        <meshStandardMaterial color="#C9A46B" roughness={0.35} metalness={0.78} />
      </mesh>

      {/* ══ EXTERIOR ENTRANCE PORTICO (FOYER) ══ */}
      <Column position={[-4.6, 0, 18.2]} height={WALL_HEIGHT} radius={0.42} />
      <Column position={[4.6, 0, 18.2]} height={WALL_HEIGHT} radius={0.42} />
      <Column position={[-4.6, 0, 22.8]} height={WALL_HEIGHT} radius={0.42} />
      <Column position={[4.6, 0, 22.8]} height={WALL_HEIGHT} radius={0.42} />
      {/* Portico canopy roof */}
      <mesh position={[0, WALL_HEIGHT + 0.25, 18.8]} castShadow receiveShadow>
        <boxGeometry args={[14.5, 0.5, 12.2]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.72} />
      </mesh>
      <mesh position={[0, WALL_HEIGHT - 0.02, 24.8]}>
        <boxGeometry args={[14.7, 0.28, 0.35]} />
        <meshStandardMaterial color="#C9A46B" roughness={0.28} metalness={0.82} />
      </mesh>
      {/* Facade golden glowing wall sconces flanking the grand doors */}
      {[-3.4, 3.4].map((x) => (
        <group key={`sconce-${x}`} position={[x, 2.95, 13.38]}>
          <mesh>
            <boxGeometry args={[0.24, 0.56, 0.16]} />
            <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.05, 0.16]}>
            <sphereGeometry args={[0.2, 12, 12]} />
            <meshStandardMaterial color="#FFF6E2" emissive="#FFDA9E" emissiveIntensity={2.0} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* Grand double doors & facade wall at z = 13 */}
      <WallSegment x1={-7} z1={13} x2={-2.3} z2={13} />
      <WallSegment x1={2.3} z1={13} x2={7} z2={13} />
      <ArchwayHeader
        position={[0, 0, 13]}
        width={4.6}
        openHeight={4.7}
        signTitle="THE MUSEUM OF US"
        signSubtitle="A journey through our memories"
      />
      <MonumentalDoors />
      <FloralUrn position={[-4.2, 0, 14.5]} scale={1.15} />
      <FloralUrn position={[4.2, 0, 14.5]} scale={1.15} />

      {/* ══ GRAND ATRIUM (x ∈ [-7,7], z ∈ [-2,13]) ══ */}
      <Column position={[-5.9, 0, 10.2]} />
      <Column position={[5.9, 0, 10.2]} />
      <Column position={[-5.9, 0, 0.4]} />
      <Column position={[5.9, 0, 0.4]} />
      <FloralUrn position={[-5.6, 0, 1.4]} scale={0.95} />
      <FloralUrn position={[5.6, 0, 1.4]} scale={0.95} />
      <Chandelier position={[0, WALL_HEIGHT - 1.75, 5.2]} scale={1.25} />

      {/* Atrium West wall (archway to Salle 1: z ∈ [3, 8]) */}
      <WallSegment x1={-7} z1={13} x2={-7} z2={8} />
      <WallSegment x1={-7} z1={3} x2={-7} z2={-2} />
      <ArchwayHeader
        position={[-7, 0, 5.5]}
        rotationY={Math.PI / 2}
        width={5.0}
        signTitle="OUR FIRST MEMORIES"
        signSubtitle="Salle 1"
      />

      {/* Atrium East wall (archway to Salle 2: z ∈ [3, 8]) */}
      <WallSegment x1={7} z1={13} x2={7} z2={8} />
      <WallSegment x1={7} z1={3} x2={7} z2={-2} />
      <ArchwayHeader
        position={[7, 0, 5.5]}
        rotationY={-Math.PI / 2}
        width={5.0}
        signTitle="THE BEAUTIFUL MOMENTS"
        signSubtitle="Salle 2"
      />

      {/* Atrium North wall (archway to Salle 3: x ∈ [-3, 3]) */}
      <WallSegment x1={-7} z1={-2} x2={-3} z2={-2} />
      <WallSegment x1={3} z1={-2} x2={7} z2={-2} />
      <ArchwayHeader
        position={[0, 0, -2]}
        width={6.0}
        signTitle="THE LITTLE THINGS"
        signSubtitle="Salle 3"
      />

      {/* ══ SALLE 1 : OUR FIRST MEMORIES (x ∈ [-24, -7], z ∈ [-1, 13]) ══ */}
      <WallSegment x1={-24} z1={13} x2={-7} z2={13} tint="#F3E9E2" />
      <WallSegment x1={-24} z1={-1} x2={-7} z2={-1} tint="#F3E9E2" />
      <WallSegment x1={-24} z1={-1} x2={-24} z2={13} tint="#F3E9E2" />
      <WallSegment x1={-7} z1={-1} x2={-7} z2={3} />
      <WallSegment x1={-7} z1={8} x2={-7} z2={13} />
      <MuseumBench position={[-15.5, 0, 5.8]} rotationY={0} />
      <FloralUrn position={[-22.5, 0, 0.5]} scale={0.9} />
      <Chandelier position={[-15.5, WALL_HEIGHT - 1.85, 5.8]} scale={1.05} />

      {/* ══ SALLE 2 : THE BEAUTIFUL MOMENTS (x ∈ [7, 24], z ∈ [-1, 13]) ══ */}
      <WallSegment x1={7} z1={13} x2={24} z2={13} tint="#F4EDE0" />
      <WallSegment x1={7} z1={-1} x2={24} z2={-1} tint="#F4EDE0" />
      <WallSegment x1={24} z1={-1} x2={24} z2={13} tint="#F4EDE0" />
      <WallSegment x1={7} z1={-1} x2={7} z2={3} />
      <WallSegment x1={7} z1={8} x2={7} z2={13} />
      <MuseumBench position={[15.5, 0, 5.8]} rotationY={0} />
      <FloralUrn position={[22.5, 0, 11.4]} scale={0.9} />
      <Chandelier position={[15.5, WALL_HEIGHT - 1.85, 5.8]} scale={1.05} />

      {/* ══ SALLE 3 : THE LITTLE THINGS (x ∈ [-7, 7], z ∈ [-17, -2]) ══ */}
      <WallSegment x1={-7} z1={-2} x2={-7} z2={-7} />
      <WallSegment x1={-7} z1={-12} x2={-7} z2={-17} />
      <ArchwayHeader
        position={[-7, 0, -9.5]}
        rotationY={Math.PI / 2}
        width={5.0}
        signTitle="THE MEMORY WALL"
        signSubtitle="20 instants précieux"
      />
      <WallSegment x1={7} z1={-2} x2={7} z2={-7} />
      <WallSegment x1={7} z1={-12} x2={7} z2={-17} />
      <ArchwayHeader
        position={[7, 0, -9.5]}
        rotationY={-Math.PI / 2}
        width={5.0}
        signTitle="THE LOVE LETTER ROOM"
        signSubtitle="À la lueur des bougies"
      />
      <WallSegment x1={-7} z1={-17} x2={-3} z2={-17} />
      <WallSegment x1={3} z1={-17} x2={7} z2={-17} />
      <ArchwayHeader
        position={[0, 0, -17]}
        width={6.0}
        signTitle="FOREVER US"
        signSubtitle="Salle 4"
      />
      <Chandelier position={[0, WALL_HEIGHT - 1.8, -9.5]} scale={1.05} />

      {/* ══ MEMORY WALL ROOM (x ∈ [-21, -7], z ∈ [-16, -3]) ══ */}
      <WallSegment x1={-21} z1={-3} x2={-7} z2={-3} tint="#EFE2DC" />
      <WallSegment x1={-21} z1={-16} x2={-7} z2={-16} tint="#EFE2DC" />
      <WallSegment x1={-21} z1={-16} x2={-21} z2={-3} tint="#EFE2DC" />
      <WallSegment x1={-7} z1={-16} x2={-7} z2={-12} />
      <WallSegment x1={-7} z1={-7} x2={-7} z2={-3} />
      <MuseumBench position={[-15.2, 0, -9.5]} rotationY={Math.PI / 2} />
      <FloralUrn position={[-19.5, 0, -4.4]} scale={0.85} />
      <FloralUrn position={[-19.5, 0, -14.6]} scale={0.85} />

      {/* ══ LOVE LETTER ROOM (x ∈ [7, 21], z ∈ [-16, -3]) ══ */}
      <WallSegment x1={7} z1={-3} x2={21} z2={-3} tint="#F0DFD8" />
      <WallSegment x1={7} z1={-16} x2={21} z2={-16} tint="#F0DFD8" />
      <WallSegment x1={21} z1={-16} x2={21} z2={-3} tint="#F0DFD8" />
      <WallSegment x1={7} z1={-16} x2={7} z2={-12} />
      <WallSegment x1={7} z1={-7} x2={7} z2={-3} />
      <Chandelier position={[14.2, WALL_HEIGHT - 2.0, -9.5]} scale={0.85} />

      {/* ══ SALLE 4 : FOREVER US (x ∈ [-7, 7], z ∈ [-32, -17]) ══ */}
      <WallSegment x1={-7} z1={-17} x2={-7} z2={-22} />
      <WallSegment x1={-7} z1={-27} x2={-7} z2={-32} />
      <ArchwayHeader
        position={[-7, 0, -24.5]}
        rotationY={Math.PI / 2}
        width={5.0}
        signTitle="THE PROMISE ROOM"
        signSubtitle="Nos promesses d’avenir"
      />
      <WallSegment x1={7} z1={-17} x2={7} z2={-22} />
      <WallSegment x1={7} z1={-27} x2={7} z2={-32} />
      <ArchwayHeader
        position={[7, 0, -24.5]}
        rotationY={-Math.PI / 2}
        width={5.0}
        signTitle="THE WISHING ROOM"
        signSubtitle="L’arbre aux souhaits"
      />
      <WallSegment x1={-7} z1={-32} x2={-4} z2={-32} />
      <WallSegment x1={4} z1={-32} x2={7} z2={-32} />
      <ArchwayHeader
        position={[0, 0, -32]}
        width={8.0}
        wallHeight={WALL_HEIGHT}
        openHeight={5.2}
        signTitle="CHAPTER 2027"
        signSubtitle="A New Beginning"
        darkSign
      />
      <Chandelier position={[0, WALL_HEIGHT - 1.8, -24.5]} scale={1.1} />

      {/* ══ PROMISE ROOM (x ∈ [-21, -7], z ∈ [-31, -18]) ══ */}
      <WallSegment x1={-21} z1={-18} x2={-7} z2={-18} tint="#EEDCD9" />
      <WallSegment x1={-21} z1={-31} x2={-7} z2={-31} tint="#EEDCD9" />
      <WallSegment x1={-21} z1={-31} x2={-21} z2={-18} tint="#EEDCD9" />
      <WallSegment x1={-7} z1={-31} x2={-7} z2={-27} />
      <WallSegment x1={-7} z1={-22} x2={-7} z2={-18} />
      <Chandelier position={[-14.2, WALL_HEIGHT - 2.0, -24.5]} scale={0.9} />

      {/* ══ WISHING ROOM (x ∈ [7, 21], z ∈ [-31, -18]) ══ */}
      <WallSegment x1={7} z1={-18} x2={21} z2={-18} color="#282436" tint="#282436" darkTrim />
      <WallSegment x1={7} z1={-31} x2={21} z2={-31} color="#282436" tint="#282436" darkTrim />
      <WallSegment x1={21} z1={-31} x2={21} z2={-18} color="#282436" tint="#282436" darkTrim />
      <WallSegment x1={7} z1={-31} x2={7} z2={-27} color="#282436" tint="#282436" darkTrim />
      <WallSegment x1={7} z1={-22} x2={7} z2={-18} color="#282436" tint="#282436" darkTrim />

      {/* ══ CHAPTER 2027 — GRAND NEW YEAR BALLROOM (x ∈ [-13, 13], z ∈ [-54, -32]) ══ */}
      <WallSegment x1={-13} z1={-32} x2={-4} z2={-32} height={NEWYEAR_WALL_HEIGHT} color="#241F26" tint="#241F26" darkTrim />
      <WallSegment x1={4} z1={-32} x2={13} z2={-32} height={NEWYEAR_WALL_HEIGHT} color="#241F26" tint="#241F26" darkTrim />
      <WallSegment x1={-13} z1={-54} x2={13} z2={-54} height={NEWYEAR_WALL_HEIGHT} color="#1C1924" tint="#1C1924" darkTrim />
      <WallSegment x1={-13} z1={-54} x2={-13} z2={-32} height={NEWYEAR_WALL_HEIGHT} color="#211D28" tint="#211D28" darkTrim />
      <WallSegment x1={13} z1={-54} x2={13} z2={-32} height={NEWYEAR_WALL_HEIGHT} color="#211D28" tint="#211D28" darkTrim />
      {/* Upper transom wall closing gap between Salle 4 (7.4m) and Ballroom (11.2m) */}
      <mesh position={[0, (WALL_HEIGHT + NEWYEAR_WALL_HEIGHT) / 2, -32]}>
        <boxGeometry args={[8.4, NEWYEAR_WALL_HEIGHT - WALL_HEIGHT, WALL_THICKNESS]} />
        <meshStandardMaterial color="#241F26" roughness={0.78} />
      </mesh>
      {/* Ballroom monumental columns */}
      <Column position={[-10.2, 0, -35.8]} height={NEWYEAR_WALL_HEIGHT} radius={0.44} dark />
      <Column position={[10.2, 0, -35.8]} height={NEWYEAR_WALL_HEIGHT} radius={0.44} dark />
      <Column position={[-10.2, 0, -50.2]} height={NEWYEAR_WALL_HEIGHT} radius={0.44} dark />
      <Column position={[10.2, 0, -50.2]} height={NEWYEAR_WALL_HEIGHT} radius={0.44} dark />
      <Chandelier position={[-6.5, NEWYEAR_WALL_HEIGHT - 2.3, -40]} scale={1.3} />
      <Chandelier position={[6.5, NEWYEAR_WALL_HEIGHT - 2.3, -40]} scale={1.3} />
      <Chandelier position={[0, NEWYEAR_WALL_HEIGHT - 2.1, -36.8]} scale={1.45} />

      {/* Tall arched night-sky panoramic windows on West & East ballroom walls */}
      {[-39.5, -46.5].map((wz) => (
        <React.Fragment key={`win-${wz}`}>
          {/* West Window */}
          <group position={[-12.68, 5.2, wz]} rotation={[0, Math.PI / 2, 0]}>
            <mesh>
              <planeGeometry args={[4.4, 7.6]} />
              <meshStandardMaterial
                map={nightWinTex}
                emissiveMap={nightWinTex}
                emissive="#8DA0C8"
                emissiveIntensity={0.65}
                roughness={0.18}
              />
            </mesh>
            <mesh position={[0, 0, -0.05]}>
              <boxGeometry args={[4.75, 7.95, 0.1]} />
              <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
            </mesh>
          </group>
          {/* East Window */}
          <group position={[12.68, 5.2, wz]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh>
              <planeGeometry args={[4.4, 7.6]} />
              <meshStandardMaterial
                map={nightWinTex}
                emissiveMap={nightWinTex}
                emissive="#8DA0C8"
                emissiveIntensity={0.65}
                roughness={0.18}
              />
            </mesh>
            <mesh position={[0, 0, -0.05]}>
              <boxGeometry args={[4.75, 7.95, 0.1]} />
              <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
            </mesh>
          </group>
        </React.Fragment>
      ))}

      {/* ══ COFFERED CEILINGS & WARM SKYLIGHTS ══ */}
      {/* Main museum gallery ceiling (y = 7.4) */}
      <mesh position={[0, WALL_HEIGHT, -9.5]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 46]} />
        <meshStandardMaterial color="#F7F1E6" roughness={0.9} />
      </mesh>
      {/* Glowing warm recessed skylight panels across main spine & side galleries */}
      {[
        [0, 5.5, 6.2, 6.2],
        [-15.5, 5.8, 7.4, 5.4],
        [15.5, 5.8, 7.4, 5.4],
        [0, -9.5, 6.0, 6.0],
        [-14, -9.5, 6.0, 5.2],
        [14, -9.5, 5.4, 4.8],
        [0, -24.5, 6.0, 6.0],
        [-14, -24.5, 5.6, 5.2],
      ].map(([cx, cz, w, d], i) => (
        <group key={`sky-${i}`} position={[cx, WALL_HEIGHT - 0.04, cz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[w, d]} />
            <meshStandardMaterial color="#FFF9EE" emissive="#FFEAD0" emissiveIntensity={0.62} />
          </mesh>
          <mesh>
            <boxGeometry args={[w + 0.25, 0.14, 0.18]} />
            <meshStandardMaterial color="#C9A46B" metalness={0.78} roughness={0.32} />
          </mesh>
        </group>
      ))}

      {/* Wishing room dark twilight ceiling */}
      <mesh position={[14, WALL_HEIGHT - 0.05, -24.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14.2, 13.2]} />
        <meshStandardMaterial color="#181728" roughness={0.95} />
      </mesh>

      {/* Grand New Year Ballroom high starry ceiling (y = 11.2) */}
      <mesh position={[0, NEWYEAR_WALL_HEIGHT, -43]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[26.5, 22.5]} />
        <meshStandardMaterial color="#141320" roughness={0.92} />
      </mesh>
    </group>
  );
};
