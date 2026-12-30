import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Heart,
  Image as ImageIcon,
  Mail,
  Sparkles,
  Hand,
} from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';

/**
 * Dedicated multi-touch 3D game controls layer for Android & iPhone (portrait + landscape):
 *  - Bottom-left analog transparent virtual joystick (isolated pointer/touch ID)
 *  - Right-side invisible touch zone for finger camera drag, double-tap recenter, & 2-finger pinch zoom
 *  - Bottom-right contextual floating interaction button ("TOUCHER POUR INTERAGIR")
 *    that appears ONLY when an interactive artwork/object is nearby.
 */
export const MobileControls: React.FC = () => {
  const {
    device,
    phase,
    activeModal,
    pauseMenuOpen,
    miniMapOpen,
    celebrationActive,
    nearbyInteractable,
    triggerNearbyInteraction,
    recenterCamera,
    joystickRef,
    touchCameraDeltaRef,
    touchPinchDeltaRef,
    dismissControlsHint,
  } = useMuseum();

  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const joyTouchIdRef = useRef<number | null>(null);
  const joyCenterRef = useRef<{ x: number; y: number } | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyActive, setJoyActive] = useState(false);

  // Camera right-side multi-touch refs
  const camTouchIdRef = useRef<number | null>(null);
  const camLastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastTapTimeRef = useRef<number>(0);
  const pinchPrevDistRef = useRef<number | null>(null);

  const shouldRender =
    phase === 'exploring' &&
    activeModal.type === 'none' &&
    !pauseMenuOpen &&
    !miniMapOpen &&
    !celebrationActive &&
    (device.isTouch || device.kind !== 'desktop');

  if (!shouldRender) return null;

  const maxRadius = device.isLandscape ? 36 : 42;

  // ── JOYSTICK (strictly tracks its own touch identifier so right thumb camera never interferes!) ──
  const handleJoyStart = (e: React.TouchEvent) => {
    if (joyTouchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    e.stopPropagation();
    dismissControlsHint();

    const rect = joystickBaseRef.current?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width / 2 : touch.clientX;
    const cy = rect ? rect.top + rect.height / 2 : touch.clientY;
    joyTouchIdRef.current = touch.identifier;
    joyCenterRef.current = { x: cx, y: cy };
    setJoyActive(true);
    updateJoyFromTouch(touch.clientX, touch.clientY, cx, cy);
  };

  const updateJoyFromTouch = (tx: number, ty: number, cx: number, cy: number) => {
    const dx = tx - cx;
    const dy = ty - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;
    setKnobOffset({ x: kx, y: ky });
    // Proportional analog tilt vector (-1 .. 1)
    joystickRef.current = { x: kx / maxRadius, y: ky / maxRadius };
  };

  const handleJoyMove = (e: React.TouchEvent) => {
    if (joyTouchIdRef.current === null || !joyCenterRef.current) return;
    for (let i = 0; i < e.touches.length; i++) {
      const t = e.touches[i];
      if (t.identifier === joyTouchIdRef.current) {
        e.stopPropagation();
        updateJoyFromTouch(t.clientX, t.clientY, joyCenterRef.current.x, joyCenterRef.current.y);
        return;
      }
    }
  };

  const handleJoyEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === joyTouchIdRef.current) {
        joyTouchIdRef.current = null;
        joyCenterRef.current = null;
        setJoyActive(false);
        setKnobOffset({ x: 0, y: 0 });
        // Release immediately; smooth deceleration happens in CharactersController
        joystickRef.current = { x: 0, y: 0 };
        return;
      }
    }
  };

  // ── RIGHT-SIDE CAMERA CONTROL (Drag to orbit • Double-tap to recenter • Pinch to zoom) ──
  const handleCamTouchStart = (e: React.TouchEvent) => {
    dismissControlsHint();

    // Two-finger pinch zoom gesture
    if (e.touches.length >= 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      pinchPrevDistRef.current = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      camTouchIdRef.current = null;
      return;
    }

    const touch = e.changedTouches[0];
    if (!touch) return;
    // Ignore if same finger already owns joystick
    if (touch.identifier === joyTouchIdRef.current) return;

    const now = performance.now();
    if (now - lastTapTimeRef.current < 280) {
      // Double-tap smoothly recenters camera behind character!
      recenterCamera();
      lastTapTimeRef.current = 0;
    } else {
      lastTapTimeRef.current = now;
    }

    camTouchIdRef.current = touch.identifier;
    camLastPosRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleCamTouchMove = (e: React.TouchEvent) => {
    // Handle pinch zoom
    if (e.touches.length >= 2 && pinchPrevDistRef.current !== null) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      touchPinchDeltaRef.current += dist - pinchPrevDistRef.current;
      pinchPrevDistRef.current = dist;
      return;
    }

    if (camTouchIdRef.current === null || !camLastPosRef.current) return;
    for (let i = 0; i < e.touches.length; i++) {
      const t = e.touches[i];
      if (t.identifier === camTouchIdRef.current) {
        const dx = t.clientX - camLastPosRef.current.x;
        const dy = t.clientY - camLastPosRef.current.y;
        touchCameraDeltaRef.current.dx += dx;
        touchCameraDeltaRef.current.dy += dy;
        camLastPosRef.current = { x: t.clientX, y: t.clientY };
        return;
      }
    }
  };

  const handleCamTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      pinchPrevDistRef.current = null;
    }
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === camTouchIdRef.current) {
        camTouchIdRef.current = null;
        camLastPosRef.current = null;
      }
    }
  };

  const renderInteractIcon = () => {
    switch (nearbyInteractable?.kind) {
      case 'photo':
        return <ImageIcon className="w-6 h-6" />;
      case 'book':
        return <BookOpen className="w-6 h-6" />;
      case 'letter':
        return <Mail className="w-6 h-6" />;
      case 'promises':
      case 'secret':
        return <Heart className="w-6 h-6" />;
      case 'wish':
      case 'newyear':
        return <Sparkles className="w-6 h-6" />;
      default:
        return <Hand className="w-6 h-6" />;
    }
  };

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none overflow-hidden">
      {/* Right-half invisible camera swipe & pinch zone */}
      <div
        onTouchStart={handleCamTouchStart}
        onTouchMove={handleCamTouchMove}
        onTouchEnd={handleCamTouchEnd}
        onTouchCancel={handleCamTouchEnd}
        className="fixed top-20 bottom-0 left-[38%] right-0 pointer-events-auto touch-none"
        aria-label="Zone tactile de rotation de la caméra"
      />

      {/* Bottom-left Transparent Analog Virtual Joystick */}
      <div
        className="fixed bottom-0 left-0 safe-bottom safe-x pb-5 pl-5 pointer-events-none"
        style={{
          paddingLeft: 'max(1.25rem, env(safe-area-inset-left))',
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
        }}
      >
        <div
          ref={joystickBaseRef}
          onTouchStart={handleJoyStart}
          onTouchMove={handleJoyMove}
          onTouchEnd={handleJoyEnd}
          onTouchCancel={handleJoyEnd}
          className={`relative pointer-events-auto touch-none rounded-full backdrop-blur-md border transition-all flex items-center justify-center ${
            device.isLandscape ? 'w-[104px] h-[104px]' : 'w-[116px] h-[116px]'
          } ${
            joyActive
              ? 'bg-[#2C221B]/34 border-[#E8D5B0]/85 shadow-[0_0_24px_rgba(232,213,176,0.35)]'
              : 'bg-[#2C221B]/20 border-[#E8D5B0]/45'
          }`}
        >
          {/* Subtle cardinal direction ticks */}
          <span className="absolute top-2.5 w-1 h-1 rounded-full bg-[#F5E7CE]/60" />
          <span className="absolute bottom-2.5 w-1 h-1 rounded-full bg-[#F5E7CE]/60" />
          <span className="absolute left-2.5 w-1 h-1 rounded-full bg-[#F5E7CE]/60" />
          <span className="absolute right-2.5 w-1 h-1 rounded-full bg-[#F5E7CE]/60" />
          {/* Inner subtle ring */}
          <div className="absolute inset-5 rounded-full border border-[#F5E7CE]/20 pointer-events-none" />
          {/* Draggable golden-glass thumb knob */}
          <div
            style={{
              transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              transition: joyActive ? 'none' : 'transform 160ms ease-out',
            }}
            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F2DFB8]/95 via-[#D4B483]/92 to-[#A8844A]/92 border border-white/60 shadow-[0_4px_16px_rgba(0,0,0,0.35)] pointer-events-none"
          />
        </div>
      </div>

      {/* Bottom-right Contextual Floating Interaction Button (visible ONLY near an interactable object!) */}
      <AnimatePresence>
        {nearbyInteractable && (
          <motion.div
            key={nearbyInteractable.id}
            initial={{ opacity: 0, scale: 0.72, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.72, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-0 right-0 flex flex-col items-end gap-2 pointer-events-none"
            style={{
              paddingRight: 'max(1.25rem, env(safe-area-inset-right))',
              paddingBottom: 'max(1.4rem, env(safe-area-inset-bottom))',
            }}
          >
            <div className="px-3.5 py-1.5 rounded-full bg-[#1A130E]/90 backdrop-blur-md border border-[#E8D5B0]/70 text-right max-w-[215px] shadow-xl">
              <p className="font-display text-[9px] tracking-[0.2em] uppercase text-[#F5DFA9]">
                TOUCHER POUR INTERAGIR
              </p>
              <p className="font-serif italic text-xs text-[#FFF8EC] truncate">
                {nearbyInteractable.label}
              </p>
            </div>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={triggerNearbyInteraction}
              onTouchStart={(e) => e.stopPropagation()}
              className="pointer-events-auto relative w-16 h-16 rounded-full bg-gradient-to-br from-[#E6CA93] via-[#C9A46B] to-[#9A7843] border-2 border-[#FFF5E2]/80 text-[#231A14] shadow-[0_0_28px_rgba(230,202,147,0.65)] flex items-center justify-center active:brightness-110"
              aria-label={`Interagir avec ${nearbyInteractable.label}`}
            >
              <span className="absolute inset-0 rounded-full border border-[#FFF4D6]/60 animate-ping opacity-40" />
              {renderInteractIcon()}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
