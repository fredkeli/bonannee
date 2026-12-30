import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { CharacterConfig } from '../../types/museum';
import { useMuseum } from '../../context/MuseumContext';
import { getRoomAt, isWalkable } from '../../data/rooms';
import { museumAudio } from '../../utils/audio';
import { findNearestInteractable } from '../../utils/interactables';

/** Loads an optional user-supplied GLB/GLTF avatar and normalizes its height to ~1.72m on y=0. */
const CustomGltfAvatar: React.FC<{ url: string; heightScale: number }> = ({ url, heightScale }) => {
  const [sceneObj, setSceneObj] = useState<THREE.Object3D | null>(null);

  useEffect(() => {
    let disposed = false;
    const loader = new GLTFLoader();
    loader.load(
      url,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene.clone(true);
        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0.001 ? (1.7 * heightScale) / size.y : 1;
        root.scale.setScalar(scale);
        const scaledBox = new THREE.Box3().setFromObject(root);
        root.position.y -= scaledBox.min.y;
        root.traverse((c) => {
          if ((c as THREE.Mesh).isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
          }
        });
        setSceneObj(root);
      },
      undefined,
      () => {
        if (!disposed) setSceneObj(null);
      }
    );
    return () => {
      disposed = true;
    };
  }, [url, heightScale]);

  if (!sceneObj) return null;
  return <primitive object={sceneObj} />;
};

interface AvatarProps {
  cfg: CharacterConfig;
  motionRef: React.MutableRefObject<{ speed: number; phase: number }>;
}

