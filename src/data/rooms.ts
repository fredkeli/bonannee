import { RoomId, RoomRect, WalkableZone, GalleryRoomId } from '../types/museum';

export const WALL_HEIGHT = 7.4;
export const NEWYEAR_WALL_HEIGHT = 11.2;
export const WALL_THICKNESS = 0.45;
export const DOOR_Z = 13;

export const ROOMS: RoomRect[] = [
  {
    id: 'foyer',
    name: 'PARVIS DU MUSÉE',
    subtitle: 'Bienvenue dans notre histoire',
    minX: -8,
    maxX: 8,
    minZ: 13,
    maxZ: 25,
    spawn: [0, 18.5],
    spawnYaw: 0,
    mapColor: '#EFE6D5',
  },
  {
    id: 'atrium',
    name: 'GRAND ATRIUM',
    subtitle: 'Le Livre de Notre Histoire',
    minX: -7,
    maxX: 7,
    minZ: -2,
    maxZ: 13,
    spawn: [0, 9.8],
    spawnYaw: 0,
    mapColor: '#EBDDC4',
  },
  {
    id: 'salle1',
    name: 'SALLE 1 : OUR FIRST MEMORIES',
    subtitle: 'Nos premiers souvenirs ensemble',
    minX: -24,
    maxX: -7,
    minZ: -1,
    maxZ: 13,
    spawn: [-12.5, 5.5],
    spawnYaw: Math.PI / 2,
    mapColor: '#F1E4DE',
  },
  {
    id: 'salle2',
    name: 'SALLE 2 : THE BEAUTIFUL MOMENTS',
    subtitle: 'Voyages, rires et instants magiques',
    minX: 7,
    maxX: 24,
    minZ: -1,
    maxZ: 13,
    spawn: [12.5, 5.5],
    spawnYaw: -Math.PI / 2,
    mapColor: '#F0E6D2',
  },
  {
    id: 'salle3',
    name: 'SALLE 3 : THE LITTLE THINGS',
    subtitle: 'Les petits bonheurs du quotidien',
    minX: -7,
    maxX: 7,
    minZ: -17,
    maxZ: -2,
    spawn: [0, -6.5],
    spawnYaw: 0,
    mapColor: '#EBE3D5',
  },
  {
    id: 'memory-wall',
    name: 'THE MEMORY WALL',
    subtitle: 'Une mosaïque de nos instants',
    minX: -21,
    maxX: -7,
    minZ: -16,
    maxZ: -3,
    spawn: [-12, -9.5],
    spawnYaw: Math.PI / 2,
    mapColor: '#EEDCD6',
  },
  {
    id: 'love-letter',
    name: 'THE LOVE LETTER ROOM',
    subtitle: 'Une lettre écrite à la lueur des bougies',
    minX: 7,
    maxX: 21,
    minZ: -16,
    maxZ: -3,
    spawn: [11.5, -9.5],
    spawnYaw: -Math.PI / 2,
    mapColor: '#F0DFD8',
  },
  {
    id: 'salle4',
    name: 'SALLE 4 : FOREVER US',
    subtitle: 'Nos plus précieux souvenirs',
    minX: -7,
    maxX: 7,
    minZ: -32,
    maxZ: -17,
    spawn: [0, -21.5],
    spawnYaw: 0,
    mapColor: '#E9DEC8',
  },
  {
    id: 'promise',
    name: 'THE PROMISE ROOM',
    subtitle: 'What I promise you for the future...',
    minX: -21,
    maxX: -7,
    minZ: -31,
    maxZ: -18,
    spawn: [-11.5, -24.5],
    spawnYaw: Math.PI / 2,
    mapColor: '#EBD9D7',
  },
  {
    id: 'wishing',
    name: 'THE WISHING ROOM',
    subtitle: 'L’arbre lumineux de nos vœux',
    minX: 7,
    maxX: 21,
    minZ: -31,
    maxZ: -18,
    spawn: [10.8, -24.5],
    spawnYaw: -Math.PI / 2,
    mapColor: '#DFDFEC',
  },
  {
    id: 'newyear',
    name: 'CHAPTER 2027 — A NEW BEGINNING',
    subtitle: 'Another year, another chapter of our story.',
    minX: -13,
    maxX: 13,
    minZ: -54,
    maxZ: -32,
    spawn: [0, -35.8],
    spawnYaw: 0,
    mapColor: '#D9C08B',
  },
];

export const ROOM_BY_ID: Record<RoomId, RoomRect> = ROOMS.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RoomId, RoomRect>
);

