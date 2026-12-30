import React, { useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useMuseum } from '../../context/MuseumContext';
import { getBookSpreadTexture, getRoomSignTexture, getWoodTexture } from '../../utils/textures';

/** 1. GIANT OPEN BOOK OF OUR STORY (Atrium centerpiece) */
const BookPedestal: React.FC = () => {
  const { openModal, setHoveredLabel } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const floatRef = useRef<THREE.Group>(null);
  const spreadTex = useMemo(() => getBookSpreadTexture('Notre rencontre', 'I'), []);

  useFrame(({ clock }) => {
    if (floatRef.current) {
      floatRef.current.position.y = 1.28 + Math.sin(clock.elapsedTime * 1.4) * 0.025;
    }
  });

  return (
    <group position={[0, 0, 5.2]}>
      {/* Fluted marble pedestal */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.05, 1.15, 0.16, 28]} />
        <meshStandardMaterial color="#EFE7D8" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.72, 0.82, 0.96, 24]} />
        <meshStandardMaterial color="#F5EFE4" roughness={0.36} />
      </mesh>
      <mesh position={[0, 1.12, 0]}>
        <cylinderGeometry args={[0.92, 0.78, 0.1, 28]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
      </mesh>

      {/* Velvet cushion & giant open leather-and-gold book */}
      <group
        ref={floatRef}
        position={[0, 1.28, 0]}
        rotation={[-0.36, 0, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          openModal({ type: 'book' });
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel('Ouvrir « Le Livre de Notre Histoire »');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Leather cover */}
        <mesh castShadow>
          <boxGeometry args={[1.66, 0.1, 1.12]} />
          <meshStandardMaterial color={hovered ? '#7A4F42' : '#5E3B30'} roughness={0.55} />
        </mesh>
        {/* Gold corner trim */}
        <mesh position={[0, 0.055, 0]}>
          <boxGeometry args={[1.7, 0.015, 1.16]} />
          <meshStandardMaterial color="#D4B483" metalness={0.88} roughness={0.25} />
        </mesh>
        {/* Open cream pages spread */}
        <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.52, 1.0]} />
          <meshStandardMaterial
            map={spreadTex}
            emissive="#FFE8C2"
            emissiveIntensity={hovered ? 0.42 : 0.15}
            roughness={0.78}
          />
        </mesh>
        {/* Hover glowing ring */}
        {hovered && (
          <mesh position={[0, -0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.0, 1.18, 32]} />
            <meshBasicMaterial color="#F3D699" transparent opacity={0.6} side={THREE.DoubleSide} />
          </mesh>
        )}
      </group>
    </group>
  );
};

