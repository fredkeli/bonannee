import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { FrameStyle, PhotoMemory, RoomId } from '../../types/museum';
import { getGallerySlot, getMemoryWallSlot, FrameSlot } from '../../data/rooms';
import { getPhotoArtTexture } from '../../utils/photoArt';
import { getPlaqueTexture } from '../../utils/textures';
import { useMuseum } from '../../context/MuseumContext';

// Shared texture cache + negative cache (so missing files warn once cleanly & don't re-fetch every render)
const loadedPhotoTextureCache = new Map<string, THREE.Texture>();
const missingPhotoUrls = new Set<string>();

const ADJACENT_ROOMS: Record<RoomId, RoomId[]> = {
  foyer: ['atrium', 'salle1', 'salle2'],
  atrium: ['salle1', 'salle2', 'salle3'],
  salle1: ['atrium', 'salle2', 'salle3'],
  salle2: ['atrium', 'salle1', 'salle3'],
  salle3: ['atrium', 'salle1', 'salle2', 'memory-wall', 'salle4'],
  'memory-wall': ['salle3', 'salle4'],
  'love-letter': ['salle3', 'salle4'],
  salle4: ['salle3', 'memory-wall', 'salle4'],
  promise: ['salle4'],
  wishing: ['salle4'],
  newyear: ['salle4'],
};

const FRAME_MATERIALS: Record<FrameStyle, { color: string; roughness: number; metalness: number }> = {
  gold: { color: '#C9A46B', roughness: 0.26, metalness: 0.85 },
  champagne: { color: '#DEC59B', roughness: 0.3, metalness: 0.72 },
  walnut: { color: '#5A3E2E', roughness: 0.52, metalness: 0.1 },
  ivory: { color: '#FAF5EB', roughness: 0.72, metalness: 0.05 },
};

interface SingleFrameProps {
  photo: PhotoMemory;
  slot: FrameSlot;
  shouldPreload: boolean;
  isPolaroid?: boolean;
}

