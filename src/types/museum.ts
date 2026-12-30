export type RoomId =
  | 'foyer'
  | 'atrium'
  | 'salle1'
  | 'salle2'
  | 'salle3'
  | 'salle4'
  | 'memory-wall'
  | 'love-letter'
  | 'promise'
  | 'wishing'
  | 'newyear';

export type GalleryRoomId = 'salle1' | 'salle2' | 'salle3' | 'salle4' | 'memory-wall';

export type FrameStyle = 'gold' | 'champagne' | 'walnut' | 'ivory';

export interface PhotoMemory {
  id: string;
  exhibitionNumber: string; // e.g. "001"
  roomId: GalleryRoomId;
  title: string;
  date?: string;
  description?: string;
  /** Personal narrative behind the photograph ("THE STORY BEHIND THE PICTURE"). */
  story?: string;
  /** Optional poetic quote displayed on the exhibition card. */
  quote?: string;
  /** Museum frame material finish. */
  frame?: FrameStyle;
  /** Image path in public/photos/ (e.g. "/photos/photo-001.jpg") or external/data URL. */
  imageUrl?: string;
  /** Theme index / style seed for the fallback artistic painting. */
  artTheme: string;
  palette: [string, string, string];
  aspect?: 'landscape' | 'portrait' | 'square';
}

export interface BookChapter {
  id: string;
  chapterNumber: string;
  title: string;
  subtitle: string;
  dateLabel: string;
  text: string;
  quote: string;
  artTheme: string;
  palette: [string, string, string];
}

export interface PromiseItem {
  id: string;
  number: string;
  title: string;
  text: string;
}

export interface WishItem {
  id: string;
  author: string;
  text: string;
  category: 'Amour' | 'Voyage' | 'Bonheur' | 'Avenir' | 'Complicité';
  color: string;
}

export interface SecretNote {
  id: string;
  roomId: RoomId;
  position: [number, number, number];
  title: string;
  message: string;
}

export type HairStyle = 'short' | 'wavy' | 'long' | 'bun' | 'bob' | 'curly';
export type OutfitStyle = 'suit' | 'coat' | 'sweater' | 'dress' | 'gown' | 'trench';

export interface CharacterConfig {
  id: 'partnerA' | 'partnerB';
  name: string;
  roleLabel: string;
  skinColor: string;
  hairColor: string;
  hairStyle: HairStyle;
  outfitStyle: OutfitStyle;
  outfitColor: string;
  accentColor: string;
  pantsColor: string;
  shoeColor: string;
  heightScale: number;
  customModelUrl?: string;
  customModelName?: string;
}

export interface LoveLetterConfig {
  title: string;
  salutation: string;
  date: string;
  paragraphs: string[];
  closing: string;
  signature: string;
}

export interface NewYearConfig {
  roomTitle: string;
  subtitle: string;
  targetIsoDate: string; // e.g. "2027-01-01T00:00:00"
  buttonLabel: string;
  messageTitle: string;
  messageLines: string[];
  signature: string;
}

export interface MuseumConfig {
  museumTitle: string;
  museumSubtitle: string;
  museumTagline: string;
  welcomeMessage: string;
  adminPassword: string;
  customMusicUrl?: string;
  celebrationMusicUrl?: string;
  followMode: 'side-by-side' | 'follow';
  leadCharacter: 'partnerA' | 'partnerB';
  characters: {
    partnerA: CharacterConfig;
    partnerB: CharacterConfig;
  };
  photos: PhotoMemory[];
  bookChapters: BookChapter[];
  loveLetter: LoveLetterConfig;
  promises: PromiseItem[];
  wishes: WishItem[];
  secretNotes: SecretNote[];
  newYear: NewYearConfig;
}

export interface RoomRect {
  id: RoomId;
  name: string;
  subtitle: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  spawn: [number, number];
  spawnYaw: number;
  mapColor: string;
}

export interface WalkableZone {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type AppPhase = 'welcome' | 'entering' | 'exploring';

export type ActiveModal =
  | { type: 'none' }
  | { type: 'photo'; photoId: string }
  | { type: 'book' }
  | { type: 'letter' }
  | { type: 'promises' }
  | { type: 'wish'; wishId?: string }
  | { type: 'secret'; secretId: string }
  | { type: 'story' }
  | { type: 'customizer' }
  | { type: 'admin' };

export interface InteractionPrompt {
  id: string;
  label: string;
  sublabel?: string;
  action: () => void;
}
