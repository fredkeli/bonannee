/**
 * ╔══════════════════════════════════════════════════════════════════════════╗
 * ║               THE MUSEUM OF US — CATALOGUE DES SOUVENIRS                ║
 * ╠══════════════════════════════════════════════════════════════════════════╣
 * ║ Pour ajouter ou modifier une photographie (JPG, JPEG, PNG, WebP) :      ║
 * ║   1. Déposez votre image dans :  public/photos/                         ║
 * ║      (exemple : public/photos/photo-001.jpg)                            ║
 * ║   2. Ajoutez ou modifiez un bloc ci-dessous.                            ║
 * ║   3. Enregistrez — le musée place automatiquement la photo, son cadre,  ║
 * ║      son cartel et sa fiche descriptive complète !                      ║
 * ║                                                                         ║
 * ║ Salles disponibles (propriété `room`) :                                 ║
 * ║   - "first-memories"     → Salle 1 : Our First Memories                 ║
 * ║   - "beautiful-moments"  → Salle 2 : The Beautiful Moments              ║
 * ║   - "little-things"      → Salle 3 : The Little Things                  ║
 * ║   - "forever-us"         → Salle 4 : Forever Us                         ║
 * ║   - "memory-wall"        → The Memory Wall (mur polaroïd)               ║
 * ║                                                                         ║
 * ║ Styles de cadre disponibles (propriété `frame`) :                       ║
 * ║   - "gold" | "champagne" | "walnut" | "ivory"                           ║
 * ║                                                                         ║
 * ║ Note : `date`, `description`, `story` et `quote` sont facultatifs.      ║
 * ║ S'ils sont absents ou vides, aucune zone vide ne sera affichée.         ║
 * ╚══════════════════════════════════════════════════════════════════════════╝
 */

export const ROOM_KEYS = {
  'first-memories': 'salle1',
  'beautiful-moments': 'salle2',
  'little-things': 'salle3',
  'forever-us': 'salle4',
  'memory-wall': 'memory-wall',
};

