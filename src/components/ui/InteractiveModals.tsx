import React, { useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Plus,
  Calendar,
} from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';
import { getPhotoArtDataUrl } from '../../utils/photoArt';
import { museumAudio } from '../../utils/audio';
import { WishItem } from '../../types/museum';

const ModalBackdrop: React.FC<{ onClose: () => void; children: React.ReactNode }> = ({ onClose, children }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    className="fixed inset-0 z-40 bg-[#1B1410]/68 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
  >
    <div onClick={(e) => e.stopPropagation()} className="relative w-full flex items-center justify-center">
      {children}
    </div>
  </motion.div>
);

/** 1. EUROPEAN MUSEUM EXHIBITION SHEET MODAL (with 2-finger pinch-zoom & swipe + graceful fallbacks) */
const PhotoModal: React.FC<{ photoId: string }> = ({ photoId }) => {
  const { config, openModal, closeModal } = useMuseum();
  const [zoom, setZoom] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);
  const swipeStartXRef = useRef<number | null>(null);
  const photo = config.photos.find((p) => p.id === photoId);
  const siblings = useMemo(
    () => (photo ? config.photos.filter((p) => p.roomId === photo.roomId) : []),
    [config.photos, photo]
  );

  // Reset image fallback state when switching photos
  React.useEffect(() => {
    setImgFailed(false);
    setZoom(1);
  }, [photoId]);

  if (!photo) return null;

  const idx = siblings.findIndex((p) => p.id === photo.id);
  const prev = siblings[(idx - 1 + siblings.length) % siblings.length];
  const next = siblings[(idx + 1) % siblings.length];
  const fallbackSrc = getPhotoArtDataUrl(photo.artTheme, photo.palette, photo.id);
  const src = !imgFailed && photo.imageUrl ? photo.imageUrl : fallbackSrc;

  const onTouchStartImg = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      pinchStartRef.current = {
        dist: Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY),
        zoom,
      };
      swipeStartXRef.current = (t0.clientX + t1.clientX) / 2;
    }
  };
  const onTouchMoveImg = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const t0 = e.touches[0];
      const t1 = e.touches[1];
      const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
      const ratio = dist / Math.max(pinchStartRef.current.dist, 1);
      setZoom(Math.min(Math.max(pinchStartRef.current.zoom * ratio, 1), 3.0));
    }
  };
  const onTouchEndImg = (e: React.TouchEvent) => {
    if (swipeStartXRef.current !== null && zoom <= 1.15 && e.changedTouches.length > 0 && siblings.length > 1) {
      const endX = e.changedTouches[0].clientX;
      const dx = endX - swipeStartXRef.current;
      if (dx > 75) {
        setZoom(1);
        openModal({ type: 'photo', photoId: prev.id });
      } else if (dx < -75) {
        setZoom(1);
        openModal({ type: 'photo', photoId: next.id });
      }
    }
    if (e.touches.length < 2) {
      pinchStartRef.current = null;
      swipeStartXRef.current = null;
    }
  };

  const hasDate = Boolean(photo.date && photo.date.trim());
  const hasDesc = Boolean(photo.description && photo.description.trim());
  const hasStory = Boolean(photo.story && photo.story.trim());
  const hasQuote = Boolean(photo.quote && photo.quote.trim());

  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        key={photo.id}
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        onTouchStart={onTouchStartImg}
        onTouchMove={onTouchMoveImg}
        onTouchEnd={onTouchEndImg}
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto museum-scroll bg-[#FBF7F0] rounded-3xl border border-[#C9A46B]/70 shadow-museum grid grid-cols-1 md:grid-cols-12 relative"
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-[#2C221B]/75 text-[#FDFBF7] hover:bg-[#2C221B] transition"
          title="Fermer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left: High-res Framed Photograph */}
        <div className="md:col-span-7 bg-[#251D17] p-5 sm:p-8 flex items-center justify-center relative overflow-hidden">
          <div className="p-3 bg-[#FDFBF7] border-[5px] border-[#C9A46B] shadow-2xl w-full overflow-hidden">
            <img
              src={src}
              alt={photo.title}
              onError={() => {
                if (!imgFailed && photo.imageUrl) {
                  console.warn(
                    `[The Museum of Us] Image introuvable dans la fiche : "${photo.imageUrl}" (Exposition Nº ${photo.exhibitionNumber}). Image de remplacement utilisée.`
                  );
                  setImgFailed(true);
                }
              }}
              onDoubleClick={() => setZoom((z) => (z > 1.2 ? 1 : 2))}
              style={{
                transform: `scale(${zoom})`,
                transition: pinchStartRef.current ? 'none' : 'transform 220ms ease-out',
              }}
              className="w-full h-[250px] sm:h-[400px] object-cover select-none"
            />
          </div>
          {zoom > 1.05 && (
            <button
              onClick={() => setZoom(1)}
              className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-[#2C221B]/85 text-[#FAF2E4] text-[10px] tracking-widest uppercase border border-[#D4B483]/50"
            >
              Zoom {zoom.toFixed(1)}× • Réinitialiser
            </button>
          )}
          {siblings.length > 1 && (
            <>
              <button
                onClick={() => {
                  setZoom(1);
                  openModal({ type: 'photo', photoId: prev.id });
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#FDFBF7]/85 text-[#2C221B] hover:bg-[#FDFBF7] shadow"
                aria-label="Souvenir précédent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => {
                  setZoom(1);
                  openModal({ type: 'photo', photoId: next.id });
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#FDFBF7]/85 text-[#2C221B] hover:bg-[#FDFBF7] shadow"
                aria-label="Souvenir suivant"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}
        </div>

        {/* Right: European Museum Exhibition Placard */}
        <div className="md:col-span-5 p-6 sm:p-9 flex flex-col justify-between bg-gradient-to-b from-[#FDFBF7] to-[#F3E9D8] border-t md:border-t-0 md:border-l border-[#D4B483]/35">
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-display tracking-[0.3em] uppercase text-[#9A7843] font-semibold mb-2">
                EXHIBITION Nº {photo.exhibitionNumber}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl tracking-wide text-[#2C221B] leading-snug uppercase">
                {photo.title}
              </h2>
              {hasDate && (
                <div className="flex items-center gap-2 text-xs tracking-[0.2em] uppercase text-[#7E6650] mt-2.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C9A46B]" />
                  <span>{photo.date}</span>
                </div>
              )}
            </div>

            <div className="w-14 h-[1px] bg-[#C9A46B]" />

            {hasDesc && (
              <p className="font-serif text-base sm:text-lg leading-relaxed text-[#46362B]">
                {photo.description}
              </p>
            )}

            {hasStory && (
              <div className="pt-2 space-y-2">
                <p className="text-[10px] font-display tracking-[0.26em] uppercase text-[#9A7843]">
                  THE STORY BEHIND THE PICTURE
                </p>
                <p className="font-serif italic text-base sm:text-lg leading-relaxed text-[#3B2E24]">
                  « {photo.story} »
                </p>
              </div>
            )}

            {hasQuote && (
              <div className="pt-2 border-l-2 border-[#C9A46B]/70 pl-3.5">
                <p className="font-serif italic text-sm sm:text-base text-[#7E644B]">
                  “{photo.quote}”
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-[#D4B483]/35 space-y-3">
            <p className="text-[10px] font-display tracking-[0.26em] uppercase text-[#9A7843] text-center">
              A MEMORY TO KEEP FOREVER.
            </p>
            <div className="flex items-center justify-between">
              <span className="text-[11px] tracking-widest uppercase text-[#8A735C]">
                {idx + 1} / {siblings.length}
              </span>
              <button
                onClick={closeModal}
                className="px-5 py-2 rounded-full border border-[#C9A46B] text-xs font-display tracking-[0.16em] text-[#4B3A2C] hover:bg-[#C9A46B]/15 transition"
              >
                Fermer la fiche
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </ModalBackdrop>
  );
};

/** 2. INTERACTIVE BOOK OF OUR STORY (3D-perspective page flip + 2-finger swipe!) */
const BookModal: React.FC = () => {
  const { config, closeModal } = useMuseum();
  const [pageIdx, setPageIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const bookSwipeRef = useRef<number | null>(null);
  const chapters = config.bookChapters;
  const ch = chapters[pageIdx];
  const imgUrl = getPhotoArtDataUrl(ch.artTheme, ch.palette, ch.id);

  const flip = (dir: number) => {
    const next = pageIdx + dir;
    if (next < 0 || next >= chapters.length) return;
    setDirection(dir);
    setPageIdx(next);
    museumAudio.playPageFlip();
  };

  const onBookTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      bookSwipeRef.current = (e.touches[0].clientX + e.touches[1].clientX) / 2;
    }
  };
  const onBookTouchEnd = (e: React.TouchEvent) => {
    if (bookSwipeRef.current !== null && e.changedTouches.length > 0) {
      const dx = e.changedTouches[0].clientX - bookSwipeRef.current;
      if (dx > 70) flip(-1);
      else if (dx < -70) flip(1);
    }
    bookSwipeRef.current = null;
  };

  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        onTouchStart={onBookTouchStart}
        onTouchEnd={onBookTouchEnd}
        className="w-full max-w-4xl max-h-[90vh] overflow-y-auto museum-scroll rounded-3xl bg-[#52362B] p-3 sm:p-5 border-2 border-[#C9A46B] shadow-[0_30px_80px_rgba(0,0,0,0.55)] relative"
        style={{ perspective: 1400 }}
      >
        <button
          onClick={closeModal}
          className="absolute -top-3 -right-3 z-20 p-2 rounded-full bg-[#FDFBF7] border border-[#C9A46B] text-[#2C221B] shadow-lg"
        >
          <X className="w-4 h-4" />
        </button>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={ch.id}
            initial={{ rotateY: direction > 0 ? 18 : -18, opacity: 0.4 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit={{ rotateY: direction > 0 ? -18 : 18, opacity: 0.4 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden bg-[#F9F2E4] shadow-inner min-h-[430px]"
          >
            {/* Left illustrated page */}
            <div className="p-6 sm:p-8 flex flex-col items-center justify-between border-b md:border-b-0 md:border-r border-[#D9C6A5] bg-gradient-to-r from-[#F3E9D6] to-[#FBF5E8]">
              <p className="text-[11px] font-display tracking-[0.3em] uppercase text-[#9A7843]">
                Chapitre {ch.chapterNumber} • {ch.dateLabel}
              </p>
              <div className="w-full p-2 bg-[#FDFBF7] border border-[#C9A46B]/70 shadow-md my-4">
                <img src={imgUrl} alt={ch.title} className="w-full h-48 sm:h-56 object-cover" />
              </div>
              <p className="font-serif italic text-center text-[#6B503E] text-base sm:text-lg px-2">
                {ch.quote}
              </p>
            </div>

            {/* Right story page */}
            <div className="p-6 sm:p-10 flex flex-col justify-between bg-gradient-to-l from-[#F3E9D6] to-[#FBF5E8]">
              <div>
                <p className="text-[11px] tracking-[0.25em] uppercase text-[#A08360] mb-2">
                  Le Livre de Notre Histoire
                </p>
                <h2 className="font-display text-2xl sm:text-3xl text-[#2C221B] tracking-wide mb-1">
                  {ch.title}
                </h2>
                <p className="font-serif italic text-lg text-[#9A7843] mb-6">{ch.subtitle}</p>
                <div className="w-12 h-[1px] bg-[#C9A46B] mb-6" />
                <p className="font-serif text-lg sm:text-[21px] leading-[1.7] text-[#3B2E24] first-letter:text-4xl first-letter:font-display first-letter:text-[#9A7843] first-letter:mr-1.5">
                  {ch.text}
                </p>
              </div>

              <div className="flex items-center justify-between pt-6 mt-6 border-t border-[#D9C6A5]">
                <button
                  onClick={() => flip(-1)}
                  disabled={pageIdx === 0}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-display tracking-wider text-[#5A4634] hover:bg-[#D4B483]/20 disabled:opacity-30 transition"
                >
                  <ChevronLeft className="w-4 h-4" /> Précédent
                </button>
                <span className="font-serif italic text-sm text-[#8A7052]">
                  {pageIdx + 1} / {chapters.length}
                </span>
                <button
                  onClick={() => flip(1)}
                  disabled={pageIdx === chapters.length - 1}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-display tracking-wider text-[#5A4634] hover:bg-[#D4B483]/20 disabled:opacity-30 transition"
                >
                  Suivant <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </ModalBackdrop>
  );
};

/** 3. ANIMATED LOVE LETTER MODAL */
const LetterModal: React.FC = () => {
  const { config, closeModal } = useMuseum();
  const [opened, setOpened] = useState(false);
  const letter = config.loveLetter;

  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.92 }}
        className="w-full max-w-2xl relative"
      >
        <button
          onClick={closeModal}
          className="absolute -top-3 -right-3 z-20 p-2 rounded-full bg-[#FDFBF7] border border-[#C9A46B] text-[#2C221B] shadow-lg"
        >
          <X className="w-4 h-4" />
        </button>

        {!opened ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              setOpened(true);
              museumAudio.playPageFlip();
              museumAudio.playChime(659.25);
            }}
            className="w-full rounded-3xl bg-gradient-to-br from-[#FBF4E6] via-[#F2E5CF] to-[#E9D7BC] border border-[#C9A46B] p-12 sm:p-16 shadow-museum flex flex-col items-center justify-center text-center group"
          >
            <div className="w-20 h-20 rounded-full bg-[#B55B59] border-4 border-[#DFC18A] shadow-lg flex items-center justify-center mb-6 group-hover:scale-110 transition">
              <Heart className="w-8 h-8 text-[#FDF5EB] fill-[#FDF5EB]/90" />
            </div>
            <p className="text-[11px] tracking-[0.3em] uppercase text-[#9A7843] mb-2">
              {letter.date}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl text-[#2C221B] tracking-wider mb-3">
              {letter.title}
            </h2>
            <p className="font-serif italic text-lg text-[#6B5642]">
              Cliquez sur le sceau de cire pour ouvrir la lettre
            </p>
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 24, rotateX: -12 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="max-h-[82vh] overflow-y-auto museum-scroll rounded-3xl bg-gradient-to-b from-[#FCF7EC] to-[#F4E9D6] border border-[#C9A46B] p-8 sm:p-12 shadow-museum text-[#32261E]"
          >
            <p className="text-right text-xs tracking-[0.2em] uppercase text-[#9A7843] mb-6">
              {letter.date}
            </p>
            <h2 className="font-serif italic text-3xl text-[#2C221B] mb-6">{letter.salutation}</h2>
            <div className="space-y-5 font-serif text-lg sm:text-[21px] leading-[1.75]">
              {letter.paragraphs.map((p, i) => (
                <motion.p
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.22 }}
                >
                  {p}
                </motion.p>
              ))}
            </div>
            <div className="mt-10 pt-6 border-t border-[#D4B483]/45 text-right">
              <p className="font-serif italic text-lg text-[#6B5642] mb-2">{letter.closing}</p>
              <p className="font-display text-lg tracking-wider text-[#9A7843]">{letter.signature}</p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </ModalBackdrop>
  );
};

/** 4. PROMISE ROOM MODAL */
const PromisesModal: React.FC = () => {
  const { config, closeModal } = useMuseum();
  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 20 }}
        className="w-full max-w-3xl max-h-[84vh] overflow-y-auto museum-scroll rounded-3xl bg-[#FBF6EE] border border-[#D4B483]/60 p-7 sm:p-10 shadow-museum relative"
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#D4B483]/20 text-[#2C221B]"
        >
          <X className="w-4 h-4" />
        </button>
        <div className="text-center mb-8">
          <p className="text-[11px] tracking-[0.32em] uppercase text-[#9A7843] mb-2">
            The Promise Room
          </p>
          <h2 className="font-serif italic text-3xl sm:text-4xl text-[#2C221B]">
            « What I promise you for the future... »
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {config.promises.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl bg-[#FDFBF7] border border-[#E3C2BC] p-5 shadow-sm"
            >
              <span className="font-display text-xs tracking-[0.25em] text-[#C9A46B]">
                PROMESSE {p.number}
              </span>
              <h3 className="font-serif text-xl font-semibold text-[#2C221B] mt-1 mb-2">
                {p.title}
              </h3>
              <p className="font-serif italic text-base leading-relaxed text-[#5E4A3C]">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </ModalBackdrop>
  );
};

/** 5. WISHING TREE MODAL (view a wish + add your own live onto the 3D tree!) */
const WishModal: React.FC<{ wishId?: string }> = ({ wishId }) => {
  const { config, addWish, closeModal, openModal } = useMuseum();
  const [text, setText] = useState('');
  const [author, setAuthor] = useState(config.characters.partnerA.name);
  const [category, setCategory] = useState<WishItem['category']>('Amour');
  const current = config.wishes.find((w) => w.id === wishId) || config.wishes[0];

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const palette: Record<WishItem['category'], string> = {
      Amour: '#F2DFBB',
      Voyage: '#D8DFF0',
      Bonheur: '#D9E4D7',
      Avenir: '#E8C6BE',
      Complicité: '#F5E4BE',
    };
    const created = addWish({
      author: author.trim() || 'Nous deux',
      text: text.trim(),
      category,
      color: palette[category],
    });
    setText('');
    museumAudio.playChime(880);
    openModal({ type: 'wish', wishId: created.id });
  };

  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        className="w-full max-w-xl rounded-3xl museum-glass-dark p-7 sm:p-9 text-[#FAF2E4] relative"
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4B483]/20 border border-[#D4B483]/45 text-[10px] tracking-[0.25em] uppercase text-[#F0D9A3] mb-4">
            <Sparkles className="w-3 h-3" /> The Wishing Room • {current.category}
          </div>
          <p className="font-serif italic text-2xl sm:text-3xl leading-snug text-[#FFF5E2] mb-3">
            « {current.text} »
          </p>
          <p className="text-xs tracking-[0.22em] uppercase text-[#D8C19C]">— {current.author}</p>
        </div>

        <form onSubmit={handleAdd} className="pt-5 border-t border-[#D4B483]/30 space-y-3">
          <p className="font-display text-xs tracking-[0.2em] uppercase text-[#E8D5B0]">
            Accrocher un nouveau souhait à l’arbre
          </p>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Écris ton vœu pour notre nouvelle année 2027..."
            rows={2}
            className="w-full rounded-xl bg-white/10 border border-[#D4B483]/40 px-3.5 py-2.5 text-sm text-[#FFF8EE] placeholder-[#D9CBB6]/60 focus:outline-none focus:border-[#F0D9A3]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Auteur"
              className="flex-1 min-w-[110px] rounded-xl bg-white/10 border border-[#D4B483]/40 px-3 py-2 text-xs text-[#FFF8EE] focus:outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as WishItem['category'])}
              className="rounded-xl bg-[#2B2434] border border-[#D4B483]/40 px-3 py-2 text-xs text-[#FFF8EE] focus:outline-none"
            >
              <option>Amour</option>
              <option>Voyage</option>
              <option>Bonheur</option>
              <option>Avenir</option>
              <option>Complicité</option>
            </select>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9A46B] to-[#E6CA93] text-[#231A14] text-xs font-display font-semibold tracking-wider hover:brightness-105"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter
            </button>
          </div>
        </form>
      </motion.div>
    </ModalBackdrop>
  );
};

/** 6. SECRET NOTE & DISCOVER OUR STORY MODALS */
const SecretModal: React.FC<{ secretId: string }> = ({ secretId }) => {
  const { config, discoveredSecrets, closeModal } = useMuseum();
  const sec = config.secretNotes.find((s) => s.id === secretId);
  if (!sec) return null;

  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="w-full max-w-md rounded-3xl museum-glass p-8 text-center relative"
      >
        <button onClick={closeModal} className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-[#D4B483]/20">
          <X className="w-4 h-4" />
        </button>
        <Heart className="w-9 h-9 mx-auto text-[#C97B76] fill-[#E3B5B0] mb-3" />
        <p className="text-[10px] tracking-[0.3em] uppercase text-[#9A7843] mb-2">
          {sec.title} • {discoveredSecrets.length}/{config.secretNotes.length} découverts
        </p>
        <p className="font-serif italic text-2xl leading-relaxed text-[#2C221B] my-4">
          « {sec.message} »
        </p>
        <button
          onClick={closeModal}
          className="mt-4 px-5 py-2 rounded-full bg-[#C9A46B]/20 border border-[#C9A46B]/60 text-xs font-display tracking-widest uppercase text-[#3C2F24]"
        >
          Garder dans le cœur
        </button>
      </motion.div>
    </ModalBackdrop>
  );
};

const StoryIntroModal: React.FC = () => {
  const { config, enterMuseum, closeModal } = useMuseum();
  return (
    <ModalBackdrop onClose={closeModal}>
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 18 }}
        className="w-full max-w-xl rounded-3xl bg-[#FBF6EE] border border-[#D4B483] p-8 sm:p-10 shadow-museum text-center relative"
      >
        <button onClick={closeModal} className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#D4B483]/20">
          <X className="w-4 h-4" />
        </button>
        <p className="text-[11px] tracking-[0.32em] uppercase text-[#9A7843] mb-2">
          Prologue
        </p>
        <h2 className="font-display text-2xl sm:text-3xl tracking-wider text-[#2C221B] mb-5">
          {config.museumTitle}
        </h2>
        <p className="font-serif italic text-lg sm:text-xl leading-relaxed text-[#46362B] mb-4">
          Ce musée virtuel a été imaginé comme un lieu hors du temps, dédié à chaque sourire, chaque voyage, chaque silence complice que nous avons partagés.
        </p>
        <p className="font-serif text-base sm:text-lg leading-relaxed text-[#5E4A3C] mb-8">
          Promenez-vous main dans la main à travers quatre grandes galeries, ouvrez le livre de notre histoire, lisez une lettre écrite à la bougie, accrochez vos vœux à l’arbre lumineux… puis rejoignez la grande salle <strong>Chapter 2027</strong> pour célébrer notre nouvelle année.
        </p>
        <button
          onClick={enterMuseum}
          className="px-7 py-3.5 rounded-full bg-gradient-to-r from-[#C9A46B] to-[#DFC18A] text-[#261D17] font-display text-xs tracking-[0.2em] font-semibold shadow-md"
        >
          ENTRER DANS LE MUSÉE
        </button>
      </motion.div>
    </ModalBackdrop>
  );
};

export const InteractiveModals: React.FC = () => {
  const { activeModal } = useMuseum();

  return (
    <AnimatePresence>
      {activeModal.type === 'photo' && <PhotoModal key="m-photo" photoId={activeModal.photoId} />}
      {activeModal.type === 'book' && <BookModal key="m-book" />}
      {activeModal.type === 'letter' && <LetterModal key="m-letter" />}
      {activeModal.type === 'promises' && <PromisesModal key="m-promises" />}
      {activeModal.type === 'wish' && <WishModal key="m-wish" wishId={activeModal.wishId} />}
      {activeModal.type === 'secret' && <SecretModal key="m-secret" secretId={activeModal.secretId} />}
      {activeModal.type === 'story' && <StoryIntroModal key="m-story" />}
    </AnimatePresence>
  );
};
