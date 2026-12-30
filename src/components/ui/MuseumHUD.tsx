import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Map,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  Home,
  Palette,
  Lock,
  Sparkles,
  Heart,
  X,
  BookOpen,
  Pause,
  Play,
  Crosshair,
  SlidersHorizontal,
  Gauge,
} from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';
import { ROOM_BY_ID, ROOMS } from '../../data/rooms';
import { RoomId } from '../../types/museum';
import { QualityTier } from '../../hooks/useDeviceProfile';

const MAP_ROOMS: { id: RoomId; x: number; y: number; w: number; h: number; short: string }[] = [
  { id: 'newyear', x: 32, y: 4, w: 36, h: 18, short: '2027' },
  { id: 'promise', x: 6, y: 24, w: 26, h: 17, short: 'Promesses' },
  { id: 'salle4', x: 35, y: 24, w: 30, h: 17, short: 'Salle 4' },
  { id: 'wishing', x: 68, y: 24, w: 26, h: 17, short: 'Souhaits' },
  { id: 'memory-wall', x: 6, y: 44, w: 26, h: 17, short: 'Memory Wall' },
  { id: 'salle3', x: 35, y: 44, w: 30, h: 17, short: 'Salle 3' },
  { id: 'love-letter', x: 68, y: 44, w: 26, h: 17, short: 'Lettre' },
  { id: 'salle1', x: 2, y: 65, w: 30, h: 20, short: 'Salle 1' },
  { id: 'atrium', x: 35, y: 65, w: 30, h: 20, short: 'Atrium' },
  { id: 'salle2', x: 68, y: 65, w: 30, h: 20, short: 'Salle 2' },
];

