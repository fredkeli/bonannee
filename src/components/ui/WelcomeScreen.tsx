import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, VolumeX, Sparkles, BookOpen } from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';

export const WelcomeScreen: React.FC = () => {
  const { config, phase, enterMuseum, openModal, audioEnabled, toggleAudio, device } = useMuseum();

  return (
    <AnimatePresence>
      {phase === 'welcome' && (
        <motion.div
          key="welcome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 1.0, ease: 'easeInOut' } }}
          className="fixed inset-0 z-30 flex flex-col items-center justify-between p-6 md:p-12 pointer-events-none"
        >
          {/* Rich warm cinematic backdrop vignette for crisp ivory/gold text legibility */}
          <div className="fixed inset-0 bg-gradient-to-b from-[#1A120D]/62 via-[#1A120D]/44 to-[#1A120D]/68 pointer-events-none" />

          {/* Top Bar */}
          <div className="relative z-10 w-full flex items-center justify-between pointer-events-auto">
            <div className="text-[11px] tracking-[0.28em] uppercase text-[#F5E8CE]/90 font-medium">
              Exposition Privée • Nouvel An 2027
            </div>
            <button
              onClick={toggleAudio}
              className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FDFBF7]/15 backdrop-blur-md border border-[#E8D5B0]/40 text-[#FAF2E4] hover:bg-[#FDFBF7]/25 transition text-xs tracking-wider uppercase"
              title={audioEnabled ? 'Couper la musique' : 'Activer la musique'}
            >
              {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span className="hidden sm:inline">{audioEnabled ? 'Son actif' : 'Musique'}</span>
            </button>
          </div>

          {/* Center Monumental Title Card */}
          <motion.div
            initial={{ y: 24, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-w-2xl text-center flex flex-col items-center pointer-events-auto"
          >
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-[#E8D5B0] to-transparent mb-6" />

            <p className="text-[11px] md:text-xs tracking-[0.42em] uppercase text-[#EED9B3] mb-3">
              {config.museumSubtitle}
            </p>

            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl tracking-[0.12em] font-medium gold-shimmer drop-shadow-[0_6px_24px_rgba(0,0,0,0.45)] mb-4">
              {config.museumTitle}
            </h1>

            <p className="font-serif italic text-base sm:text-lg text-[#F5ECE0]/90 tracking-wide mb-7">
              {config.museumTagline}
            </p>

            <p className="font-serif text-lg sm:text-xl md:text-[22px] leading-relaxed text-[#FCF6EB] max-w-xl mb-10 drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]">
              {config.welcomeMessage}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={enterMuseum}
                className="w-full sm:w-auto whitespace-nowrap flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-gradient-to-r from-[#C9A46B] via-[#DFC18A] to-[#C29B5F] text-[#261D17] font-display text-xs sm:text-sm tracking-[0.2em] font-semibold shadow-[0_12px_36px_rgba(201,164,107,0.42)] hover:brightness-105 transition"
              >
                <Sparkles className="w-4 h-4 shrink-0" />
                ENTRER DANS LE MUSÉE
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => openModal({ type: 'story' })}
                className="w-full sm:w-auto whitespace-nowrap flex items-center justify-center gap-2.5 px-7 py-4 rounded-full bg-[#FDFBF7]/16 backdrop-blur-md border border-[#E8D5B0]/60 text-[#FDF7EC] font-display text-xs sm:text-sm tracking-[0.18em] hover:bg-[#FDFBF7]/26 transition"
              >
                <BookOpen className="w-4 h-4 shrink-0" />
                DÉCOUVRIR NOTRE HISTOIRE
              </motion.button>
            </div>
          </motion.div>

          {/* Bottom poetic ornament */}
          <div className="relative z-10 px-4 py-1.5 rounded-full bg-[#1B130E]/45 backdrop-blur-sm text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#F5E8CE]/90 text-center">
            {device.isTouch || device.kind === 'mobile'
              ? 'Expérience tactile • Portrait & Paysage'
              : 'Une promenade à deux • Clavier & Souris'}
          </div>
        </motion.div>
      )}

      {phase === 'entering' && (
        <motion.div
          key="entering"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          className="fixed inset-0 z-20 flex items-end justify-center pb-14 pointer-events-none"
        >
          <div className="px-6 py-2.5 rounded-full bg-[#1C1612]/55 backdrop-blur-md border border-[#E8D5B0]/35 text-[#F6EBD8] font-serif italic text-lg tracking-wide">
            Les portes de notre histoire s’ouvrent…
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