/** Elegant stylized-realistic articulated 3D human avatar with customizable hair & attire. */
const StylizedAvatar: React.FC<AvatarProps> = ({ cfg, motionRef }) => {
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const { speed, phase } = motionRef.current;
    const isMoving = speed > 0.15;
    const amp = Math.min(speed / 3.4, 1);
    const t = clock.elapsedTime;

    if (bodyRef.current) {
      const bob = isMoving ? Math.abs(Math.sin(phase)) * 0.045 * amp : Math.sin(t * 2.1) * 0.012;
      bodyRef.current.position.y = bob;
      bodyRef.current.rotation.z = isMoving ? Math.sin(phase) * 0.025 * amp : 0;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.06;
      headRef.current.rotation.x = isMoving ? 0.03 * amp : Math.sin(t * 1.4) * 0.02;
    }
    const swing = isMoving ? Math.sin(phase) * 0.52 * amp : 0;
    if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
    if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
    if (leftArmRef.current) leftArmRef.current.rotation.x = -swing * 0.68;
    if (rightArmRef.current) rightArmRef.current.rotation.x = swing * 0.68;
  });

  if (cfg.customModelUrl) {
    return <CustomGltfAvatar url={cfg.customModelUrl} heightScale={cfg.heightScale} />;
  }

  const isDress = cfg.outfitStyle === 'dress' || cfg.outfitStyle === 'gown';
  const isLongCoat = cfg.outfitStyle === 'coat' || cfg.outfitStyle === 'trench';

  return (
    <group scale={cfg.heightScale}>
      {/* Ground subtle champagne contact halo */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]}>
        <ringGeometry args={[0.24, 0.34, 28]} />
        <meshBasicMaterial color="#D4B483" transparent opacity={0.28} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <circleGeometry args={[0.24, 24]} />
        <meshBasicMaterial color="#2C221B" transparent opacity={0.18} />
      </mesh>

      <group ref={bodyRef}>
        {/* Legs */}
        <group ref={leftLegRef} position={[-0.1, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.52, 6, 12]} />
            <meshStandardMaterial color={isDress ? cfg.skinColor : cfg.pantsColor} roughness={0.68} />
          </mesh>
          {/* Shoe */}
          <mesh position={[0, -0.69, -0.04]} castShadow>
            <boxGeometry args={[0.12, 0.09, 0.23]} />
            <meshStandardMaterial color={cfg.shoeColor} roughness={0.42} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.1, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <capsuleGeometry args={[0.072, 0.52, 6, 12]} />
            <meshStandardMaterial color={isDress ? cfg.skinColor : cfg.pantsColor} roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.69, -0.04]} castShadow>
            <boxGeometry args={[0.12, 0.09, 0.23]} />
            <meshStandardMaterial color={cfg.shoeColor} roughness={0.42} />
          </mesh>
        </group>

        {/* Torso / Outfit */}
        {isDress ? (
          <group>
            {/* Sculpted bodice */}
            <mesh position={[0, 1.13, 0]} castShadow>
              <cylinderGeometry args={[0.155, 0.13, 0.44, 16]} />
              <meshStandardMaterial color={cfg.outfitColor} roughness={0.62} />
            </mesh>
            {/* Flowing A-line or evening gown skirt */}
            <mesh position={[0, cfg.outfitStyle === 'gown' ? 0.56 : 0.68, 0]} castShadow>
              <cylinderGeometry
                args={[0.13, cfg.outfitStyle === 'gown' ? 0.42 : 0.34, cfg.outfitStyle === 'gown' ? 0.84 : 0.56, 20]}
              />
              <meshStandardMaterial color={cfg.outfitColor} roughness={0.64} />
            </mesh>
            {/* Champagne sash / belt */}
            <mesh position={[0, 0.94, 0]}>
              <cylinderGeometry args={[0.145, 0.145, 0.055, 16]} />
              <meshStandardMaterial color={cfg.accentColor} roughness={0.32} metalness={0.55} />
            </mesh>
          </group>
        ) : (
          <group>
            {/* Tailored jacket / sweater / coat */}
            <mesh position={[0, 1.09, 0]} castShadow>
              <boxGeometry args={[0.38, 0.58, 0.22]} />
              <meshStandardMaterial color={cfg.outfitColor} roughness={0.62} />
            </mesh>
            {/* Lower coat skirt for trench/coat */}
            {isLongCoat && (
              <mesh position={[0, 0.67, 0]} castShadow>
                <cylinderGeometry args={[0.19, 0.25, 0.42, 16]} />
                <meshStandardMaterial color={cfg.outfitColor} roughness={0.64} />
              </mesh>
            )}
            {/* Shirt / scarf lapel V-accent */}
            <mesh position={[0, 1.25, -0.105]}>
              <boxGeometry args={[0.12, 0.22, 0.04]} />
              <meshStandardMaterial color={cfg.accentColor} roughness={0.48} metalness={0.22} />
            </mesh>
            {/* Tiny pocket square / gold brooch */}
            <mesh position={[0.1, 1.24, -0.12]}>
              <boxGeometry args={[0.055, 0.032, 0.015]} />
              <meshStandardMaterial color="#E5C88B" metalness={0.75} roughness={0.28} />
            </mesh>
          </group>
        )}

        {/* Arms */}
        <group ref={leftArmRef} position={[-0.24, 1.29, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color={isDress ? cfg.skinColor : cfg.outfitColor} roughness={0.64} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color={cfg.skinColor} roughness={0.58} />
          </mesh>
        </group>
        <group ref={rightArmRef} position={[0.24, 1.29, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
            <meshStandardMaterial color={isDress ? cfg.skinColor : cfg.outfitColor} roughness={0.64} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <sphereGeometry args={[0.055, 10, 10]} />
            <meshStandardMaterial color={cfg.skinColor} roughness={0.58} />
          </mesh>
        </group>

        {/* Neck & Head */}
        <group ref={headRef} position={[0, 1.38, 0]}>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.058, 0.068, 0.12, 12]} />
            <meshStandardMaterial color={cfg.skinColor} roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.22, 0]} castShadow>
            <sphereGeometry args={[0.155, 18, 16]} />
            <meshStandardMaterial color={cfg.skinColor} roughness={0.56} />
          </mesh>

          {/* Subtle eyes facing -Z (forward direction) */}
          <mesh position={[-0.052, 0.23, -0.142]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshStandardMaterial color="#241B16" roughness={0.2} />
          </mesh>
          <mesh position={[0.052, 0.23, -0.142]}>
            <sphereGeometry args={[0.017, 8, 8]} />
            <meshStandardMaterial color="#241B16" roughness={0.2} />
          </mesh>
          {/* Soft blush dots */}
          <mesh position={[-0.09, 0.185, -0.126]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#E6A9A0" transparent opacity={0.42} />
          </mesh>
          <mesh position={[0.09, 0.185, -0.126]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshBasicMaterial color="#E6A9A0" transparent opacity={0.42} />
          </mesh>

          {/* Customizable Hairstyles */}
          {/* Base crown cap */}
          <mesh position={[0, 0.275, 0.012]} castShadow>
            <sphereGeometry args={[0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={cfg.hairColor} roughness={0.72} />
          </mesh>
          {cfg.hairStyle === 'short' && (
            <mesh position={[0, 0.25, 0.07]}>
              <boxGeometry args={[0.25, 0.12, 0.14]} />
              <meshStandardMaterial color={cfg.hairColor} roughness={0.74} />
            </mesh>
          )}
          {(cfg.hairStyle === 'long' || cfg.hairStyle === 'wavy') && (
            <group>
              <mesh position={[0, 0.08, 0.1]} castShadow>
                <capsuleGeometry args={[0.12, 0.28, 6, 12]} />
                <meshStandardMaterial color={cfg.hairColor} roughness={0.68} />
              </mesh>
              <mesh position={[-0.12, 0.1, 0.04]} rotation={[0, 0, 0.12]}>
                <capsuleGeometry args={[0.055, 0.22, 6, 10]} />
                <meshStandardMaterial color={cfg.hairColor} roughness={0.68} />
              </mesh>
              <mesh position={[0.12, 0.1, 0.04]} rotation={[0, 0, -0.12]}>
                <capsuleGeometry args={[0.055, 0.22, 6, 10]} />
                <meshStandardMaterial color={cfg.hairColor} roughness={0.68} />
              </mesh>
            </group>
          )}
          {cfg.hairStyle === 'bun' && (
            <mesh position={[0, 0.34, 0.15]} castShadow>
              <sphereGeometry args={[0.095, 14, 12]} />
              <meshStandardMaterial color={cfg.hairColor} roughness={0.68} />
            </mesh>
          )}
          {cfg.hairStyle === 'bob' && (
            <mesh position={[0, 0.18, 0.04]} castShadow>
              <cylinderGeometry args={[0.15, 0.18, 0.22, 16, 1, false, Math.PI * 0.2, Math.PI * 1.6]} />
              <meshStandardMaterial color={cfg.hairColor} roughness={0.7} />
            </mesh>
          )}
          {cfg.hairStyle === 'curly' && (
            <group>
              {[
                [-0.11, 0.34, 0.04],
                [0.11, 0.34, 0.04],
                [0, 0.38, -0.02],
                [-0.13, 0.27, 0.09],
                [0.13, 0.27, 0.09],
                [0, 0.32, 0.12],
              ].map(([x, y, z], i) => (
                <mesh key={i} position={[x, y, z]}>
                  <sphereGeometry args={[0.085, 10, 10]} />
                  <meshStandardMaterial color={cfg.hairColor} roughness={0.82} />
                </mesh>
              ))}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

function shortestAngleDelta(current: number, target: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export const CharactersController: React.FC = () => {
  const {
    config,
    phase,
    activeModal,
    currentRoom,
    setCurrentRoom,
    playerStateRef,
    pendingTeleportRef,
    clickTargetRef,
    joystickRef,
    touchCameraDeltaRef,
    touchPinchDeltaRef,
    manualLookCooldownRef,
    cameraOrbitRef,
    celebrationActive,
    dismissControlsHint,
    autoFollowCamera,
    cameraSensitivity,
    pauseMenuOpen,
    setNearbyInteractable,
  } = useMuseum();

  const { camera, gl } = useThree();
  const leadGroupRef = useRef<THREE.Group>(null);
  const partnerGroupRef = useRef<THREE.Group>(null);

  const leadMotionRef = useRef({ speed: 0, phase: 0 });
  const partnerMotionRef = useRef({ speed: 0, phase: 0 });
  const partnerPosRef = useRef({ x: 0.92, z: 10.6, yaw: 0 });
  const velocityRef = useRef({ x: 0, z: 0 });
  const nearbyTimerRef = useRef(0);
  const lastNearbyIdRef = useRef<string | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const lastMouseRef = useRef({ x: 0, y: 0 });
  const enterClockRef = useRef(0);
  const roomCheckTimerRef = useRef(0);

  // Keyboard listeners (supports WASD, ZQSD, and Arrow keys!)
  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      keysRef.current[e.key.toLowerCase()] = true;
      keysRef.current[e.code.toLowerCase()] = true;
    };
    const onUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
      keysRef.current[e.code.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  // Mouse drag-to-orbit & scroll wheel zoom on the canvas
  useEffect(() => {
    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.button !== 2) return;
      isDraggingRef.current = true;
      dragMovedRef.current = false;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // Touch handled by dedicated multi-touch layer
      if (!isDraggingRef.current || phase !== 'exploring' || activeModal.type !== 'none' || pauseMenuOpen) return;
      const dx = e.clientX - lastMouseRef.current.x;
      const dy = e.clientY - lastMouseRef.current.y;
      if (Math.hypot(dx, dy) > 3) dragMovedRef.current = true;
      lastMouseRef.current = { x: e.clientX, y: e.clientY };
      cameraOrbitRef.current.yaw -= dx * 0.0055 * cameraSensitivity;
      cameraOrbitRef.current.pitch = THREE.MathUtils.clamp(
        cameraOrbitRef.current.pitch + dy * 0.004 * cameraSensitivity,
        0.08,
        0.72
      );
      manualLookCooldownRef.current = 1.6;
    };
    const onPointerUp = () => {
      isDraggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      if (phase !== 'exploring' || activeModal.type !== 'none') return;
      cameraOrbitRef.current.distance = THREE.MathUtils.clamp(
        cameraOrbitRef.current.distance + e.deltaY * 0.005,
        3.6,
        10.5
      );
    };
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement, phase, activeModal.type, pauseMenuOpen, cameraSensitivity, cameraOrbitRef, manualLookCooldownRef]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    // Handle instant teleport / reset
    if (pendingTeleportRef.current) {
      const tp = pendingTeleportRef.current;
      playerStateRef.current.x = tp.x;
      playerStateRef.current.z = tp.z;
      playerStateRef.current.yaw = tp.yaw;
      playerStateRef.current.speed = 0;
      const rightX = Math.cos(tp.yaw);
      const rightZ = -Math.sin(tp.yaw);
      partnerPosRef.current = { x: tp.x + rightX * 0.92, z: tp.z + rightZ * 0.92, yaw: tp.yaw };
      pendingTeleportRef.current = null;
    }

    // ── CAMERA CHOREOGRAPHY PER PHASE ──
    if (phase === 'welcome') {
      enterClockRef.current = 0;
      const t = clock.elapsedTime;
      const camX = Math.sin(t * 0.14) * 1.4;
      const camY = 2.6 + Math.sin(t * 0.22) * 0.18;
      const camZ = 22.8;
      camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.05);
      camera.lookAt(0, 2.8, 12.2);
      // Couple stands waiting elegantly inside the Atrium
      if (leadGroupRef.current) {
        leadGroupRef.current.position.set(-0.48, 0, 10.6);
        leadGroupRef.current.rotation.y = Math.PI;
      }
      if (partnerGroupRef.current) {
        partnerGroupRef.current.position.set(0.48, 0, 10.6);
        partnerGroupRef.current.rotation.y = Math.PI;
      }
      return;
    }

    if (phase === 'entering') {
      enterClockRef.current += delta;
      const p = THREE.MathUtils.clamp(enterClockRef.current / 3.2, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      camera.position.set(
        THREE.MathUtils.lerp(0, 0, ease),
        THREE.MathUtils.lerp(2.7, 3.1, ease),
        THREE.MathUtils.lerp(22.5, 16.0, ease)
      );
      camera.lookAt(0, THREE.MathUtils.lerp(2.6, 2.0, ease), THREE.MathUtils.lerp(12, 5.2, ease));
      if (leadGroupRef.current) {
        leadGroupRef.current.position.set(-0.46, 0, 10.6);
        leadGroupRef.current.rotation.y = 0;
      }
      if (partnerGroupRef.current) {
        partnerGroupRef.current.position.set(0.46, 0, 10.6);
        partnerGroupRef.current.rotation.y = 0;
      }
      return;
    }

    // ── EXPLORING: TOUCH CAMERA DELTA & PINCH ZOOM ──
    if (touchCameraDeltaRef.current.dx !== 0 || touchCameraDeltaRef.current.dy !== 0) {
      cameraOrbitRef.current.yaw -= touchCameraDeltaRef.current.dx * 0.0068 * cameraSensitivity;
      cameraOrbitRef.current.pitch = THREE.MathUtils.clamp(
        cameraOrbitRef.current.pitch + touchCameraDeltaRef.current.dy * 0.0046 * cameraSensitivity,
        0.08,
        0.72
      );
      touchCameraDeltaRef.current.dx = 0;
      touchCameraDeltaRef.current.dy = 0;
      manualLookCooldownRef.current = 2.0;
    }

    if (touchPinchDeltaRef.current !== 0) {
      cameraOrbitRef.current.distance = THREE.MathUtils.clamp(
        cameraOrbitRef.current.distance - touchPinchDeltaRef.current * 0.015,
        3.4,
        11.0
      );
      touchPinchDeltaRef.current = 0;
    }

    if (manualLookCooldownRef.current > 0) {
      manualLookCooldownRef.current = Math.max(0, manualLookCooldownRef.current - delta);
    }

    // ── MOVEMENT INPUT (WASD / ZQSD / Arrows / Analog Joystick / Click-to-Walk) ──
    const canMove = activeModal.type === 'none' && !pauseMenuOpen;
    const keys = keysRef.current;
    let moveForward = 0;
    let moveRight = 0;

    if (canMove) {
      if (keys['w'] || keys['z'] || keys['keyw'] || keys['arrowup']) moveForward += 1;
      if (keys['s'] || keys['keys'] || keys['arrowdown']) moveForward -= 1;
      if (keys['d'] || keys['keyd'] || keys['arrowright']) moveRight += 1;
      if (keys['a'] || keys['q'] || keys['keya'] || keys['arrowleft']) moveRight -= 1;

      if (Math.abs(joystickRef.current.x) > 0.06 || Math.abs(joystickRef.current.y) > 0.06) {
        moveRight += joystickRef.current.x;
        moveForward += -joystickRef.current.y;
      }
    }

    const ps = playerStateRef.current;
    const speedMax = 4.6;
    let targetVx = 0;
    let targetVz = 0;

    const inputMag = Math.hypot(moveForward, moveRight);
    if (inputMag > 0.06) {
      dismissControlsHint();
      clickTargetRef.current = null;
      const clampedMag = Math.min(inputMag, 1);
      const nf = moveForward / inputMag;
      const nr = moveRight / inputMag;

      // Camera-relative directions (forward is -Z rotated by cameraYaw)
      const camYaw = cameraOrbitRef.current.yaw;
      const fwdX = -Math.sin(camYaw);
      const fwdZ = -Math.cos(camYaw);
      const rightX = Math.cos(camYaw);
      const rightZ = -Math.sin(camYaw);

      targetVx = (fwdX * nf + rightX * nr) * speedMax * clampedMag;
      targetVz = (fwdZ * nf + rightZ * nr) * speedMax * clampedMag;
    } else if (clickTargetRef.current && canMove) {
      const dx = clickTargetRef.current.x - ps.x;
      const dz = clickTargetRef.current.z - ps.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.25) {
        targetVx = (dx / dist) * speedMax * 0.9;
        targetVz = (dz / dist) * speedMax * 0.9;
      } else {
        clickTargetRef.current = null;
      }
    }

    // Smooth acceleration & gradual deceleration when releasing joystick/keys
    const accel = inputMag > 0.06 ? 12.0 : 6.2;
    velocityRef.current.x = THREE.MathUtils.lerp(velocityRef.current.x, targetVx, Math.min(delta * accel, 1));
    velocityRef.current.z = THREE.MathUtils.lerp(velocityRef.current.z, targetVz, Math.min(delta * accel, 1));

    const vx = velocityRef.current.x;
    const vz = velocityRef.current.z;
    const moveSpeed = Math.hypot(vx, vz);
    if (moveSpeed > 0.08) {
      const nextX = ps.x + vx * delta;
      const nextZ = ps.z + vz * delta;
      // Smooth wall sliding: test combined, then X only, then Z only
      if (isWalkable(nextX, nextZ)) {
        ps.x = nextX;
        ps.z = nextZ;
      } else if (isWalkable(nextX, ps.z)) {
        ps.x = nextX;
      } else if (isWalkable(ps.x, nextZ)) {
        ps.z = nextZ;
      }
      const targetYaw = Math.atan2(-vx, -vz);
      ps.yaw += shortestAngleDelta(ps.yaw, targetYaw) * Math.min(delta * 10, 0.28);
      ps.speed = moveSpeed;
      leadMotionRef.current.speed = moveSpeed;
      leadMotionRef.current.phase += delta * (moveSpeed * 2.5);
      if (moveSpeed > 0.45) museumAudio.playFootstep();

      // Auto-follow cinematic camera smoothly tracks behind player while walking
      if (autoFollowCamera && manualLookCooldownRef.current <= 0 && moveSpeed > 0.5) {
        cameraOrbitRef.current.yaw += shortestAngleDelta(cameraOrbitRef.current.yaw, ps.yaw + 0.08) * Math.min(delta * 1.45, 0.04);
      }
    } else {
      velocityRef.current.x = 0;
      velocityRef.current.z = 0;
      ps.speed = 0;
      leadMotionRef.current.speed = 0;
    }

    // ── PARTNER COUPLE CO-WALKING (Side-by-Side or Natural Follow) ──
    const pPos = partnerPosRef.current;
    const isSideBySide = config.followMode === 'side-by-side';
    const rightX = Math.cos(ps.yaw);
    const rightZ = -Math.sin(ps.yaw);
    const backX = Math.sin(ps.yaw);
    const backZ = Math.cos(ps.yaw);
    const idealX = isSideBySide ? ps.x + rightX * 0.96 : ps.x + backX * 1.1 + rightX * 0.4;
    const idealZ = isSideBySide ? ps.z + rightZ * 0.96 : ps.z + backZ * 1.1 + rightZ * 0.4;

    const pdx = idealX - pPos.x;
    const pdz = idealZ - pPos.z;
    const pDist = Math.hypot(pdx, pdz);
    if (pDist > 0.14) {
      const catchSpeed = Math.min(pDist * 3.8, speedMax * 1.15);
      const stepX = pPos.x + (pdx / pDist) * catchSpeed * delta;
      const stepZ = pPos.z + (pdz / pDist) * catchSpeed * delta;
      if (isWalkable(stepX, stepZ)) {
        pPos.x = stepX;
        pPos.z = stepZ;
      } else {
        // Fallback gently behind lead
        pPos.x = THREE.MathUtils.lerp(pPos.x, ps.x, delta * 2.5);
        pPos.z = THREE.MathUtils.lerp(pPos.z, ps.z, delta * 2.5);
      }
      const pTargetYaw = pDist > 0.55 ? Math.atan2(-pdx, -pdz) : ps.yaw;
      pPos.yaw += shortestAngleDelta(pPos.yaw, pTargetYaw) * Math.min(delta * 8, 0.25);
      partnerMotionRef.current.speed = catchSpeed;
      partnerMotionRef.current.phase += delta * (catchSpeed * 2.4);
    } else {
      pPos.yaw += shortestAngleDelta(pPos.yaw, ps.yaw) * Math.min(delta * 6, 0.2);
      partnerMotionRef.current.speed = THREE.MathUtils.lerp(partnerMotionRef.current.speed, 0, delta * 8);
    }

    // Apply transforms directly to groups (0 React re-renders!)
    if (leadGroupRef.current) {
      leadGroupRef.current.position.set(ps.x, 0, ps.z);
      leadGroupRef.current.rotation.y = ps.yaw;
    }
    if (partnerGroupRef.current) {
      partnerGroupRef.current.position.set(pPos.x, 0, pPos.z);
      partnerGroupRef.current.rotation.y = pPos.yaw;
    }

    // ── THIRD-PERSON CINEMATIC CAMERA ──
    const centerX = (ps.x + pPos.x) * 0.5;
    const centerZ = (ps.z + pPos.z) * 0.5;
    const { yaw, pitch, distance } = cameraOrbitRef.current;

    const desiredCamPos = celebrationActive && currentRoom === 'newyear'
      ? new THREE.Vector3(0, 3.8, -33.2)
      : new THREE.Vector3(
          centerX + Math.sin(yaw) * Math.cos(pitch) * distance,
          1.75 + Math.sin(pitch) * distance,
          centerZ + Math.cos(yaw) * Math.cos(pitch) * distance
        );

    // Keep camera inside reasonable bounds to avoid clipping outside roof
    desiredCamPos.y = Math.min(desiredCamPos.y, currentRoom === 'newyear' ? 9.6 : 6.4);
    camera.position.lerp(desiredCamPos, Math.min(delta * 6.5, 0.2));

    const lookTarget = celebrationActive && currentRoom === 'newyear'
      ? new THREE.Vector3(0, 5.0, -49.5)
      : new THREE.Vector3(centerX, 1.55, centerZ);
    camera.lookAt(lookTarget);

    // Periodic room detection + 3D proximity interaction scanner (~8 Hz, 0 wasted renders!)
    roomCheckTimerRef.current += delta;
    if (roomCheckTimerRef.current > 0.2) {
      roomCheckTimerRef.current = 0;
      const room = getRoomAt(ps.x, ps.z);
      if (room !== currentRoom) setCurrentRoom(room);
    }

    nearbyTimerRef.current += delta;
    if (nearbyTimerRef.current > 0.14) {
      nearbyTimerRef.current = 0;
      if (canMove) {
        const nearest = findNearestInteractable(ps.x, ps.z, config);
        const nextId = nearest?.id ?? null;
        if (nextId !== lastNearbyIdRef.current) {
          lastNearbyIdRef.current = nextId;
          setNearbyInteractable(nearest);
        }
      } else if (lastNearbyIdRef.current !== null) {
        lastNearbyIdRef.current = null;
        setNearbyInteractable(null);
      }
    }
  });

  const leadCfg = config.characters[config.leadCharacter];
  const partnerCfg = config.characters[config.leadCharacter === 'partnerA' ? 'partnerB' : 'partnerA'];

  return (
    <group name="couple-avatars">
      <group ref={leadGroupRef} position={[0, 0, 10.6]}>
        <StylizedAvatar cfg={leadCfg} motionRef={leadMotionRef} />
      </group>
      <group ref={partnerGroupRef} position={[0.92, 0, 10.6]}>
        <StylizedAvatar cfg={partnerCfg} motionRef={partnerMotionRef} />
      </group>
    </group>
  );
};
