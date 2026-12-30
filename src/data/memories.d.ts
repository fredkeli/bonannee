export type MemoryRoomSlug =
  | 'first-memories'
  | 'beautiful-moments'
  | 'little-things'
  | 'forever-us'
  | 'memory-wall';

export type FrameStyle = 'gold' | 'champagne' | 'walnut' | 'ivory';

export interface MemoryEntry {
  id: number | string;
  image?: string;
  title: string;
  date?: string;
  description?: string;
  story?: string;
  quote?: string;
  room: MemoryRoomSlug;
  frame?: FrameStyle;
  artTheme?: string;
  palette?: [string, string, string] | string[];
}

export const ROOM_KEYS: Record<MemoryRoomSlug, 'salle1' | 'salle2' | 'salle3' | 'salle4' | 'memory-wall'>;
export const memories: MemoryEntry[];
