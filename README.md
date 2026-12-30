# THE MUSEUM OF US

*A journey through our memories. Deux personnes, une histoire, des milliers de souvenirs.*

Un musée virtuel 3D luxueux, romantique et interactif pour célébrer le Nouvel An 2027 à deux.

## Technologies utilisées
- **React 18 + TypeScript + Vite**
- **Three.js / React Three Fiber / Drei**
- **Framer Motion**
- **Tailwind CSS**
- **Web Audio API** (moteur de piano romantique & effets sonores procéduraux intégrés)

## Installation & Lancement local

```bash
npm install
npm run dev
```

Puis ouvrez l'adresse affichée dans le terminal (par défaut `http://localhost:5173`).

### Build de production
```bash
npm run build
npm run preview
```

## Personnalisation facile

### 1. Depuis l'interface du site (recommandé)
- Cliquez sur l'icône **Palette** en haut à droite pour personnaliser les deux personnages 3D (noms, teints, coiffures, tenues, couleurs, taille, mode côte à côte / suivre, ou **import d'un modèle 3D `.glb` / `.gltf`**).
- Cliquez sur l'icône **Cadenas** pour ouvrir l'espace d'administration protégé par mot de passe :
  - Mot de passe par défaut : **`museum2027`**
  - Ajoutez, modifiez ou supprimez des photos (import depuis votre PC ou URL)
  - Modifiez la lettre d'amour, le message du Nouvel An, la date du compte à rebours, les textes d'accueil et la musique
  - Exportez / importez votre configuration en `.json` pour tout sauvegarder

### 2. Ajouter vos propres photographies (méthode simple en 4 étapes)
1. Déposez vos images (`JPG`, `JPEG`, `PNG`, `WebP`) dans le dossier **`public/photos/`** (ex : `public/photos/photo-001.jpg`, `photo-002.jpg`, ... jusqu'à 100+ photos).
2. Ouvrez **`src/data/memories.js`**.
3. Modifiez ou ajoutez un objet souvenir avec :
   - `image` (`"/photos/photo-001.jpg"`)
   - `title`, `date`, `description`, `story`, `quote` (les champs absents sont automatiquement masqués sans zone vide)
   - `room` : `"first-memories"`, `"beautiful-moments"`, `"little-things"`, `"forever-us"` ou `"memory-wall"`
   - `frame` : `"gold"`, `"champagne"`, `"walnut"` ou `"ivory"`
4. Enregistrez — la nouvelle photographie apparaît automatiquement dans la salle choisie avec son cartel et sa fiche de musée complète.

Les autres textes (lettre, promesses, souhaits, message du Nouvel An) se trouvent dans `src/data/museumConfig.ts`.

## Commandes de navigation
- **Ordinateur** :
  - `ZQSD` / `WASD` / `Flèches` : marcher à deux
  - `Cliquer-glisser` : tourner la caméra
  - `Molette` : zoomer / dézoomer
  - `Clic sur le sol` : se déplacer automatiquement vers un point
  - `Clic sur un tableau / objet` : ouvrir le souvenir ou l'expérience interactive
- **Téléphone & Tablette** :
  - Joystick virtuel en bas à gauche pour marcher
  - Zone tactile « Caméra » en bas à droite pour tourner la vue
  - Touchez n'importe quel tableau, livre, lettre ou feuille lumineuse

## Les Salles du Musée
1. **Grand Atrium** — *Le Livre de Notre Histoire* (livre interactif à pages animées)
2. **Salle 1 : Our First Memories** (8 tableaux)
3. **Salle 2 : The Beautiful Moments** (8 tableaux)
4. **Salle 3 : The Little Things** (8 tableaux)
5. **The Memory Wall** (20 souvenirs polaroïd)
6. **The Love Letter Room** (lettre scellée à la cire à la lueur des bougies)
7. **Salle 4 : Forever Us** (8 tableaux)
8. **The Promise Room** (deux fauteuils face à face & promesses pour l'avenir)
9. **The Wishing Room** (arbre lumineux interactif — ajoutez vos propres souhaits !)
10. **Chapter 2027 – A New Beginning** (sapin doré, horloge, compte à rebours, feux d'artifice 3D & message progressif)
11. **6 secrets cachés** à découvrir dans les coins du musée !