export const memories = [
  // ══════════════════════════════════════════════════════
  // SALLE 1 : OUR FIRST MEMORIES (first-memories)
  // ══════════════════════════════════════════════════════
  {
    id: 1,
    image: '/photos/photo-001.jpg',
    title: 'The First Confession',
    date: '01 January 2022',
    description: 'Un soir, entre quelques verres et un peu d’audace, tu m’as dit que j’étais ton crush. Une petite confession inattendue qui allait prendre une place particulière dans notre histoire.',
    story: 'Tu étais ivre, mais cette phrase est restée gravée dans ma mémoire. Tu m’as dit que j’étais ton crush, avec cette spontanéité qui rend certains instants inoubliables. On ne savait peut-être pas encore ce que l’avenir nous réservait, mais quelque chose venait de commencer.',
    quote: 'Sometimes, the sweetest confessions come unexpectedly.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'first-confession',
    palette: ['#F2D3C4', '#D4A88E', '#5A4136']
  },

  {
    id: 2,
    image: '/photos/photo-002.jpg',
    title: 'Our Little Hearts',
    date: '',
    description: 'Les fameux cœurs vazivaza ! Nos appels se remplissaient de petits cœurs, de gestes adorables et de ces petites attentions qui rendaient nos conversations uniques.',
    story: 'On avait commencé à faire des cœurs pendant nos appels. C’était peut-être tout simple, parfois même un peu ridicule, mais c’était notre façon à nous de partager de la tendresse. Petit à petit, ces petits gestes sont devenus de jolis souvenirs.',
    quote: 'A thousand little hearts, one beautiful beginning.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'floating-hearts',
    palette: ['#F6C6CE', '#E8A0B0', '#8C5365']
  },

  {
    id: 3,
    image: '/photos/photo-003.jpg',
    title: 'Pozy Bomboclat',
    date: '',
    description: 'La jeunesse dans toute sa splendeur : des poses improbables, beaucoup d’énergie et cette liberté de faire n’importe quoi sans se prendre au sérieux.',
    story: 'Pozy Bomboclat ! Rien que le nom rappelle cette période où il suffisait d’un téléphone, d’une idée un peu folle et d’une bonne dose de spontanéité pour créer un souvenir. C’était notre jeunesse, nos délires et notre manière de profiter de chaque instant.',
    quote: 'Young, wild and beautifully ridiculous.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'youthful-nostalgia',
    palette: ['#E9CBA8', '#C98F70', '#704B3B']
  },

  {
    id: 4,
    image: '/photos/photo-004.jpg',
    title: 'The Almost Badass Era',
    date: '',
    description: 'Tes fameuses stories de comédie où tu pensais avoir une attitude de vrai badass. Une performance mémorable, surtout pour ceux qui connaissaient ton petit côté comique.',
    story: 'Tu publiais tes stories avec un sérieux impressionnant, comme si tu étais le personnage principal d’un film d’action. Tu voulais avoir l’air badass, mais le résultat était surtout hilarant. Et c’est justement ce genre de petits moments qui rendent nos souvenirs aussi amusants.',
    quote: 'Too cool to be serious, too funny to forget.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'playful-comedy',
    palette: ['#D8C5AE', '#A98B70', '#51443B']
  },

  {
    id: 5,
    image: '/photos/photo-005.jpg',
    title: 'Simply Beautiful',
    date: '',
    description: 'Une jolie photo, tout simplement. Pas besoin de grands événements ni de longues explications : parfois, une image suffit à conserver un instant.',
    story: 'Parmi tous les souvenirs que l’on accumule, il y a ces photos qui attirent simplement le regard. Celle-ci fait partie de ces petits instants que l’on aime retrouver, regarder à nouveau et garder précieusement dans notre collection de souvenirs.',
    quote: 'Some moments are beautiful just as they are.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'soft-romantic-portrait',
    palette: ['#EADBCB', '#C9AA91', '#806451']
  },

  {
    id: 6,
    image: '/photos/photo-006.jpg',
    title: 'Hearts & Nonsense',
    date: '',
    description: 'Des cœurs, mais toujours à notre manière : un mélange de tendresse, de blagues et de petites folies qui nous ressemblent.',
    story: 'Même quand il s’agissait de montrer de l’affection, il fallait forcément ajouter une touche de comédie. Nos cœurs n’étaient jamais tout à fait ordinaires : ils étaient accompagnés de rires, de gestes amusants et de cette complicité qui rendait nos échanges particuliers.',
    quote: 'A little love, a little madness, a lot of us.',
    room: 'first-memories',
    frame: 'gold',
    artTheme: 'comedic-hearts',
    palette: ['#F3C6C9', '#DFA0A8', '#80545C']
  },

  // ══════════════════════════════════════════════════════
  // SALLE 2 : THE BEAUTIFUL MOMENTS (beautiful-moments)
  // ══════════════════════════════════════════════════════
  {
    id: 7,
    image: '/photos/photo-007.jpg',
    title: 'January — A New Chapter',
    date: 'January 2026',
    description: 'Janvier 2026. Une nouvelle année commence, et nos captures d’appels gardent une trace de ces instants partagés, même à distance.',
    story: 'Chaque appel était une petite occasion de se retrouver. À travers un écran, on partageait nos sourires, nos conversations et ces moments simples qui rendent la distance un peu moins grande. Janvier ouvrait le premier chapitre d’une année remplie de souvenirs.',
    quote: 'A new year, another reason to smile together.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'january-memories',
    palette: ['#F3E5D0', '#D9B98C', '#806448']
  },
  {
    id: 8,
    image: '/photos/photo-008.jpg',
    title: 'February — Still Connected',
    date: 'February 2026',
    description: 'Février, un autre mois de nos rendez-vous derrière l’écran. Des appels qui devenaient de petites parenthèses dans nos journées.',
    story: 'Même lorsque chacun suivait le rythme de sa journée, il y avait toujours ces moments pour se retrouver. Ces captures témoignent de cette présence à distance, de ces conversations et de cette complicité qui continuait de grandir.',
    quote: 'Distance means so little when moments mean so much.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'february-memories',
    palette: ['#F4D5D8', '#DDA6AC', '#98636C']
  },
  {
    id: 9,
    image: '/photos/photo-009.jpg',
    title: 'March — Little Moments',
    date: 'March 2026',
    description: 'Mars 2026. Un nouveau chapitre de nos appels, avec ces instants ordinaires qui finissent par devenir précieux.',
    story: 'Il n’y avait pas forcément besoin d’une occasion spéciale pour s’appeler. Parfois, le simple fait de se voir et de partager quelques minutes suffisait à rendre une journée plus belle. Ces images en gardent une petite trace.',
    quote: 'Ordinary days, extraordinary memories.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'march-memories',
    palette: ['#E8D9BD', '#B9C6A0', '#66775A']
  },
  {
    id: 10,
    image: '/photos/photo-010.jpg',
    title: 'April — Across the Screen',
    date: 'April 2026',
    description: 'Avril 2026. Nos visages réunis sur un écran, malgré les kilomètres qui pouvaient nous séparer.',
    story: 'L’écran était notre petit point de rencontre. On pouvait être loin l’un de l’autre, mais ces appels nous donnaient l’impression de partager un même instant. Une collection de petits moments qui méritaient d’être conservés.',
    quote: 'Different places, one shared moment.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'april-memories',
    palette: ['#E8D2B8', '#D3A98B', '#765D4D']
  },
  {
    id: 11,
    image: '/photos/photo-011.jpg',
    title: 'May — Familiar Faces',
    date: 'May 2026',
    description: 'Mai 2026. Des appels, des visages familiers et cette petite habitude de prendre du temps l’un pour l’autre.',
    story: 'Au fil des mois, ces appels sont devenus une partie de notre quotidien. Chaque capture conserve un instant différent, mais toutes racontent la même chose : l’importance de ces moments que nous prenions le temps de partager.',
    quote: 'The comfort of seeing a familiar face.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'may-memories',
    palette: ['#F0DFC2', '#C9B08A', '#81704F']
  },
  {
    id: 12,
    image: '/photos/photo-012.jpg',
    title: 'June — Halfway Through',
    date: 'June 2026',
    description: 'Juin 2026. Déjà six mois de souvenirs capturés au fil de nos appels. Une moitié d’année remplie de petits instants à garder.',
    story: 'Le temps avançait, et notre galerie de souvenirs grandissait avec lui. Ces captures ne montrent peut-être que des appels, mais derrière chaque image se trouve un moment que nous avons choisi de partager. Juin marque une nouvelle étape dans cette année.',
    quote: 'Six months, countless little memories.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'june-memories',
    palette: ['#F1D9B5', '#D5B078', '#876C43']
  },
  {
    id: 13,
    image: '/photos/photo-013.jpg',
    title: 'July — Our Little Ritual',
    date: 'July 2026',
    description: 'Juillet 2026. Une autre série de captures qui témoigne de notre petite habitude de nous retrouver en appel.',
    story: 'Certains souvenirs naissent de grands événements, d’autres d’habitudes toutes simples. Ces appels faisaient partie de ces petits rituels qui donnaient une place particulière à nos journées. Et aujourd’hui, ces images nous permettent de les revivre.',
    quote: 'Some routines become our favorite memories.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'july-memories',
    palette: ['#EBCFAE', '#D49C72', '#895D43']
  },
  {
    id: 14,
    image: '/photos/photo-014.jpg',
    title: 'August — Still Us',
    date: 'August 2026',
    description: 'Août 2026. Les appels continuent, les souvenirs s’accumulent et notre petite collection prend forme.',
    story: 'Un mois de plus à ajouter à cette galerie. Chaque capture représente une rencontre à distance, un visage retrouvé et un instant qui aurait pu sembler ordinaire, mais qui mérite aujourd’hui sa place dans notre musée.',
    quote: 'Another month, another piece of us.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'august-memories',
    palette: ['#E9C7A3', '#C58D68', '#79543F']
  },
  {
    id: 15,
    image: '/photos/photo-015.jpg',
    title: 'September — A Thousand Screenshots',
    date: 'September 2026',
    description: 'Septembre 2026. Encore des appels à conserver, des expressions à retrouver et des instants à ne pas laisser disparaître.',
    story: 'À force de vouloir garder une trace de ces moments, les captures sont devenues une véritable collection. Chacune représente une petite fenêtre sur notre quotidien et rappelle que les souvenirs les plus précieux ne sont pas toujours les plus extraordinaires.',
    quote: 'Captured on screen, kept in our hearts.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'september-memories',
    palette: ['#DCC9B0', '#B99B7A', '#75604C']
  },
  {
    id: 16,
    image: '/photos/photo-016.jpg',
    title: 'October — Another Beautiful Month',
    date: 'October 2026',
    description: 'Octobre 2026. Une nouvelle page de notre collection, faite de conversations et de moments partagés à travers l’écran.',
    story: 'Les mois passaient, mais ces petits rendez-vous continuaient de trouver leur place dans notre histoire. Cette image fait partie de ces traces simples qui, mises bout à bout, racontent une année de présence et de complicité.',
    quote: 'Every month leaves a little magic behind.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'october-memories',
    palette: ['#D8A77D', '#A96F50', '#684839']
  },
  {
    id: 17,
    image: '/photos/photo-017.jpg',
    title: 'November — Almost the End',
    date: 'November 2026',
    description: 'Novembre 2026. L’année approche de sa fin, mais notre collection de souvenirs continue de s’agrandir.',
    story: 'En regardant cette capture, on retrouve une partie de ce mois et de tous ces petits instants partagés. Chaque image est une pièce du puzzle, une trace de notre quotidien que nous avons décidé de conserver.',
    quote: 'The year may end, but memories remain.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'november-memories',
    palette: ['#C9B49A', '#9C8064', '#665344']
  },
  {
    id: 18,
    image: '/photos/photo-018.jpg',
    title: 'December — The Last Chapter',
    date: 'December 2026',
    description: 'Décembre 2026. Le dernier mois de cette année, et la dernière pièce de notre galerie consacrée à nos appels.',
    story: 'Douze mois, douze étapes et une collection de moments qui méritent leur place dans ce musée. Cette dernière capture clôture notre galerie de 2026, mais elle ne représente pas une fin. Elle marque simplement la dernière page d’un chapitre rempli de souvenirs.',
    quote: 'Twelve months, one collection of memories.',
    room: 'beautiful-moments',
    frame: 'gold',
    artTheme: 'december-memories',
    palette: ['#E8D9C7', '#C5A77F', '#80664D']
  },

  // ══════════════════════════════════════════════════════
  // SALLE 3 : THE LITTLE THINGS (little-things)
  // ══════════════════════════════════════════════════════
  {
    id: 19,
    image: '/photos/photo-019.jpg',
    title: 'Just a Little Longer',
    date: '',
    description: 'Cette fameuse phrase : « Andraso kely aloha, kely sisa, otany mivalina, malala zay ». Un petit dialogue devenu une expression culte de vos moments de complicité.',
    story: 'Il y a des phrases qui n’ont besoin d’aucune explication pour faire sourire ceux qui les connaissent. Celle-ci fait partie de ces petits souvenirs privés qui ont leur propre histoire et qui resteront associés à vos délires.',
    quote: 'Some words become memories of their own.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'playful-private-joke',
    palette: ['#E8C5B5', '#C99582', '#704B43']
  },
  {
    id: 20,
    image: '/photos/photo-020.jpg',
    title: 'And Then Came the Moment',
    date: '',
    description: 'Un souvenir privé devenu mémorable, avec son lot d’émotions, de réactions et de fous rires. Un moment que vous seuls pouvez vraiment raconter.',
    story: 'Certaines photos racontent une histoire que les visiteurs ne peuvent pas entièrement comprendre. Et c’est justement ce qui les rend particulières : derrière cette image se cache un souvenir qui vous appartient entièrement.',
    quote: 'Not every story needs an explanation.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'private-memory',
    palette: ['#DCC2B0', '#B58C79', '#705449']
  },
  {
    id: 21,
    image: '/photos/photo-021.jpg',
    title: 'The After-Shower Face',
    date: '',
    description: 'Ta tête complètement bizarre et tes grimaces après la douche. Un visage impossible à prendre au sérieux, mais tellement drôle à retrouver.',
    story: 'Il y a les photos où l’on essaie d’être présentable, et puis il y a celles où l’on abandonne complètement toute dignité. Celle-ci appartient clairement à la deuxième catégorie. Une grimace, une expression improbable et un souvenir qui mérite son cadre.',
    quote: 'Beauty fades, funny faces are forever.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'funny-face',
    palette: ['#D7E0D5', '#A9BDA9', '#657D69']
  },
  {
    id: 22,
    image: '/photos/photo-022.jpg',
    title: 'The Charming Foodie',
    date: '',
    description: 'Ta petite tête quand tu manges et que tu essaies de charmer en même temps. Une combinaison assez particulière qui me fait toujours rire.',
    story: 'Même pendant les repas, il fallait trouver une manière de faire ton petit numéro de charme. Entre tes expressions et ton air innocent, tu arrivais surtout à provoquer des sourires. C’est aussi ça, les petits détails qui rendent quelqu’un attachant.',
    quote: 'A little charm served with every meal.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'playful-foodie',
    palette: ['#E8CDAA', '#C69C70', '#795A40']
  },
  {
    id: 23,
    image: '/photos/photo-023.jpg',
    title: 'Winter Oversized',
    date: '',
    description: 'Toi, emmitouflé dans tes grands vêtements pour affronter l’hiver. Une silhouette bien couverte, confortable et impossible à oublier.',
    story: 'L’hiver avait visiblement ses propres règles : plus les vêtements étaient grands, mieux c’était ! Cette photo garde le souvenir de ton petit style hivernal et de cette allure qui te rend reconnaissable entre mille.',
    quote: 'Big clothes, cozy memories.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'cozy-winter',
    palette: ['#D5DCE5', '#AAB9CC', '#687C91']
  },
  {
    id: 24,
    image: '/photos/photo-024.jpg',
    title: 'The Big Head Charm',
    date: '',
    description: 'Ta fameuse grosse tête qui essaie encore de faire son numéro de charme. Beaucoup de confiance, une expression improbable et un résultat franchement comique.',
    story: 'On dirait que tu es convaincu que ton charme fonctionne à tous les coups. Avec cette tête et cette expression, difficile de garder son sérieux. C’est exactement ce genre de petites folies qui donne à nos souvenirs leur personnalité.',
    quote: 'Too much confidence, too much charm.',
    room: 'little-things',
    frame: 'gold',
    artTheme: 'funny-charming-portrait',
    palette: ['#E5C9B5', '#C69A7C', '#765743']
    },

  // ══════════════════════════════════════════════════════
  // SALLE 4 : FOREVER US (forever-us)
  // ══════════════════════════════════════════════════════
  {
    id: 25,
    image: '/photos/photo-025.jpg',
    title: 'Our First Adventure',
    date: '',
    description: 'Le départ pour nos toutes premières vacances ensemble. À bord d’une pirogue, nous commencions une aventure qui allait devenir l’un de nos beaux souvenirs.',
    story: 'Il y a quelque chose de particulier dans un premier voyage à deux. L’excitation du départ, les paysages qui défilent et cette sensation de découvrir de nouveaux endroits ensemble. Cette pirogue marque le début d’une aventure qui restera gravée dans notre collection de souvenirs.',
    quote: 'Every great adventure begins with a first journey.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'tropical-adventure',
    palette: ['#C5DCD5', '#8BAFA5', '#456D66']
  },
  {
    id: 26,
    image: '/photos/photo-026.jpg',
    title: 'Our First Emerald Beach',
    date: '',
    description: 'Notre première découverte de la plage d’Émeraude. Un endroit magnifique, une nouvelle expérience et un souvenir que nous avons eu la chance de partager.',
    story: 'La plage d’Émeraude restera associée à cette première fois. Entre la beauté du paysage, l’atmosphère de cet endroit et le plaisir de le découvrir ensemble, cette journée a trouvé sa place parmi nos souvenirs les plus précieux.',
    quote: 'A beautiful place, made unforgettable by the moment.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'emerald-ocean',
    palette: ['#B9DFD9', '#66B7AD', '#267D78']
  },
  {
    id: 27,
    image: '/photos/photo-027.jpg',
    title: 'Under the Baobab',
    date: '',
    description: 'Notre première expérience sur un baobab. Une découverte originale, une aventure un peu différente et un souvenir qui mérite une place particulière dans notre musée.',
    story: 'Parmi toutes nos découvertes, celle-ci avait quelque chose de spécial. Un baobab, une première expérience et deux personnes qui ajoutaient une nouvelle aventure à leur histoire. Ce souvenir nous rappelle que les plus belles découvertes sont parfois les plus inattendues.',
    quote: 'Some adventures are written in unexpected places.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'baobab-adventure',
    palette: ['#D9C19B', '#A98B62', '#66523B']
  },
  {
    id: 28,
    image: '/photos/photo-028.jpg',
    title: 'Ramena Memories',
    date: '',
    description: 'Notre séjour à la plage de Ramena. Du temps ensemble, de beaux paysages et cette parenthèse loin du quotidien que nous avons partagée.',
    story: 'Ramena fait partie de ces endroits qui gardent une place particulière dans les souvenirs. Ce séjour nous a offert de nouveaux moments à raconter, des paysages à admirer et des instants simples à conserver. Une belle page de notre histoire, entre mer et souvenirs.',
    quote: 'The best destinations become memories.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'ramena-beach',
    palette: ['#E8D5B5', '#80B9BD', '#397C86']
  },
  {
    id: 29,
    image: '/photos/photo-029.jpg',
    title: 'Our First Mountain Hike',
    date: '',
    description: 'Notre première randonnée à la montagne d’Ambre. Une aventure au cœur de la nature, entre découverte, marche et paysages magnifiques.',
    story: 'Cette randonnée nous a permis de découvrir ensemble un autre visage de Madagascar. Le chemin, la nature et les paysages ont transformé cette sortie en une expérience à part entière. Chaque pas faisait partie de l’aventure, et chaque instant devenait un nouveau souvenir à conserver.',
    quote: 'One path, two hearts, endless memories.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'mountain-forest',
    palette: ['#B8CBB2', '#789579', '#405D48']
  },
  {
    id: 30,
    image: '/photos/photo-030.jpg',
    title: 'A Family First',
    date: '',
    description: 'Notre première rencontre avec ta famille. Une étape importante, pleine de découvertes et un moment qui a donné une nouvelle dimension à notre histoire.',
    story: 'Rencontrer la famille de quelqu’un, c’est découvrir une partie de son univers. Cette première rencontre restera une étape particulière de notre parcours, un souvenir qui dépasse le simple cadre d’une photo. Elle représente une nouvelle page de notre histoire et un moment que nous avons choisi de garder précieusement.',
    quote: 'A new chapter, a bigger part of your world.',
    room: 'forever-us',
    frame: 'gold',
    artTheme: 'family-memories',
    palette: ['#E8D6C1', '#C4A68A', '#80644F']
  }
];