const SingleFrame: React.FC<SingleFrameProps> = ({
  photo,
  slot,
  shouldPreload,
  isPolaroid = false,
}) => {
  const { openModal, setHoveredLabel } = useMuseum();
  const [hovered, setHovered] = useState(false);
  const [loadedTex, setLoadedTex] = useState<THREE.Texture | null>(() =>
    photo.imageUrl ? loadedPhotoTextureCache.get(photo.imageUrl) || null : null
  );
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);

  const fallbackTex = useMemo(
    () => getPhotoArtTexture(photo.artTheme, photo.palette, photo.id),
    [photo.artTheme, photo.palette, photo.id]
  );

  // Progressive & proximity-aware loading: only fetch when in/near this room
  useEffect(() => {
    const url = photo.imageUrl;
    if (!url) {
      setLoadedTex(null);
      return;
    }
    if (loadedPhotoTextureCache.has(url)) {
      setLoadedTex(loadedPhotoTextureCache.get(url)!);
      return;
    }
    if (!shouldPreload || missingPhotoUrls.has(url)) {
      return;
    }

    let active = true;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');
    loader.load(
      url,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.generateMipmaps = true;
        loadedPhotoTextureCache.set(url, tex);
        setLoadedTex(tex);
      },
      undefined,
      () => {
        if (!missingPhotoUrls.has(url)) {
          missingPhotoUrls.add(url);
          console.warn(
            `[The Museum of Us] Photographie introuvable : "${url}" (Exposition Nº ${photo.exhibitionNumber} — "${photo.title}"). Image de remplacement affichée.`
          );
        }
        if (active) setLoadedTex(null);
      }
    );

    return () => {
      active = false;
    };
  }, [photo.imageUrl, photo.exhibitionNumber, photo.title, shouldPreload]);

  const plaqueTex = useMemo(
    () => (isPolaroid ? null : getPlaqueTexture(photo.exhibitionNumber, photo.title, photo.date)),
    [photo.exhibitionNumber, photo.title, photo.date, isPolaroid]
  );

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetZ = hovered ? 0.08 : 0;
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        targetZ,
        Math.min(delta * 8, 0.2)
      );
      const targetScale = hovered ? 1.035 : 1;
      groupRef.current.scale.setScalar(
        THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, Math.min(delta * 8, 0.2))
      );
    }
    if (matRef.current) {
      const targetEmissive = hovered ? 0.35 : 0.08;
      matRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        matRef.current.emissiveIntensity,
        targetEmissive,
        Math.min(delta * 8, 0.2)
      );
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    openModal({ type: 'photo', photoId: photo.id });
  };

  const handleOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    setHoveredLabel(`Nº ${photo.exhibitionNumber} — ${photo.title}`);
    document.body.style.cursor = 'pointer';
  };

  const handleOut = () => {
    setHovered(false);
    setHoveredLabel(null);
    document.body.style.cursor = 'auto';
  };

  const activeTex = loadedTex || fallbackTex;
  const fw = slot.width;
  const fh = slot.height;
  const frameDepth = isPolaroid ? 0.06 : 0.1;
  const border = isPolaroid ? 0.08 : 0.16;
  const frameStyle = FRAME_MATERIALS[isPolaroid ? 'ivory' : photo.frame || 'gold'];

  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]}>
      <group ref={groupRef} onClick={handleClick} onPointerOver={handleOver} onPointerOut={handleOut}>
        {/* Frame border */}
        <mesh position={[0, 0, 0.01]}>
          <boxGeometry args={[fw + border * 1.4, fh + border * 1.4 + (isPolaroid ? 0.14 : 0), frameDepth]} />
          <meshStandardMaterial
            color={frameStyle.color}
            roughness={frameStyle.roughness}
            metalness={frameStyle.metalness}
          />
        </mesh>

        {/* Cream mat board */}
        <mesh position={[0, isPolaroid ? 0.05 : 0, frameDepth / 2 + 0.012]}>
          <planeGeometry args={[fw + 0.08, fh + 0.08]} />
          <meshStandardMaterial color="#FDF9F2" roughness={0.9} />
        </mesh>

        {/* Photograph / artwork */}
        <mesh position={[0, isPolaroid ? 0.05 : 0, frameDepth / 2 + 0.02]}>
          <planeGeometry args={[fw - 0.06, fh - 0.06]} />
          <meshStandardMaterial
            ref={matRef}
            map={activeTex}
            emissive="#FFEAD0"
            emissiveMap={activeTex}
            emissiveIntensity={0.08}
            roughness={0.48}
            metalness={0.02}
          />
        </mesh>

        {/* Hover golden halo rim */}
        {hovered && (
          <mesh position={[0, isPolaroid ? 0.02 : 0, frameDepth / 2 + 0.004]}>
            <planeGeometry args={[fw + border * 1.85, fh + border * 1.85 + (isPolaroid ? 0.18 : 0)]} />
            <meshBasicMaterial color="#F2D296" transparent opacity={0.35} />
          </mesh>
        )}

        {/* Brass museum picture-light bar above each main gallery frame */}
        {!isPolaroid && (
          <group position={[0, fh / 2 + 0.34, 0.2]}>
            <mesh position={[0, -0.04, -0.14]}>
              <boxGeometry args={[0.14, 0.06, 0.26]} />
              <meshStandardMaterial color="#B89056" metalness={0.86} roughness={0.25} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.048, 0.048, Math.min(fw * 0.56, 1.3), 12]} />
              <meshStandardMaterial color="#C9A46B" metalness={0.88} roughness={0.24} />
            </mesh>
            <mesh position={[0, -0.042, 0.01]}>
              <boxGeometry args={[Math.min(fw * 0.5, 1.15), 0.02, 0.035]} />
              <meshStandardMaterial
                color="#FFF8E6"
                emissive="#FFDC9B"
                emissiveIntensity={2.4}
                toneMapped={false}
              />
            </mesh>
          </group>
        )}

        {/* Museum info plaque under each main frame */}
        {!isPolaroid && plaqueTex && (
          <group position={[0, -fh / 2 - 0.54, 0.03]}>
            <mesh position={[0, 0, -0.01]}>
              <boxGeometry args={[1.48, 0.48, 0.025]} />
              <meshStandardMaterial color="#C9A46B" metalness={0.8} roughness={0.32} />
            </mesh>
            <mesh position={[0, 0, 0.008]}>
              <planeGeometry args={[1.42, 0.44]} />
              <meshStandardMaterial map={plaqueTex} roughness={0.5} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
};

export const GalleryFrames: React.FC = () => {
  const { config, currentRoom } = useMuseum();

  const grouped = useMemo(() => {
    const map: Record<string, PhotoMemory[]> = {
      salle1: [],
      salle2: [],
      salle3: [],
      salle4: [],
      'memory-wall': [],
    };
    config.photos.forEach((p) => {
      if (map[p.roomId]) map[p.roomId].push(p);
    });
    return map;
  }, [config.photos]);

  const preloadRooms = useMemo(
    () => new Set<RoomId>([currentRoom, ...(ADJACENT_ROOMS[currentRoom] || [])]),
    [currentRoom]
  );

  return (
    <group name="gallery-frames">
      {/* Main galleries 1 to 4 (supports 24, 50, 100+ photos automatically!) */}
      {(['salle1', 'salle2', 'salle3', 'salle4'] as const).map((roomId) => {
        const shouldPreload = preloadRooms.has(roomId);
        return grouped[roomId].map((photo, idx) => (
          <SingleFrame
            key={photo.id}
            photo={photo}
            slot={getGallerySlot(roomId, idx)}
            shouldPreload={shouldPreload}
          />
        ));
      })}

      {/* Feature champagne-velvet slatted backing behind The Memory Wall */}
      <group position={[-20.78, 2.95, -9.5]} rotation={[0, Math.PI / 2, 0]}>
        <mesh>
          <boxGeometry args={[11.2, 4.9, 0.14]} />
          <meshStandardMaterial color="#E6D8CE" roughness={0.92} />
        </mesh>
        <mesh position={[0, 2.48, 0.04]}>
          <boxGeometry args={[11.4, 0.12, 0.18]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
        </mesh>
        <mesh position={[0, -2.48, 0.04]}>
          <boxGeometry args={[11.4, 0.12, 0.18]} />
          <meshStandardMaterial color="#C9A46B" metalness={0.85} roughness={0.28} />
        </mesh>
      </group>

      {/* Memory Wall polaroids (20+ dynamically supported) */}
      {grouped['memory-wall'].map((photo, idx) => (
        <SingleFrame
          key={photo.id}
          photo={photo}
          slot={getMemoryWallSlot(idx)}
          shouldPreload={preloadRooms.has('memory-wall')}
          isPolaroid
        />
      ))}
    </group>
  );
};
