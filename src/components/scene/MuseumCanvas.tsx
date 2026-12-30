import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Canvas, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { MuseumArchitecture } from './MuseumArchitecture';
import { GalleryFrames } from './GalleryFrames';
import { InteractiveRooms } from './InteractiveRooms';
import { NewYearHall } from './NewYearHall';
import { CharactersController } from './Characters';
import { Atmosphere } from './Atmosphere';
import { useMuseum } from '../../context/MuseumContext';
import { isWalkable } from '../../data/rooms';

class SceneErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D Museum render error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-[#F6F1E7] text-[#2C221B] p-8 text-center">
          <h2 className="font-display text-2xl mb-3">Une pause technique</h2>
          <p className="font-serif text-lg max-w-md text-[#6B5642]">
            Le rendu 3D WebGL n’a pas pu s’initialiser sur ce navigateur. Rechargez la page ou activez l’accélération matérielle.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Invisible floor plane catching double-click / click-to-walk targets smoothly. */
const FloorWalkTarget: React.FC = () => {
  const { phase, activeModal, clickTargetRef } = useMuseum();
  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    if (phase !== 'exploring' || activeModal.type !== 'none') return;
    if (e.delta > 6) return; // Ignore drags
    const { x, z } = e.point;
    if (isWalkable(x, z)) {
      clickTargetRef.current = { x, z };
    }
  };
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, 0.025, -14.5]}
      onClick={handleFloorClick}
    >
      <planeGeometry args={[54, 78]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
};

export const MuseumCanvas: React.FC = () => {
  const { qualityTier } = useMuseum();
  const dpr: [number, number] =
    qualityTier === 'high' ? [1, 2] : qualityTier === 'balanced' ? [1, 1.5] : [1, 1.2];

  return (
    <SceneErrorBoundary>
      <div className="w-full h-full relative">
        <Canvas
          shadows={qualityTier !== 'eco'}
          dpr={dpr}
          camera={{ position: [0, 2.6, 22.8], fov: 50, near: 0.15, far: 140 }}
          gl={{
            antialias: qualityTier !== 'eco',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            powerPreference: qualityTier === 'eco' ? 'low-power' : 'high-performance',
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <Atmosphere />
          <MuseumArchitecture />
          <GalleryFrames />
          <InteractiveRooms />
          <NewYearHall />
          <CharactersController />
          <FloorWalkTarget />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
};
