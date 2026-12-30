import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import {
  ActiveModal,
  AppPhase,
  CharacterConfig,
  MuseumConfig,
  PhotoMemory,
  RoomId,
  WishItem,
} from '../types/museum';
import { DEFAULT_MUSEUM_CONFIG } from '../data/museumConfig';
import { ROOM_BY_ID } from '../data/rooms';
import { museumAudio } from '../utils/audio';
import { DeviceProfile, QualityTier, useDeviceProfile } from '../hooks/useDeviceProfile';
import { NearbyInteractable } from '../utils/interactables';

const STORAGE_KEY = 'the-museum-of-us-config-v2';
const SECRETS_KEY = 'the-museum-of-us-secrets-v1';
const PREFS_KEY = 'the-museum-of-us-prefs-v1';

export interface CharacterRuntimeState {
  x: number;
  z: number;
  yaw: number;
  speed: number;
}

export interface JoystickVector {
  x: number;
  y: number;
}

interface MuseumContextValue {
  config: MuseumConfig;
  updateConfig: (updater: (prev: MuseumConfig) => MuseumConfig) => void;
  resetConfigToDefault: () => void;
  addPhoto: (photo: Omit<PhotoMemory, 'id'>) => void;
  updatePhoto: (id: string, patch: Partial<PhotoMemory>) => void;
  deletePhoto: (id: string) => void;
  addWish: (wish: Omit<WishItem, 'id'>) => WishItem;
  updateCharacter: (id: 'partnerA' | 'partnerB', patch: Partial<CharacterConfig>) => void;

  phase: AppPhase;
  enterMuseum: () => void;
  returnToWelcome: () => void;

  currentRoom: RoomId;
  setCurrentRoom: (room: RoomId) => void;

  activeModal: ActiveModal;
  openModal: (modal: ActiveModal) => void;
  closeModal: () => void;

  hoveredLabel: string | null;
  setHoveredLabel: (label: string | null) => void;

  audioEnabled: boolean;
  toggleAudio: () => void;

  celebrationActive: boolean;
  triggerCelebration: () => void;
  resetCelebration: () => void;

  discoveredSecrets: string[];
  discoverSecret: (id: string) => void;

  nearbyInteractable: NearbyInteractable | null;
  setNearbyInteractable: (item: NearbyInteractable | null) => void;
  triggerNearbyInteraction: () => void;

  device: DeviceProfile;
  autoFollowCamera: boolean;
  setAutoFollowCamera: (on: boolean) => void;
  cameraSensitivity: number;
  setCameraSensitivity: (val: number) => void;
  qualityTier: QualityTier;
  setQualityTier: (tier: QualityTier) => void;
  pauseMenuOpen: boolean;
  setPauseMenuOpen: (open: boolean) => void;
  recenterCamera: () => void;

  teleportToRoom: (roomId: RoomId) => void;
  resetPosition: () => void;

  // High-frequency refs shared with R3F loop (no React re-render per frame!)
  playerStateRef: React.MutableRefObject<CharacterRuntimeState>;
  pendingTeleportRef: React.MutableRefObject<{ x: number; z: number; yaw: number } | null>;
  clickTargetRef: React.MutableRefObject<{ x: number; z: number } | null>;
  joystickRef: React.MutableRefObject<JoystickVector>;
  touchCameraDeltaRef: React.MutableRefObject<{ dx: number; dy: number }>;
  touchPinchDeltaRef: React.MutableRefObject<number>;
  manualLookCooldownRef: React.MutableRefObject<number>;
  cameraOrbitRef: React.MutableRefObject<{ yaw: number; pitch: number; distance: number }>;

  miniMapOpen: boolean;
  setMiniMapOpen: (open: boolean) => void;
  showControlsHint: boolean;
  dismissControlsHint: () => void;
}

const MuseumContext = createContext<MuseumContextValue | null>(null);

