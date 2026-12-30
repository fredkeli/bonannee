import { MuseumConfig, PhotoMemory } from '../types/museum';
import { memories, ROOM_KEYS } from './memories';

const DEFAULT_PALETTES: [string, string, string][] = [
  ['#F2D3C4', '#D4A88E', '#5A4136'],
  ['#E9D5BD', '#B7926D', '#473325'],
  ['#F5E8E3', '#DEB2AD', '#7B8A6A'],
  ['#2F3142', '#D8B47F', '#F4DFB8'],
  ['#E0E4DA', '#A4B09B', '#4B5546'],
];

const DEFAULT_THEMES = [
  'sunset-couple',
  'cafe',
  'bouquet',
  'beach-sunset',
  'paris',
  'starfield',
  'autumn',
  'candles',
];

const mappedMemories: PhotoMemory[] = memories.map((m, idx) => {
  const num = String(m.id ?? idx + 1).padStart(3, '0');
  const roomId = ROOM_KEYS[m.room] ?? 'salle1';
  const pal = (m.palette && m.palette.length === 3
    ? m.palette
    : DEFAULT_PALETTES[idx % DEFAULT_PALETTES.length]) as [string, string, string];
  return {
    id: `mem-${num}`,
    exhibitionNumber: num,
    roomId,
    title: m.title || `Souvenir Nº ${num}`,
    date: m.date || undefined,
    description: m.description || undefined,
    story: m.story || undefined,
    quote: m.quote || undefined,
    frame: m.frame || 'gold',
    imageUrl: m.image || undefined,
    artTheme: m.artTheme || DEFAULT_THEMES[idx % DEFAULT_THEMES.length],
    palette: pal,
  };
});

/**
 * CONFIGURATION CENTRALISÉE — THE MUSEUM OF US
 * --------------------------------------------
 * Les photographies sont centralisées dans `src/data/memories.js`.
 * Déposez vos photos dans `public/photos/` et éditez `src/data/memories.js` !
 */