/** 2. THE LOVE LETTER ROOM (Candlelit table, velvet chair, rose vase & clickable wax-sealed letter) */
const LoveLetterSanctuary: React.FC = () => {
  const { openModal, setHoveredLabel } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const woodTex = useMemo(() => getWoodTexture(), []);
  const flameRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    flameRefs.current.forEach((f, i) => {
      if (f) {
        f.scale.set(
          1 + Math.sin(t * 9 + i * 2) * 0.09,
          1 + Math.cos(t * 11 + i) * 0.14,
          1
        );
      }
    });
  });

  return (
    <group position={[14.2, 0, -9.5]}>
      {/* Warm circular blush rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <circleGeometry args={[3.4, 36]} />
        <meshStandardMaterial color="#DFC3BC" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
        <ringGeometry args={[3.22, 3.36, 36]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.75} roughness={0.35} />
      </mesh>

      {/* Round antique walnut table */}
      <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.98, 0.98, 0.09, 28]} />
        <meshStandardMaterial map={woodTex} roughness={0.44} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.24, 0.84, 16]} />
        <meshStandardMaterial color="#C9A46B" metalness={0.82} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.56, 0.62, 0.1, 20]} />
        <meshStandardMaterial map={woodTex} roughness={0.48} />
      </mesh>

      {/* Romantic velvet chair */}
      <group position={[1.15, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.56, 0.12, 0.56]} />
          <meshStandardMaterial color="#D9B2AC" roughness={0.88} />
        </mesh>
        <mesh position={[0, 0.88, 0.24]} castShadow>
          <boxGeometry args={[0.54, 0.72, 0.1]} />
          <meshStandardMaterial color="#D9B2AC" roughness={0.88} />
        </mesh>
        {[
          [-0.22, 0.22, -0.22],
          [0.22, 0.22, -0.22],
          [-0.22, 0.22, 0.22],
          [0.22, 0.22, 0.22],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]}>
            <cylinderGeometry args={[0.03, 0.025, 0.44, 8]} />
            <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
          </mesh>
        ))}
      </group>

      {/* Flickering wax candles */}
      {[
        [-0.44, -0.34, 0.28],
        [-0.56, -0.14, 0.2],
        [-0.24, -0.46, 0.17],
      ].map(([cx, cz, ch], i) => (
        <group key={i} position={[cx, 0.945, cz]}>
          <mesh position={[0, ch / 2, 0]}>
            <cylinderGeometry args={[0.045, 0.052, ch, 12]} />
            <meshStandardMaterial color="#FAF2E3" roughness={0.62} />
          </mesh>
          <mesh
            ref={(el) => {
              flameRefs.current[i] = el;
            }}
            position={[0, ch + 0.055, 0]}
          >
            <sphereGeometry args={[0.032, 8, 8]} />
            <meshStandardMaterial
              color="#FFF6D2"
              emissive="#FFB84D"
              emissiveIntensity={3.2}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Delicate rose bouquet vase */}
      <group position={[0.42, 0.945, -0.36]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.09, 0.06, 0.3, 14]} />
          <meshStandardMaterial color="#E6D2AD" metalness={0.6} roughness={0.28} />
        </mesh>
        {[
          [0, 0.34, 0, '#D98E88'],
          [0.06, 0.32, 0.05, '#F2CFCB'],
          [-0.06, 0.31, -0.04, '#C97B76'],
        ].map(([rx, ry, rz, col], i) => (
          <mesh key={i} position={[rx as number, ry as number, rz as number]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshStandardMaterial color={col as string} roughness={0.85} />
          </mesh>
        ))}
      </group>

      {/* Interactive Wax-Sealed Love Letter Envelope */}
      <group
        position={[0.05, 0.97, 0.16]}
        rotation={[0, -0.32, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          openModal({ type: 'letter' });
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel('Lire la lettre d’amour');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh castShadow>
          <boxGeometry args={[0.48, 0.025, 0.34]} />
          <meshStandardMaterial
            color="#FCF5E6"
            emissive="#FFE3B3"
            emissiveIntensity={hovered ? 0.65 : 0.18}
            roughness={0.72}
          />
        </mesh>
        {/* Red-blush wax seal */}
        <mesh position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.055, 0.058, 0.02, 16]} />
          <meshStandardMaterial color="#B95D5B" roughness={0.42} metalness={0.12} />
        </mesh>
      </group>
    </group>
  );
};