export const MuseumHUD: React.FC = () => {
  const {
    config,
    phase,
    device,
    currentRoom,
    hoveredLabel,
    audioEnabled,
    toggleAudio,
    returnToWelcome,
    resetPosition,
    teleportToRoom,
    openModal,
    miniMapOpen,
    setMiniMapOpen,
    pauseMenuOpen,
    setPauseMenuOpen,
    autoFollowCamera,
    setAutoFollowCamera,
    cameraSensitivity,
    setCameraSensitivity,
    qualityTier,
    setQualityTier,
    recenterCamera,
    celebrationActive,
    triggerCelebration,
    resetCelebration,
    discoveredSecrets,
    showControlsHint,
  } = useMuseum();

  const [isFullscreen, setIsFullscreen] = useState(false);

  if (phase !== 'exploring') return null;

  const isMobileUI = device.isTouch || device.kind === 'mobile';
  const roomInfo = ROOM_BY_ID[currentRoom];
  const isDark = currentRoom === 'wishing' || currentRoom === 'newyear' || celebrationActive;

  const handleToggleFullscreen = () => {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void>;
    };
    const doc = document as Document & {
      webkitFullscreenElement?: Element;
      webkitExitFullscreen?: () => Promise<void>;
    };
    const active = document.fullscreenElement || doc.webkitFullscreenElement;
    if (!active) {
      if (docEl.requestFullscreen) docEl.requestFullscreen().catch(() => {});
      else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen();
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
      else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
      setIsFullscreen(false);
    }
  };

  const glassClass = isDark ? 'museum-glass-dark text-[#F8EFE2]' : 'museum-glass text-[#2C221B]';
  const btnClass = isDark
    ? 'p-2.5 rounded-full bg-[#1C1612]/55 hover:bg-[#1C1612]/75 backdrop-blur-md border border-[#D4B483]/45 text-[#F6E8D0] transition'
    : 'p-2.5 rounded-full bg-[#FDFBF7]/82 hover:bg-[#FDFBF7] backdrop-blur-md border border-[#D4B483]/45 text-[#4B3B2E] transition shadow-sm';

  return (
    <>
      {/* ════════════════════════════════════════════
          MOBILE / TOUCH GAME HUD (Minimalist & Clean)
         ════════════════════════════════════════════ */}
      {isMobileUI ? (
        <div
          className="fixed top-0 left-0 right-0 z-20 flex items-start justify-between gap-2 pointer-events-none"
          style={{
            paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
          }}
        >
          {/* Top-left: Pause Button */}
          <button
            onClick={() => {
              setMiniMapOpen(false);
              setPauseMenuOpen(!pauseMenuOpen);
            }}
            className={`${btnClass} pointer-events-auto flex items-center justify-center w-11 h-11`}
            aria-label="Menu Pause et Réglages"
          >
            <Pause className="w-4 h-4" />
          </button>

          {/* Top-center: Discreet Room Indicator Pill */}
          <button
            onClick={() => {
              setPauseMenuOpen(false);
              setMiniMapOpen(!miniMapOpen);
            }}
            className={`${glassClass} pointer-events-auto px-3.5 py-2 rounded-full max-w-[58vw] text-center truncate`}
          >
            <p className="font-display text-[10px] tracking-[0.14em] truncate">{roomInfo.name}</p>
          </button>

          {/* Top-right: Audio + Mini-Map */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button onClick={toggleAudio} className={`${btnClass} w-10 h-10 flex items-center justify-center`} aria-label="Musique">
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setPauseMenuOpen(false);
                setMiniMapOpen(!miniMapOpen);
              }}
              className={`${btnClass} w-10 h-10 flex items-center justify-center`}
              aria-label="Plan du musée"
            >
              <Map className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        /* ════════════════════════════════════════════
            DESKTOP MUSEUM HUD
           ════════════════════════════════════════════ */
        <div className="fixed top-4 left-4 right-4 z-20 flex items-start justify-between gap-3 pointer-events-none">
          {/* Current Room Badge + MiniMap toggle */}
          <div className="flex items-center gap-2 pointer-events-auto">
            <button
              onClick={() => {
                setPauseMenuOpen(false);
                setMiniMapOpen(!miniMapOpen);
              }}
              className={`${glassClass} px-4 py-2.5 rounded-2xl flex items-center gap-3 text-left transition hover:scale-[1.01]`}
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C9A46B] to-[#9A7843] flex items-center justify-center text-[#FDFBF7] shrink-0">
                <Map className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[11px] sm:text-xs tracking-[0.14em] truncate max-w-[190px] sm:max-w-[330px]">
                  {roomInfo.name}
                </p>
                <p className={`font-serif italic text-xs truncate max-w-[190px] sm:max-w-[330px] ${isDark ? 'text-[#DFC9A4]' : 'text-[#7A644E]'}`}>
                  {roomInfo.subtitle}
                </p>
              </div>
            </button>

            <div className={`${glassClass} hidden md:flex items-center gap-1.5 px-3 py-2 rounded-full text-xs`}>
              <Heart className="w-3.5 h-3.5 text-[#D18B85] fill-[#D18B85]/60" />
              <span className="font-medium tracking-wider">
                {discoveredSecrets.length}/{config.secretNotes.length}
              </span>
            </div>
          </div>

          {/* Utility Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end pointer-events-auto">
            {currentRoom === 'atrium' && (
              <button
                onClick={() => openModal({ type: 'book' })}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-gradient-to-r from-[#C9A46B] to-[#DFC18A] text-[#261D17] text-[11px] font-display tracking-[0.12em] font-semibold shadow-md hover:brightness-105 transition"
              >
                <BookOpen className="w-3.5 h-3.5" />
                NOTRE LIVRE
              </button>
            )}
            <button
              onClick={() => setAutoFollowCamera(!autoFollowCamera)}
              className={`${btnClass} ${autoFollowCamera ? 'ring-1 ring-[#C9A46B]' : 'opacity-70'}`}
              title={autoFollowCamera ? 'Caméra auto active (cliquer pour désactiver)' : 'Activer caméra auto'}
            >
              <Crosshair className="w-4 h-4" />
            </button>
            <button onClick={() => openModal({ type: 'customizer' })} className={btnClass} title="Personnaliser le couple">
              <Palette className="w-4 h-4" />
            </button>
            <button onClick={toggleAudio} className={btnClass} title={audioEnabled ? 'Couper la musique' : 'Activer la musique'}>
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button onClick={resetPosition} className={btnClass} title="Réinitialiser la position">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button onClick={handleToggleFullscreen} className={btnClass} title="Plein écran">
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button onClick={() => setPauseMenuOpen(true)} className={btnClass} title="Réglages & Qualité">
              <SlidersHorizontal className="w-4 h-4" />
            </button>
            <button onClick={() => openModal({ type: 'admin' })} className={btnClass} title="Administration (protégé)">
              <Lock className="w-4 h-4" />
            </button>
            <button onClick={returnToWelcome} className={btnClass} title="Retour à l'accueil">
              <Home className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── PAUSE & SETTINGS MENU (Mobile primary menu + Desktop settings) ── */}
      <AnimatePresence>
        {pauseMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPauseMenuOpen(false)}
            className="fixed inset-0 z-40 bg-[#1B1410]/62 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 14, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 10, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm max-h-[88vh] overflow-y-auto museum-scroll rounded-3xl bg-[#FBF7F0] border border-[#D4B483] p-6 shadow-museum text-[#2C221B] space-y-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] tracking-[0.28em] uppercase text-[#9A7843]">Pause & Réglages</p>
                  <h2 className="font-display text-lg tracking-wider">{config.museumTitle}</h2>
                </div>
                <button onClick={() => setPauseMenuOpen(false)} className="p-2 rounded-full hover:bg-[#D4B483]/20">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Secrets progress */}
              <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-[#F3EADF] text-xs">
                <span className="flex items-center gap-2 font-medium text-[#5A4634]">
                  <Heart className="w-4 h-4 text-[#C97B76] fill-[#E3B5B0]" /> Secrets découverts
                </span>
                <span className="font-display text-[#9A7843] font-semibold">
                  {discoveredSecrets.length} / {config.secretNotes.length}
                </span>
              </div>

              {/* Camera Controls Settings */}
              <div className="space-y-3 rounded-2xl bg-[#F6F0E5] border border-[#D4B483]/35 p-4">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-medium text-[#4B3B2E]">
                    <Crosshair className="w-4 h-4 text-[#C9A46B]" /> Caméra auto-suivi
                  </span>
                  <button
                    onClick={() => setAutoFollowCamera(!autoFollowCamera)}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition ${
                      autoFollowCamera ? 'bg-[#C9A46B] text-white' : 'bg-white text-[#6B5642] border border-[#D4B483]/45'
                    }`}
                  >
                    {autoFollowCamera ? 'Activée' : 'Désactivée'}
                  </button>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[#5A4634] mb-1">
                    <span>Sensibilité caméra</span>
                    <span className="font-mono text-[11px]">{cameraSensitivity.toFixed(1)}×</span>
                  </div>
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    value={cameraSensitivity}
                    onChange={(e) => setCameraSensitivity(parseFloat(e.target.value))}
                    className="w-full accent-[#C9A46B]"
                  />
                </div>

                <div>
                  <span className="flex items-center gap-1.5 text-xs text-[#5A4634] mb-1.5">
                    <Gauge className="w-3.5 h-3.5 text-[#C9A46B]" /> Qualité graphique
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['eco', 'Éco'],
                        ['balanced', 'Équilibré'],
                        ['high', 'Élevée'],
                      ] as [QualityTier, string][]
                    ).map(([tier, label]) => (
                      <button
                        key={tier}
                        onClick={() => setQualityTier(tier)}
                        className={`py-1.5 rounded-xl text-[11px] border transition ${
                          qualityTier === tier
                            ? 'bg-[#2C221B] text-[#F6E8D0] border-[#2C221B]'
                            : 'bg-white text-[#5A4634] border-[#D4B483]/40'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    recenterCamera();
                    setPauseMenuOpen(false);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  <Crosshair className="w-3.5 h-3.5 text-[#C9A46B]" /> Recentrer
                </button>
                <button
                  onClick={handleToggleFullscreen}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-[#C9A46B]" /> : <Maximize2 className="w-3.5 h-3.5 text-[#C9A46B]" />}
                  {isFullscreen ? 'Quitter' : 'Plein écran'}
                </button>
                <button
                  onClick={() => {
                    setPauseMenuOpen(false);
                    openModal({ type: 'customizer' });
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5 text-[#C9A46B]" /> Couple 3D
                </button>
                <button
                  onClick={() => {
                    setPauseMenuOpen(false);
                    openModal({ type: 'admin' });
                  }}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  <Lock className="w-3.5 h-3.5 text-[#C9A46B]" /> Admin
                </button>
                <button
                  onClick={resetPosition}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C9A46B]" /> Départ
                </button>
                <button
                  onClick={returnToWelcome}
                  className="py-2.5 px-3 rounded-xl bg-white border border-[#D4B483]/45 text-xs flex items-center justify-center gap-1.5"
                >
                  <Home className="w-3.5 h-3.5 text-[#C9A46B]" /> Accueil
                </button>
              </div>

              {isMobileUI && (
                <p className="text-[11px] font-serif italic text-center text-[#7A644E] leading-snug">
                  Astuce : double-touchez à droite pour recentrer la caméra • pincez à deux doigts pour zoomer.
                </p>
              )}

              <button
                onClick={() => setPauseMenuOpen(false)}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#C9A46B] to-[#DFC18A] text-[#261D17] font-display text-xs tracking-[0.2em] font-semibold flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" /> REPRENDRE LA VISITE
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── EXPANDABLE MUSEUM MINI-MAP ── */}
      <AnimatePresence>
        {miniMapOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className={`fixed top-16 z-30 w-[calc(100vw-2rem)] max-w-[330px] max-h-[75vh] overflow-y-auto museum-scroll museum-glass rounded-3xl p-4 text-[#2C221B] ${
              isMobileUI ? 'right-4' : 'left-4 top-20'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-display text-xs tracking-[0.18em]">PLAN DU MUSÉE</h3>
                <p className="font-serif italic text-xs text-[#7A644E]">Touchez une salle pour y aller</p>
              </div>
              <button onClick={() => setMiniMapOpen(false)} className="p-1.5 rounded-full hover:bg-[#D4B483]/20">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative w-full h-[200px] rounded-2xl bg-[#F2EADE] border border-[#D4B483]/35 overflow-hidden">
              {MAP_ROOMS.map((mr) => {
                const active = currentRoom === mr.id;
                const info = ROOM_BY_ID[mr.id];
                return (
                  <button
                    key={mr.id}
                    onClick={() => teleportToRoom(mr.id)}
                    style={{
                      left: `${mr.x}%`,
                      top: `${mr.y}%`,
                      width: `${mr.w}%`,
                      height: `${mr.h}%`,
                      backgroundColor: active ? '#C9A46B' : info.mapColor,
                    }}
                    className={`absolute rounded-lg border transition flex items-center justify-center p-1 text-center leading-tight ${
                      active
                        ? 'border-[#2C221B] text-[#FDFBF7] shadow-md scale-[1.03] z-10'
                        : 'border-[#C9A46B]/55 text-[#3B2E24] hover:border-[#8C6A36]'
                    }`}
                  >
                    <span className="text-[9px] font-display tracking-wider">{mr.short}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1">
              {ROOMS.filter((r) => r.id !== 'foyer').map((r) => (
                <button
                  key={r.id}
                  onClick={() => teleportToRoom(r.id)}
                  className={`flex items-center justify-between px-3 py-1.5 rounded-xl text-left text-xs transition ${
                    currentRoom === r.id
                      ? 'bg-[#C9A46B]/25 text-[#2C221B] font-medium'
                      : 'hover:bg-[#D4B483]/15 text-[#5D4A3A]'
                  }`}
                >
                  <span className="truncate">{r.name}</span>
                  {currentRoom === r.id && <span className="w-2 h-2 rounded-full bg-[#C9A46B] shrink-0" />}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CHAPTER 2027 SPECIAL CTA BUTTON ── */}
      <AnimatePresence>
        {currentRoom === 'newyear' && !celebrationActive && !pauseMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className={`fixed left-1/2 -translate-x-1/2 z-20 ${isMobileUI ? 'top-20' : 'bottom-20'}`}
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={triggerCelebration}
              className="whitespace-nowrap flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#C9A46B] via-[#F0D9A3] to-[#C9A46B] text-[#231A14] font-display text-[11px] sm:text-sm tracking-[0.18em] font-semibold shadow-[0_0_40px_rgba(240,217,163,0.55)]"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              {config.newYear.buttonLabel}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── CELEBRATION MESSAGE OVERLAY (PROGRESSIVE REVEAL) ── */}
      <AnimatePresence>
        {celebrationActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-4 bottom-3 md:bottom-12 z-20 flex flex-col items-center pointer-events-none"
          >
            <div className="max-w-xl w-full max-h-[72vh] overflow-y-auto museum-scroll museum-glass-dark rounded-3xl px-5 py-4 sm:px-9 sm:py-6 text-center pointer-events-auto">
              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.9 }}
                className="font-display text-lg sm:text-2xl tracking-[0.16em] gold-shimmer mb-3"
              >
                {config.newYear.messageTitle}
              </motion.h2>
              <div className="space-y-1 font-serif italic text-sm sm:text-lg text-[#FAF1E4] leading-relaxed">
                {config.newYear.messageLines.map((line, i) => (
                  <motion.p
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.0 + i * 0.75, duration: 0.9 }}
                  >
                    {line}
                  </motion.p>
                ))}
              </div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.0 + config.newYear.messageLines.length * 0.75 + 0.4, duration: 0.9 }}
                className="mt-4 text-xs tracking-[0.25em] uppercase text-[#E2C289]"
              >
                {config.newYear.signature}
              </motion.p>
              <button
                onClick={resetCelebration}
                className="mt-4 px-5 py-1.5 rounded-full border border-[#D4B483]/45 text-[11px] tracking-[0.18em] uppercase text-[#F1E2C8] hover:bg-[#FDFBF7]/10 transition"
              >
                Continuer la visite
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── DESKTOP-ONLY HOVER PROMPT PILL & KEYBOARD HINTS (NEVER shown on smartphones!) ── */}
      {!isMobileUI && (
        <>
          <AnimatePresence>
            {hoveredLabel && !celebrationActive && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="fixed bottom-12 left-1/2 -translate-x-1/2 z-20 pointer-events-none"
              >
                <div className="px-4 py-1.5 rounded-full museum-glass-dark text-[#FAF0DF] text-xs font-serif italic tracking-wide whitespace-nowrap">
                  {hoveredLabel}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showControlsHint && !celebrationActive && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="hidden md:flex fixed bottom-4 left-1/2 -translate-x-1/2 z-10 pointer-events-none"
              >
                <div className={`${glassClass} px-4 py-1.5 rounded-full text-[11px] tracking-wider flex items-center gap-3`}>
                  <span><strong className="font-semibold">ZQSD / WASD</strong> marcher</span>
                  <span className="opacity-40">•</span>
                  <span><strong className="font-semibold">Glisser</strong> tourner la caméra</span>
                  <span className="opacity-40">•</span>
                  <span><strong className="font-semibold">Cliquer</strong> une œuvre ou le sol</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </>
  );
};