export const WALKABLE_ZONES: WalkableZone[] = [
  // Interior rooms (shrunk by small radius margin so avatars never kiss walls)
  { minX: -6.1, maxX: 6.1, minZ: -1.6, maxZ: 12.1 }, // atrium
  { minX: -23.1, maxX: -7.7, minZ: -0.2, maxZ: 12.1 }, // salle1
  { minX: 7.7, maxX: 23.1, minZ: -0.2, maxZ: 12.1 }, // salle2
  { minX: -6.1, maxX: 6.1, minZ: -16.6, maxZ: -2.4 }, // salle3
  { minX: -20.1, maxX: -7.7, minZ: -15.1, maxZ: -3.9 }, // memory-wall
  { minX: 7.7, maxX: 20.1, minZ: -15.1, maxZ: -3.9 }, // love-letter
  { minX: -6.1, maxX: 6.1, minZ: -31.6, maxZ: -17.4 }, // salle4
  { minX: -20.1, maxX: -7.7, minZ: -30.1, maxZ: -18.9 }, // promise
  { minX: 7.7, maxX: 20.1, minZ: -30.1, maxZ: -18.9 }, // wishing
  { minX: -12.0, maxX: 12.0, minZ: -52.8, maxZ: -32.4 }, // newyear

  // Doorway corridors (bridging walls cleanly)
  { minX: -8.6, maxX: -5.5, minZ: 3.6, maxZ: 7.4 }, // atrium <-> salle1
  { minX: 5.5, maxX: 8.6, minZ: 3.6, maxZ: 7.4 }, // atrium <-> salle2
  { minX: -2.4, maxX: 2.4, minZ: -3.2, maxZ: -0.8 }, // atrium <-> salle3
  { minX: -8.6, maxX: -5.5, minZ: -11.4, maxZ: -7.6 }, // salle3 <-> memory-wall
  { minX: 5.5, maxX: 8.6, minZ: -11.4, maxZ: -7.6 }, // salle3 <-> love-letter
  { minX: -2.4, maxX: 2.4, minZ: -18.2, maxZ: -15.8 }, // salle3 <-> salle4
  { minX: -8.6, maxX: -5.5, minZ: -26.4, maxZ: -22.6 }, // salle4 <-> promise
  { minX: 5.5, maxX: 8.6, minZ: -26.4, maxZ: -22.6 }, // salle4 <-> wishing
  { minX: -3.4, maxX: 3.4, minZ: -33.2, maxZ: -30.8 }, // salle4 <-> newyear
];

// Circular / rectangular solid obstacle exclusions (pedestals, tree, table, chairs)
export interface CircleObstacle {
  x: number;
  z: number;
  radius: number;
}

export const OBSTACLES: CircleObstacle[] = [
  { x: 0, z: 5.2, radius: 1.55 }, // Book pedestal in Atrium
  { x: 14.2, z: -9.5, radius: 1.45 }, // Love letter table & chair
  { x: -14.2, z: -24.5, radius: 1.1 }, // Coffee table in Promise room
  { x: 14.0, z: -24.5, radius: 1.65 }, // Wishing tree trunk & rim
  { x: -7.2, z: -47.2, radius: 3.05 }, // Grand New Year tree (left)
  { x: 7.2, z: -47.2, radius: 2.35 }, // Champagne festive sculpture tree (right)
  { x: 0, z: -38.8, radius: 0.95 }, // New Year chapter pedestal
];

export function isWalkable(x: number, z: number): boolean {
  const insideZone = WALKABLE_ZONES.some(
    (zone) => x >= zone.minX && x <= zone.maxX && z >= zone.minZ && z <= zone.maxZ
  );
  if (!insideZone) return false;
  for (const obs of OBSTACLES) {
    const dx = x - obs.x;
    const dz = z - obs.z;
    if (dx * dx + dz * dz < obs.radius * obs.radius) return false;
  }
  return true;
}

export function getRoomAt(x: number, z: number): RoomId {
  for (const room of ROOMS) {
    if (x >= room.minX && x <= room.maxX && z >= room.minZ && z <= room.maxZ) {
      return room.id;
    }
  }
  return 'atrium';
}

export interface FrameSlot {
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
}

const FRAME_Y = 3.05;