/** 3. THE PROMISE ROOM (Two blush velvet armchairs facing each other + promise wall plaque) */
const PromiseSanctuary: React.FC = () => {
  const { openModal, setHoveredLabel } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const plaqueTex = useMemo(
    () => getRoomSignTexture('What I promise you...', 'Pour aujourd’hui et demain', false),
    []
  );

  const Armchair = ({ pos, rotY }: { pos: [number, number, number]; rotY: number }) => (
    <group position={pos} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[0.92, 0.24, 0.88]} />
        <meshStandardMaterial color="#DFB8B2" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.88, 0.36]} castShadow>
        <boxGeometry args={[0.92, 0.78, 0.22]} />
        <meshStandardMaterial color="#D9AFA8" roughness={0.9} />
      </mesh>
      <mesh position={[-0.4, 0.66, 0.02]} castShadow>
        <boxGeometry args={[0.16, 0.34, 0.84]} />
        <meshStandardMaterial color="#D9AFA8" roughness={0.9} />
      </mesh>
      <mesh position={[0.4, 0.66, 0.02]} castShadow>
        <boxGeometry args={[0.16, 0.34, 0.84]} />
        <meshStandardMaterial color="#D9AFA8" roughness={0.9} />
      </mesh>
      {[
        [-0.36, 0.16, -0.34],
        [0.36, 0.16, -0.34],
        [-0.36, 0.16, 0.34],
        [0.36, 0.16, 0.34],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <cylinderGeometry args={[0.04, 0.03, 0.32, 8]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );

  return (
    <group position={[-14.2, 0, -24.5]}>
      {/* Circular cream rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <circleGeometry args={[3.8, 36]} />
        <meshStandardMaterial color="#EFE3D5" roughness={0.94} />
      </mesh>
      <Armchair pos={[0, 0, -2.0]} rotY={0} />
      <Armchair pos={[0, 0, 2.0]} rotY={Math.PI} />

      {/* Center brass & travertine table (clickable to view promises) */}
      <group
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          openModal({ type: 'promises' });
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel('Découvrir mes promesses pour toi');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.85, 0.08, 28]} />
          <meshStandardMaterial
            color="#F5EDE0"
            emissive="#F4D39D"
            emissiveIntensity={hovered ? 0.35 : 0.05}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <cylinderGeometry args={[0.1, 0.14, 0.46, 16]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.88} roughness={0.25} />
        </mesh>
        {/* Glowing promise scroll centerpiece */}
        <mesh position={[0, 0.56, 0]} rotation={[0, 0.4, Math.PI / 2]}>
          <cylinderGeometry args={[0.048, 0.048, 0.44, 14]} />
          <meshStandardMaterial color="#FCF4E4" emissive="#FFDA9E" emissiveIntensity={hovered ? 1.1 : 0.35} />
        </mesh>
      </group>

      {/* Luminous West Wall Plaque */}
      <group
        position={[-6.52, 3.1, 0]}
        rotation={[0, Math.PI / 2, 0]}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation();
          openModal({ type: 'promises' });
        }}
        onPointerOver={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          setHovered(true);
          setHoveredLabel('Lire « What I promise you for the future... »');
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          setHoveredLabel(null);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh>
          <boxGeometry args={[5.4, 1.55, 0.12]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.07]}>
          <planeGeometry args={[5.15, 1.32]} />
          <meshStandardMaterial map={plaqueTex} emissive="#FFEAD0" emissiveIntensity={hovered ? 0.38 : 0.12} />
        </mesh>
      </group>
    </group>
  );
};