export const DEFAULT_MUSEUM_CONFIG: MuseumConfig = {
  museumTitle: 'THE MUSEUM OF US',
  museumSubtitle: 'A journey through our memories.',
  museumTagline: 'Deux personnes, une histoire, des milliers de souvenirs.',
  welcomeMessage:
    '« Bienvenue dans notre histoire. Chaque tableau raconte un moment, chaque souvenir est une œuvre d’art. »',
  adminPassword: 'museum2027',
  customMusicUrl: '',
  celebrationMusicUrl: '',
  followMode: 'side-by-side',
  leadCharacter: 'partnerA',

  characters: {
    partnerA: {
      id: 'partnerA',
      name: 'Moi',
      roleLabel: 'Premier personnage',
      skinColor: '#E8C2A2',
      hairColor: '#2E2119',
      hairStyle: 'short',
      outfitStyle: 'suit',
      outfitColor: '#3A322C',
      accentColor: '#C9A46B',
      pantsColor: '#2A2522',
      shoeColor: '#1E1916',
      heightScale: 1.03,
    },
    partnerB: {
      id: 'partnerB',
      name: 'Mon Amour',
      roleLabel: 'Deuxième personnage',
      skinColor: '#F0CEB2',
      hairColor: '#4A3123',
      hairStyle: 'wavy',
      outfitStyle: 'dress',
      outfitColor: '#DFB6B0',
      accentColor: '#E8D5B0',
      pantsColor: '#DFB6B0',
      shoeColor: '#C9A46B',
      heightScale: 0.96,
    },
  },

  photos: mappedMemories,

  bookChapters: [
    {
      id: 'ch-1',
      chapterNumber: 'I',
      title: 'Notre rencontre',
      subtitle: 'Le hasard qui a tout changé',
      dateLabel: 'Le commencement',
      text: 'Parmi des millions de chemins possibles, les nôtres se sont croisés au moment exact où nos cœurs étaient prêts à reconnaître quelque chose de rare. En un regard, une douceur nouvelle s’est installée dans ma vie.',
      quote: '« Certaines rencontres ressemblent à un retour à la maison. »',
      artTheme: 'sunset-couple',
      palette: ['#F2D3C4', '#D4A88E', '#5A4136'],
    },
    {
      id: 'ch-2',
      chapterNumber: 'II',
      title: 'Nos premières conversations',
      subtitle: 'Des mots qui ne finissaient jamais',
      dateLabel: 'Les premiers échanges',
      text: 'Les minutes devenaient des heures. Chaque message faisait naître un sourire discret, chaque appel retardait le sommeil. Nous découvrions avec émerveillement combien nos âmes se répondaient naturellement.',
      quote: '« Parler avec toi a toujours été mon endroit préféré. »',
      artTheme: 'cafe',
      palette: ['#E9D5BD', '#B7926D', '#473325'],
    },
    {
      id: 'ch-3',
      chapterNumber: 'III',
      title: 'Nos premiers moments ensemble',
      subtitle: 'Apprendre à marcher côte à côte',
      dateLabel: 'Les débuts',
      text: 'Les premières balades main dans la main, les rires spontanés, les silences qui n’étaient jamais gênants. Chaque souvenir semblait prendre immédiatement une place précieuse dans mon esprit.',
      quote: '« Tu as transformé des jours ordinaires en poèmes. »',
      artTheme: 'bouquet',
      palette: ['#F5E8E3', '#DEB2AD', '#7B8A6A'],
    },
    {
      id: 'ch-4',
      chapterNumber: 'IV',
      title: 'Nos aventures',
      subtitle: 'Collectionner des horizons à deux',
      dateLabel: 'Nos voyages & échappées',
      text: 'Des couchers de soleil au bord de la mer aux ruelles illuminées le soir, nous avons découvert que le plus beau des voyages n’est pas la destination, mais la personne avec qui l’on regarde le paysage.',
      quote: '« Partout où tu es, c’est là que je veux aller. »',
      artTheme: 'paris',
      palette: ['#E9C9C0', '#8E757A', '#D9B67A'],
    },
    {
      id: 'ch-5',
      chapterNumber: 'V',
      title: 'Nos difficultés surmontées',
      subtitle: 'Plus forts après chaque tempête',
      dateLabel: 'Notre force',
      text: 'Il y a eu des jours plus gris, des doutes et des fatigues. Mais à chaque fois, nous avons choisi la tendresse, l’écoute et la patience. Nous en sommes sortis plus proches, plus solides, et encore plus sûrs de nous.',
      quote: '« L’amour vrai n’évite pas les vagues : il apprend à danser sous la pluie. »',
      artTheme: 'lighthouse',
      palette: ['#3E4959', '#9AA6B3', '#F0D39A'],
    },
    {
      id: 'ch-6',
      chapterNumber: 'VI',
      title: 'Nos projets',
      subtitle: 'Bâtir un refuge qui nous ressemble',
      dateLabel: 'Aujourd’hui & demain',
      text: 'Nos conversations s’ouvrent désormais sur l’avenir : un chez-nous rempli de lumière, des matins paisibles, des célébrations familiales, des rituels tendres et mille petits bonheurs à cultiver.',
      quote: '« Construire avec toi est mon plus beau projet de vie. »',
      artTheme: 'archway',
      palette: ['#EFE4D1', '#C8AC83', '#6C5947'],
    },
    {
      id: 'ch-7',
      chapterNumber: 'VII',
      title: 'Nos rêves pour l’avenir',
      subtitle: 'Les pages blanches devant nous',
      dateLabel: '2027 et au-delà',
      text: 'Que les années à venir nous apportent de nouvelles villes à explorer, de nouveaux éclats de rire, la santé, la paix et surtout cette même lumière dans nos yeux lorsque nous nous regardons.',
      quote: '« Et ce n’est encore que le début de notre histoire. »',
      artTheme: 'new-dawn',
      palette: ['#F8E5C7', '#DAA96B', '#8E6254'],
    },
  ],

  loveLetter: {
    title: 'Ma lettre pour toi',
    salutation: 'Mon amour,',
    date: '31 Décembre 2026',
    paragraphs: [
      'Si j’ai imaginé ce musée, c’est parce que nos souvenirs méritent bien plus que de dormir dans un téléphone. Ils méritent la lumière dorée, le marbre, le silence respectueux d’une grande galerie… car à mes yeux, chacun de nos instants est une œuvre d’art.',
      'Merci pour ta douceur dans mes jours difficiles, pour ton rire qui éclaire nos pièces, pour ta patience infinie et pour la façon si naturelle que tu as de me faire croire en la beauté du monde.',
      'En marchant à tes côtés à travers chaque salle, j’ai compris combien nous avons déjà parcouru de chemin — et combien mon cœur a hâte d’accrocher des centaines d’autres tableaux avec toi.',
      'Cette nouvelle année qui s’ouvre n’est qu’une page de plus dans notre livre. Je te promets de continuer à écouter, à protéger, à rire, à rêver et à t’aimer avec la même ferveur… et un peu plus encore chaque jour.',
    ],
    closing: 'À toi, pour aujourd’hui et pour toutes les années à venir,',
    signature: 'Avec tout mon amour ♥',
  },

  promises: [
    {
      id: 'p-1',
      number: '01',
      title: 'Toujours t’écouter avec le cœur',
      text: 'Prendre le temps d’entendre tes silences autant que tes mots, et rester ton refuge sûr quoi qu’il arrive.',
    },
    {
      id: 'p-2',
      number: '02',
      title: 'Ne jamais cesser de te choisir',
      text: 'Dans les grands moments comme dans la routine tranquille, continuer chaque matin à choisir ton sourire et ta main.',
    },
    {
      id: 'p-3',
      number: '03',
      title: 'Protéger notre tendresse',
      text: 'Garder nos petits rituels, nos mots doux, nos danses improvisées et nos éclats de rire intacts au fil des années.',
    },
    {
      id: 'p-4',
      number: '04',
      title: 'Soutenir chacun de tes rêves',
      text: 'Être ton premier allié, ton soutien le plus fidèle et applaudir chaque victoire comme si c’était la mienne.',
    },
    {
      id: 'p-5',
      number: '05',
      title: 'Créer encore mille souvenirs',
      text: 'Continuer à remplir de nouvelles salles de notre musée : voyages, fous rires, dîners aux chandelles et matins lents.',
    },
    {
      id: 'p-6',
      number: '06',
      title: 'Rester unis face aux tempêtes',
      text: 'Même quand la route monte, avancer côte à côte, avec respect, douceur et l’envie sincère de comprendre.',
    },
    {
      id: 'p-7',
      number: '07',
      title: 'T’aimer plus profondément chaque année',
      text: 'Faire de 2027 — et de toutes les années suivantes — un chapitre encore plus lumineux que le précédent.',
    },
  ],

  wishes: [
    { id: 'w-1', author: 'Moi', text: 'Encore cent couchers de soleil regardés main dans la main.', category: 'Amour', color: '#F0DFB8' },
    { id: 'w-2', author: 'Moi', text: 'Un grand voyage dont nous ne voudrons plus jamais rentrer.', category: 'Voyage', color: '#E8C6BE' },
    { id: 'w-3', author: 'Moi', text: 'La santé et la sérénité pour nous deux et ceux que nous aimons.', category: 'Bonheur', color: '#D9E4D7' },
    { id: 'w-4', author: 'Moi', text: 'Des dimanches matins sans réveil, remplis de café chaud et de rires.', category: 'Complicité', color: '#F3E3C9' },
    { id: 'w-5', author: 'Moi', text: 'Réussir ensemble le projet qui nous tient le plus à cœur en 2027.', category: 'Avenir', color: '#E6D6C3' },
    { id: 'w-6', author: 'Moi', text: 'Continuer à nous surprendre avec des petits mots cachés.', category: 'Amour', color: '#EED2CC' },
    { id: 'w-7', author: 'Moi', text: 'Dîner sous les étoiles au bord de l’eau.', category: 'Voyage', color: '#D8DFF0' },
    { id: 'w-8', author: 'Moi', text: 'Encore plus de fous rires jusqu’à en avoir mal aux joues.', category: 'Complicité', color: '#F5E4BE' },
    { id: 'w-9', author: 'Moi', text: 'Un chez-nous toujours chaleureux, accueillant et rempli de musique.', category: 'Avenir', color: '#E8D5B0' },
    { id: 'w-10', author: 'Moi', text: 'Apprendre une nouvelle passion ensemble.', category: 'Complicité', color: '#E9CCC6' },
    { id: 'w-11', author: 'Moi', text: 'Prendre plus souvent le temps de ralentir et savourer l’instant présent.', category: 'Bonheur', color: '#DFE4DA' },
    { id: 'w-12', author: 'Moi', text: 'Un week-end surprise rien que nous deux à l’automne.', category: 'Voyage', color: '#E8C8A9' },
    { id: 'w-13', author: 'Moi', text: 'Ne jamais oublier combien nous avons de la chance de nous avoir trouvés.', category: 'Amour', color: '#F2DFBB' },
    { id: 'w-14', author: 'Moi', text: 'Remplir une nouvelle galerie entière de photographies précieuses.', category: 'Avenir', color: '#DEC7CE' },
    { id: 'w-15', author: 'Moi', text: 'Danser dans le salon chaque fois qu’une chanson nous touche.', category: 'Complicité', color: '#F6E6C6' },
    { id: 'w-16', author: 'Moi', text: 'Que nos cœurs restent aussi légers qu’au premier jour.', category: 'Bonheur', color: '#E7D1CD' },
    { id: 'w-17', author: 'Moi', text: 'Voir nos rêves les plus audacieux devenir doucement réalité.', category: 'Avenir', color: '#E6D4AC' },
    { id: 'w-18', author: 'Moi', text: 'Revenir ici dans un an et sourire devant tout ce que nous aurons vécu.', category: 'Amour', color: '#F4DFB8' },
  ],

  secretNotes: [
    {
      id: 'sec-1',
      roomId: 'atrium',
      position: [-5.6, 1.35, 11.4],
      title: 'Secret I — L’entrée',
      message: 'Dès le premier jour, tu as apporté une lumière que je ne connaissais pas encore.',
    },
    {
      id: 'sec-2',
      roomId: 'salle1',
      position: [-22.6, 1.35, 11.5],
      title: 'Secret II — Premiers émois',
      message: 'Je me souviens encore de l’exacte émotion de la première fois où nos mains se sont frôlées.',
    },
    {
      id: 'sec-3',
      roomId: 'salle2',
      position: [22.6, 1.35, 0.6],
      title: 'Secret III — Évasion',
      message: 'Tu es mon endroit préféré sur Terre, quel que soit le pays où nous nous trouvons.',
    },
    {
      id: 'sec-4',
      roomId: 'love-letter',
      position: [19.4, 1.35, -14.4],
      title: 'Secret IV — Murmure',
      message: 'Merci pour chaque fou rire, même ceux à deux heures du matin.',
    },
    {
      id: 'sec-5',
      roomId: 'promise',
      position: [-19.4, 1.35, -29.4],
      title: 'Secret V — Éternité',
      message: 'Si je devais recommencer ma vie cent fois, je te chercherais dès la première seconde.',
    },
    {
      id: 'sec-6',
      roomId: 'newyear',
      position: [10.6, 1.35, -51.4],
      title: 'Secret VI — Minuit',
      message: 'Mon vœu le plus cher pour 2027 n’a pas besoin d’étoile filante : il est déjà à côté de moi.',
    },
  ],

  newYear: {
    roomTitle: 'CHAPTER 2027 – A NEW BEGINNING',
    subtitle: 'Another year, another chapter of our story.',
    targetIsoDate: '2027-01-01T00:00:00',
    buttonLabel: 'OPEN OUR NEW CHAPTER',
    messageTitle: 'Bonne Année 2027, Mon Amour',
    messageLines: [
      '« Une nouvelle année commence,',
      'mais mon plus beau souhait reste le même :',
      'continuer à écrire notre histoire avec toi.',
      'Que les prochaines pages soient encore plus belles',
      'que les précédentes. »',
    ],
    signature: 'Pour toujours nous deux — 2027 ♥',
  },
};
