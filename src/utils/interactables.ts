import { MuseumConfig } from '../types/museum';
import { getGallerySlot, getMemoryWallSlot } from '../data/rooms';

export interface NearbyInteractable {
  id: string;
  label: string;
  kind: 'photo' | 'book' | 'letter' | 'promises' | 'wish' | 'secret' | 'newyear';
  targetId?: string;
  distance: number;
}

/**
 * Finds the closest interactive object (painting, memory wall photo, book,
 * love letter, promises, wishing tree, secret note, or New Year pedestal)
 * within interaction range of the player character.
 */
export function findNearestInteractable(
  px: number,
  pz: number,
  config: MuseumConfig
): NearbyInteractable | null {
  let best: NearbyInteractable | null = null;
  const consider = (item: NearbyInteractable, maxRange: number) => {
    if (item.distance <= maxRange && (!best || item.distance < best.distance)) {
      best = item;
    }
  };

  // 1. Book of Our Story (Atrium)
  consider(
    {
      id: 'book-pedestal',
      label: 'Le Livre de Notre Histoire',
      kind: 'book',
      distance: Math.hypot(px - 0, pz - 5.2),
    },
    3.5
  );

  // 2. Love Letter Table (Love Letter Room)
  consider(
    {
      id: 'love-letter-table',
      label: 'Lire la lettre d’amour',
      kind: 'letter',
      distance: Math.hypot(px - 14.2, pz - -9.5),
    },
    3.5
  );

  // 3. Promise Room Table / Plaque
  consider(
    {
      id: 'promise-center',
      label: 'Nos promesses d’avenir',
      kind: 'promises',
      distance: Math.hypot(px - -14.2, pz - -24.5),
    },
    3.8
  );

  // 4. Wishing Room Tree (opens nearest wish + allows adding new wish)
  const wishDist = Math.hypot(px - 14.0, pz - -24.5);
  if (wishDist <= 4.3 && config.wishes.length > 0) {
    consider(
      {
        id: 'wishing-tree',
        label: 'Arbre aux souhaits 2027',
        kind: 'wish',
        targetId: config.wishes[0].id,
        distance: wishDist,
      },
      4.3
    );
  }

  // 5. Chapter 2027 New Year Pedestal
  consider(
    {
      id: 'newyear-pedestal',
      label: config.newYear.buttonLabel,
      kind: 'newyear',
      distance: Math.hypot(px - 0, pz - -38.8),
    },
    3.4
  );

  // 6. Secret Romantic Notes
  for (const sec of config.secretNotes) {
    consider(
      {
        id: `secret-${sec.id}`,
        label: sec.title,
        kind: 'secret',
        targetId: sec.id,
        distance: Math.hypot(px - sec.position[0], pz - sec.position[2]),
      },
      2.65
    );
  }

  // 7. Gallery Paintings (Salles 1–4, supports dynamic 24/50/100+ expansion)
  (['salle1', 'salle2', 'salle3', 'salle4'] as const).forEach((roomId) => {
    const photos = config.photos.filter((p) => p.roomId === roomId);
    photos.forEach((photo, idx) => {
      const slot = getGallerySlot(roomId, idx);
      consider(
        {
          id: photo.id,
          label: `Nº ${photo.exhibitionNumber} — ${photo.title}`,
          kind: 'photo',
          targetId: photo.id,
          distance: Math.hypot(px - slot.position[0], pz - slot.position[2]),
        },
        3.55
      );
    });
  });

  // 8. Memory Wall Polaroids (closest one when standing near the wall)
  if (px < -15.5 && pz > -15.5 && pz < -3.5) {
    const wallPhotos = config.photos.filter((p) => p.roomId === 'memory-wall');
    wallPhotos.forEach((photo, idx) => {
      const slot = getMemoryWallSlot(idx);
      consider(
        {
          id: photo.id,
          label: `Souvenir — ${photo.title}`,
          kind: 'photo',
          targetId: photo.id,
          distance: Math.hypot(px - slot.position[0], pz - slot.position[2]),
        },
        4.2
      );
    });
  }

  return best;
}