function loadStoredConfig(): MuseumConfig {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MUSEUM_CONFIG;
    const parsed = JSON.parse(raw) as Partial<MuseumConfig> & { photosEditedInAdmin?: boolean };
    return {
      ...DEFAULT_MUSEUM_CONFIG,
      ...parsed,
      characters: {
        partnerA: { ...DEFAULT_MUSEUM_CONFIG.characters.partnerA, ...(parsed.characters?.partnerA || {}) },
        partnerB: { ...DEFAULT_MUSEUM_CONFIG.characters.partnerB, ...(parsed.characters?.partnerB || {}) },
      },
      loveLetter: { ...DEFAULT_MUSEUM_CONFIG.loveLetter, ...(parsed.loveLetter || {}) },
      newYear: { ...DEFAULT_MUSEUM_CONFIG.newYear, ...(parsed.newYear || {}) },
      // Always reflect src/data/memories.js unless user explicitly edited photos in the Admin panel
      photos:
        parsed.photosEditedInAdmin && parsed.photos && parsed.photos.length > 0
          ? parsed.photos
          : DEFAULT_MUSEUM_CONFIG.photos,
      bookChapters:
        parsed.bookChapters && parsed.bookChapters.length > 0
          ? parsed.bookChapters
          : DEFAULT_MUSEUM_CONFIG.bookChapters,
      promises:
        parsed.promises && parsed.promises.length > 0 ? parsed.promises : DEFAULT_MUSEUM_CONFIG.promises,
      wishes: parsed.wishes && parsed.wishes.length > 0 ? parsed.wishes : DEFAULT_MUSEUM_CONFIG.wishes,
    };
  } catch {
    return DEFAULT_MUSEUM_CONFIG;
  }
}