/** Curated frame wall positions for every main gallery and the Memory Wall. */
export const GALLERY_FRAME_SLOTS: Record<Exclude<GalleryRoomId, 'memory-wall'>, FrameSlot[]> = {
  salle1: [
    // North wall (z = -0.78, facing +Z)
    { position: [-20.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    { position: [-15.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    { position: [-10.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    // West wall (x = -23.74, facing +X)
    { position: [-23.74, FRAME_Y, 2.8], rotationY: Math.PI / 2, width: 2.4, height: 1.85 },
    { position: [-23.74, FRAME_Y, 8.8], rotationY: Math.PI / 2, width: 2.4, height: 1.85 },
    // South wall (z = 12.74, facing -Z)
    { position: [-10.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
    { position: [-15.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
    { position: [-20.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
  ],
  salle2: [
    // North wall (z = -0.74, facing +Z)
    { position: [10.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    { position: [15.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    { position: [20.5, FRAME_Y, -0.74], rotationY: 0, width: 2.5, height: 1.85 },
    // East wall (x = 23.74, facing -X)
    { position: [23.74, FRAME_Y, 2.8], rotationY: -Math.PI / 2, width: 2.4, height: 1.85 },
    { position: [23.74, FRAME_Y, 8.8], rotationY: -Math.PI / 2, width: 2.4, height: 1.85 },
    // South wall (z = 12.74, facing -Z)
    { position: [20.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
    { position: [15.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
    { position: [10.5, FRAME_Y, 12.74], rotationY: Math.PI, width: 2.5, height: 1.85 },
  ],
  salle3: [
    // South wall piers (z = -2.26, facing -Z)
    { position: [-5.1, FRAME_Y, -2.26], rotationY: Math.PI, width: 2.0, height: 1.55 },
    { position: [5.1, FRAME_Y, -2.26], rotationY: Math.PI, width: 2.0, height: 1.55 },
    // West wall piers (x = -6.74, facing +X)
    { position: [-6.74, FRAME_Y, -4.5], rotationY: Math.PI / 2, width: 2.1, height: 1.6 },
    { position: [-6.74, FRAME_Y, -14.5], rotationY: Math.PI / 2, width: 2.1, height: 1.6 },
    // East wall piers (x = 6.74, facing -X)
    { position: [6.74, FRAME_Y, -4.5], rotationY: -Math.PI / 2, width: 2.1, height: 1.6 },
    { position: [6.74, FRAME_Y, -14.5], rotationY: -Math.PI / 2, width: 2.1, height: 1.6 },
    // North wall piers (z = -16.74, facing +Z)
    { position: [-5.1, FRAME_Y, -16.74], rotationY: 0, width: 2.0, height: 1.55 },
    { position: [5.1, FRAME_Y, -16.74], rotationY: 0, width: 2.0, height: 1.55 },
  ],
  salle4: [
    // South wall piers (z = -17.26, facing -Z)
    { position: [-5.1, FRAME_Y, -17.26], rotationY: Math.PI, width: 2.0, height: 1.55 },
    { position: [5.1, FRAME_Y, -17.26], rotationY: Math.PI, width: 2.0, height: 1.55 },
    // West wall piers (x = -6.74, facing +X)
    { position: [-6.74, FRAME_Y, -19.5], rotationY: Math.PI / 2, width: 2.1, height: 1.6 },
    { position: [-6.74, FRAME_Y, -29.5], rotationY: Math.PI / 2, width: 2.1, height: 1.6 },
    // East wall piers (x = 6.74, facing -X)
    { position: [6.74, FRAME_Y, -19.5], rotationY: -Math.PI / 2, width: 2.1, height: 1.6 },
    { position: [6.74, FRAME_Y, -29.5], rotationY: -Math.PI / 2, width: 2.1, height: 1.6 },
    // North wall piers (z = -31.74, facing +Z)
    { position: [-5.5, FRAME_Y, -31.74], rotationY: 0, width: 1.85, height: 1.5 },
    { position: [5.5, FRAME_Y, -31.74], rotationY: 0, width: 1.85, height: 1.5 },
  ],
};

/**
 * Returns a 3D wall frame slot for any photo index in a gallery.
 * Uses the 8 curated primary eye-level slots first, then automatically
 * arranges additional salon-hung frames (upper tier / extra bays) so
 * adding 24, 50, or 100+ photos in src/data/memories.js works seamlessly.
 */
export function getGallerySlot(roomId: Exclude<GalleryRoomId, 'memory-wall'>, index: number): FrameSlot {
  const baseSlots = GALLERY_FRAME_SLOTS[roomId];
  if (index < baseSlots.length) return baseSlots[index];

  // Salon-style upper gallery tier & secondary offsets above/between primary frames
  const extraIdx = index - baseSlots.length;
  const base = baseSlots[extraIdx % baseSlots.length];
  const tier = Math.floor(extraIdx / baseSlots.length) + 1;
  return {
    position: [base.position[0], base.position[1] + tier * 2.78, base.position[2]],
    rotationY: base.rotationY,
    width: Math.max(base.width * 0.72, 1.45),
    height: Math.max(base.height * 0.72, 1.12),
  };
}

/** Generate balanced salon positions on the Memory Wall (supports 20 primary + overflow onto side walls). */
export function getMemoryWallSlot(index: number): FrameSlot {
  if (index < 20) {
    const cols = 5;
    const col = index % cols;
    const row = Math.floor(index / cols);
    const startZ = -13.6;
    const stepZ = 2.05;
    const startY = 4.65;
    const stepY = -1.06;
    const zJitter = ((index * 17) % 5 - 2) * 0.04;
    const yJitter = ((index * 13) % 5 - 2) * 0.03;
    return {
      position: [-20.68, startY + row * stepY + yJitter, startZ + col * stepZ + zJitter],
      rotationY: Math.PI / 2,
      width: 1.28,
      height: 0.92,
    };
  }

  // Overflow polaroids wrap gracefully onto the North (z=-15.7) and South (z=-3.3) walls
  const extra = index - 20;
  const isNorth = extra % 2 === 0;
  const sub = Math.floor(extra / 2);
  const col = sub % 5;
  const row = Math.floor(sub / 5);
  return {
    position: [-18.2 + col * 2.1, 4.4 - row * 1.1, isNorth ? -15.72 : -3.28],
    rotationY: isNorth ? 0 : Math.PI,
    width: 1.24,
    height: 0.9,
  };
}