/** 4. THE WISHING ROOM (Magical twilight luminous tree with clickable wish leaves) */
const WishingTreeSanctuary: React.FC = () => {
  const { config, openModal, setHoveredLabel } = useMuseum();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const leavesRef = useRef<THREE.Group>(null);

  const leafPositions = useMemo(() => {
    return config.wishes.map((_, i) => {
      const goldenAngle = i * 2.39996;
      const tier = (i % 5) / 4;
      const radius = 1.0 + Math.sin(tier * Math.PI) * 1.45 + (i % 3) * 0.25;
      const y = 2.15 + tier * 2.55 + (i % 2) * 0.2;
      return [Math.cos(goldenAngle) * radius, y, Math.sin(goldenAngle) * radius] as [number, number, number];
    });
  }, [config.wishes.length]);

  useFrame(({ clock }) => {
    if (!leavesRef.current) return;
    const t = clock.elapsedTime;
    leavesRef.current.children.forEach((child, i) => {
      const base = leafPositions[i];
      if (base) {
        child.position.y = base[1] + Math.sin(t * 1.2 + i * 0.9) * 0.08;
        child.rotation.z = Math.sin(t * 0.8 + i) * 0.18;
      }
    });
  });

  return (
    <group position={[14.0, 0, -24.5]}>
      {/* Circular dark velvet & gold rim dais */}
      <mesh position={[0, 0.12, 0]} receiveShadow>
        <cylinderGeometry args={[2.1, 2.3, 0.24, 32]} />
        <meshStandardMaterial color="#2C2738" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <torusGeometry args={[2.12, 0.05, 10, 40]} />
        <meshStandardMaterial color="#D4B483" metalness={0.86} roughness={0.25} />
      </mesh>

      {/* Sculpted golden-bronze trunk & sweeping branches */}
      <mesh position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.34, 3.5, 14]} />
        <meshStandardMaterial color="#8A6C48" metalness={0.62} roughness={0.42} />
      </mesh>
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.8, 3.35 + (i % 2) * 0.35, Math.sin(a) * 0.8]}
            rotation={[Math.sin(a) * 0.72, 0, -Math.cos(a) * 0.72]}
          >
            <cylinderGeometry args={[0.04, 0.095, 2.2, 10]} />
            <meshStandardMaterial color="#A88558" metalness={0.7} roughness={0.36} />
          </mesh>
        );
      })}

      {/* Ambient canopy shimmer */}
      <mesh position={[0, 3.7, 0]}>
        <sphereGeometry args={[2.2, 20, 16]} />
        <meshBasicMaterial color="#E5D0FF" transparent opacity={0.07} depthWrite={false} />
      </mesh>

      {/* Glowing clickable Wish Leaves */}
      <group ref={leavesRef}>
        {config.wishes.map((wish, idx) => {
          const isHov = hoveredId === wish.id;
          return (
            <mesh
              key={wish.id}
              position={leafPositions[idx]}
              scale={isHov ? 1.45 : 1}
              onClick={(e: ThreeEvent<MouseEvent>) => {
                e.stopPropagation();
                openModal({ type: 'wish', wishId: wish.id });
              }}
              onPointerOver={(e: ThreeEvent<PointerEvent>) => {
                e.stopPropagation();
                setHoveredId(wish.id);
                setHoveredLabel(`Vœu : « ${wish.text.slice(0, 36)}… »`);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                setHoveredId(null);
                setHoveredLabel(null);
                document.body.style.cursor = 'auto';
              }}
            >
              <octahedronGeometry args={[0.145, 0]} />
              <meshStandardMaterial
                color={wish.color}
                emissive={wish.color}
                emissiveIntensity={isHov ? 3.2 : 1.75}
                toneMapped={false}
              />
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

/** 5. HIDDEN ROMANTIC SECRET NOTES (6 glowing floating golden roses/hearts to discover!) */
const SecretNotesMarkers: React.FC = () => {
  const { config, discoveredSecrets, discoverSecret, openModal, setHoveredLabel } = useMuseum();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.elapsedTime;
    groupRef.current.children.forEach((child, i) => {
      const base = config.secretNotes[i]?.position;
      if (base) {
        child.position.y = base[1] + Math.sin(t * 1.8 + i) * 0.14;
        child.rotation.y = t * 0.9 + i;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {config.secretNotes.map((sec) => {
        const found = discoveredSecrets.includes(sec.id);
        return (
          <mesh
            key={sec.id}
            position={sec.position}
            onClick={(e: ThreeEvent<MouseEvent>) => {
              e.stopPropagation();
              discoverSecret(sec.id);
              openModal({ type: 'secret', secretId: sec.id });
            }}
            onPointerOver={(e: ThreeEvent<PointerEvent>) => {
              e.stopPropagation();
              setHoveredLabel(found ? `Secret découvert : ${sec.title}` : '✨ Secret caché — cliquer');
              document.body.style.cursor = 'pointer';
            }}
            onPointerOut={() => {
              setHoveredLabel(null);
              document.body.style.cursor = 'auto';
            }}
          >
            <dodecahedronGeometry args={[found ? 0.11 : 0.15, 0]} />
            <meshStandardMaterial
              color={found ? '#DFC1BE' : '#FFE4A6'}
              emissive={found ? '#C88D88' : '#FFC864'}
              emissiveIntensity={found ? 1.1 : 2.6}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

export const InteractiveRooms: React.FC = () => (
  <group name="interactive-rooms">
    <BookPedestal />
    <LoveLetterSanctuary />
    <PromiseSanctuary />
    <WishingTreeSanctuary />
    <SecretNotesMarkers />
  </group>
);