function loadStoredSecrets(): string[] {
  try {
    const raw = window.localStorage.getItem(SECRETS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export const MuseumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const device = useDeviceProfile();
  const [config, setConfig] = useState<MuseumConfig>(loadStoredConfig);
  const [phase, setPhase] = useState<AppPhase>('welcome');
  const [currentRoom, setCurrentRoom] = useState<RoomId>('atrium');
  const [activeModal, setActiveModal] = useState<ActiveModal>({ type: 'none' });
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [nearbyInteractable, setNearbyInteractable] = useState<NearbyInteractable | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [celebrationActive, setCelebrationActive] = useState(false);
  const [discoveredSecrets, setDiscoveredSecrets] = useState<string[]>(loadStoredSecrets);
  const [miniMapOpen, setMiniMapOpen] = useState(false);
  const [pauseMenuOpen, setPauseMenuOpen] = useState(false);
  const [showControlsHint, setShowControlsHint] = useState(true);

  const [autoFollowCamera, setAutoFollowCameraState] = useState<boolean>(() => {
    try {
      const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      return typeof p.autoFollowCamera === 'boolean' ? p.autoFollowCamera : true;
    } catch {
      return true;
    }
  });
  const [cameraSensitivity, setCameraSensitivityState] = useState<number>(() => {
    try {
      const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      return typeof p.cameraSensitivity === 'number' ? p.cameraSensitivity : 1.0;
    } catch {
      return 1.0;
    }
  });
  const [qualityTier, setQualityTierState] = useState<QualityTier>(() => {
    try {
      const p = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      if (p.qualityTier === 'eco' || p.qualityTier === 'balanced' || p.qualityTier === 'high') return p.qualityTier;
    } catch {
      // ignore
    }
    return device.recommendedQuality;
  });

  const savePrefs = useCallback((patch: Record<string, unknown>) => {
    try {
      const cur = JSON.parse(window.localStorage.getItem(PREFS_KEY) || '{}');
      window.localStorage.setItem(PREFS_KEY, JSON.stringify({ ...cur, ...patch }));
    } catch {
      // ignore
    }
  }, []);

  const setAutoFollowCamera = useCallback(
    (on: boolean) => {
      setAutoFollowCameraState(on);
      savePrefs({ autoFollowCamera: on });
    },
    [savePrefs]
  );

  const setCameraSensitivity = useCallback(
    (val: number) => {
      setCameraSensitivityState(val);
      savePrefs({ cameraSensitivity: val });
    },
    [savePrefs]
  );

  const setQualityTier = useCallback(
    (tier: QualityTier) => {
      setQualityTierState(tier);
      savePrefs({ qualityTier: tier });
    },
    [savePrefs]
  );

  const playerStateRef = useRef<CharacterRuntimeState>({ x: 0, z: 10.6, yaw: 0, speed: 0 });
  const pendingTeleportRef = useRef<{ x: number; z: number; yaw: number } | null>(null);
  const clickTargetRef = useRef<{ x: number; z: number } | null>(null);
  const joystickRef = useRef<JoystickVector>({ x: 0, y: 0 });
  const touchCameraDeltaRef = useRef<{ dx: number; dy: number }>({ dx: 0, dy: 0 });
  const touchPinchDeltaRef = useRef<number>(0);
  const manualLookCooldownRef = useRef<number>(0);
  const cameraOrbitRef = useRef<{ yaw: number; pitch: number; distance: number }>({
    yaw: 0,
    pitch: 0.24,
    distance: 6.2,
  });

  // Persist config safely (ignoring quota errors if huge uploaded images fill localStorage)
  useEffect(() => {
    museumAudio.setCustomUrls(config.customMusicUrl, config.celebrationMusicUrl);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Storage quota exceeded (e.g. huge custom images) — keep in memory safely
    }
  }, [config]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SECRETS_KEY, JSON.stringify(discoveredSecrets));
    } catch {
      // ignore
    }
  }, [discoveredSecrets]);

  const updateConfig = useCallback((updater: (prev: MuseumConfig) => MuseumConfig) => {
    setConfig((prev) => updater(prev));
  }, []);

  const resetConfigToDefault = useCallback(() => {
    setConfig(DEFAULT_MUSEUM_CONFIG);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const addPhoto = useCallback((photo: Omit<PhotoMemory, 'id'>) => {
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setConfig((prev) => ({
      ...prev,
      photosEditedInAdmin: true,
      photos: [...prev.photos, { ...photo, id }],
    } as MuseumConfig));
  }, []);

  const updatePhoto = useCallback((id: string, patch: Partial<PhotoMemory>) => {
    setConfig((prev) => ({
      ...prev,
      photosEditedInAdmin: true,
      photos: prev.photos.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    } as MuseumConfig));
  }, []);

  const deletePhoto = useCallback((id: string) => {
    setConfig((prev) => ({
      ...prev,
      photosEditedInAdmin: true,
      photos: prev.photos.filter((p) => p.id !== id),
    } as MuseumConfig));
  }, []);

  const addWish = useCallback((wish: Omit<WishItem, 'id'>): WishItem => {
    const created: WishItem = { ...wish, id: `w-${Date.now()}` };
    setConfig((prev) => ({ ...prev, wishes: [...prev.wishes, created] }));
    return created;
  }, []);

  const updateCharacter = useCallback((id: 'partnerA' | 'partnerB', patch: Partial<CharacterConfig>) => {
    setConfig((prev) => ({
      ...prev,
      characters: {
        ...prev.characters,
        [id]: { ...prev.characters[id], ...patch },
      },
    }));
  }, []);

  const toggleAudio = useCallback(() => {
    const next = museumAudio.toggle();
    setAudioEnabled(next);
  }, []);

  const enterMuseum = useCallback(() => {
    setActiveModal({ type: 'none' });
    setPhase('entering');
    if (!museumAudio.isEnabled()) {
      museumAudio.setEnabled(true);
      setAudioEnabled(true);
    }
    museumAudio.playChime(523.25);
    window.setTimeout(() => {
      pendingTeleportRef.current = { x: 0, z: 10.6, yaw: 0 };
      cameraOrbitRef.current = { yaw: 0, pitch: 0.24, distance: 6.2 };
      setCurrentRoom('atrium');
      setPhase('exploring');
    }, 3400);
  }, []);

  const returnToWelcome = useCallback(() => {
    setActiveModal({ type: 'none' });
    setCelebrationActive(false);
    museumAudio.setMode('romantic');
    setPhase('welcome');
    pendingTeleportRef.current = { x: 0, z: 10.6, yaw: 0 };
    cameraOrbitRef.current = { yaw: 0, pitch: 0.24, distance: 6.2 };
  }, []);

  const openModal = useCallback((modal: ActiveModal) => {
    setActiveModal(modal);
    if (modal.type === 'book') museumAudio.playPageFlip();
    else if (modal.type === 'photo' || modal.type === 'letter' || modal.type === 'promises') {
      museumAudio.playChime(587.33);
    } else if (modal.type === 'wish') {
      museumAudio.playChime(783.99);
    } else if (modal.type === 'secret') {
      museumAudio.playChime(880);
    }
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal({ type: 'none' });
  }, []);

  const triggerCelebration = useCallback(() => {
    setCelebrationActive(true);
    museumAudio.setMode('celebration');
    museumAudio.playFireworkBurst();
  }, []);

  const resetCelebration = useCallback(() => {
    setCelebrationActive(false);
    museumAudio.setMode('romantic');
  }, []);

  const discoverSecret = useCallback((id: string) => {
    setDiscoveredSecrets((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const triggerNearbyInteraction = useCallback(() => {
    if (!nearbyInteractable) return;
    const item = nearbyInteractable;
    if (item.kind === 'photo' && item.targetId) openModal({ type: 'photo', photoId: item.targetId });
    else if (item.kind === 'book') openModal({ type: 'book' });
    else if (item.kind === 'letter') openModal({ type: 'letter' });
    else if (item.kind === 'promises') openModal({ type: 'promises' });
    else if (item.kind === 'wish') openModal({ type: 'wish', wishId: item.targetId });
    else if (item.kind === 'secret' && item.targetId) {
      discoverSecret(item.targetId);
      openModal({ type: 'secret', secretId: item.targetId });
    } else if (item.kind === 'newyear') {
      triggerCelebration();
    }
  }, [nearbyInteractable, openModal, discoverSecret, triggerCelebration]);

  const recenterCamera = useCallback(() => {
    cameraOrbitRef.current.yaw = playerStateRef.current.yaw;
    cameraOrbitRef.current.pitch = 0.24;
    cameraOrbitRef.current.distance = device.isPortrait ? 7.0 : 6.2;
    manualLookCooldownRef.current = 0;
  }, [device.isPortrait]);

  const teleportToRoom = useCallback((roomId: RoomId) => {
    const room = ROOM_BY_ID[roomId];
    if (!room) return;
    clickTargetRef.current = null;
    pendingTeleportRef.current = { x: room.spawn[0], z: room.spawn[1], yaw: room.spawnYaw };
    cameraOrbitRef.current.yaw = room.spawnYaw;
    setCurrentRoom(roomId);
    setMiniMapOpen(false);
    setPauseMenuOpen(false);
    museumAudio.playChime(523.25);
  }, []);

  const resetPosition = useCallback(() => {
    clickTargetRef.current = null;
    pendingTeleportRef.current = { x: 0, z: 10.6, yaw: 0 };
    cameraOrbitRef.current = { yaw: 0, pitch: 0.24, distance: device.isPortrait ? 7.0 : 6.2 };
    setCurrentRoom('atrium');
    setPauseMenuOpen(false);
    museumAudio.playChime(440);
  }, [device.isPortrait]);

  const dismissControlsHint = useCallback(() => setShowControlsHint(false), []);

  return (
    <MuseumContext.Provider
      value={{
        config,
        updateConfig,
        resetConfigToDefault,
        addPhoto,
        updatePhoto,
        deletePhoto,
        addWish,
        updateCharacter,
        phase,
        enterMuseum,
        returnToWelcome,
        currentRoom,
        setCurrentRoom,
        activeModal,
        openModal,
        closeModal,
        hoveredLabel,
        setHoveredLabel,
        audioEnabled,
        toggleAudio,
        celebrationActive,
        triggerCelebration,
        resetCelebration,
        discoveredSecrets,
        discoverSecret,
        nearbyInteractable,
        setNearbyInteractable,
        triggerNearbyInteraction,
        device,
        autoFollowCamera,
        setAutoFollowCamera,
        cameraSensitivity,
        setCameraSensitivity,
        qualityTier,
        setQualityTier,
        pauseMenuOpen,
        setPauseMenuOpen,
        recenterCamera,
        teleportToRoom,
        resetPosition,
        playerStateRef,
        pendingTeleportRef,
        clickTargetRef,
        joystickRef,
        touchCameraDeltaRef,
        touchPinchDeltaRef,
        manualLookCooldownRef,
        cameraOrbitRef,
        miniMapOpen,
        setMiniMapOpen,
        showControlsHint,
        dismissControlsHint,
      }}
    >
      {children}
    </MuseumContext.Provider>
  );
};

export function useMuseum(): MuseumContextValue {
  const ctx = useContext(MuseumContext);
  if (!ctx) throw new Error('useMuseum must be used within MuseumProvider');
  return ctx;
}
