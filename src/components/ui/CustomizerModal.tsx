import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, Users, Trash2 } from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';
import { HairStyle, OutfitStyle } from '../../types/museum';

const SKIN_SWATCHES = ['#F6DFC8', '#F0CEB2', '#E2B48E', '#C68E64', '#9A6542', '#68422C'];
const HAIR_SWATCHES = ['#1E1612', '#3B261B', '#6A442E', '#B48852', '#D8C094', '#8A4842'];
const OUTFIT_SWATCHES = ['#2C2623', '#4F4239', '#DFB6B0', '#C9A46B', '#F2EBDF', '#596773', '#7A3E42', '#4D5E52'];

const HAIR_OPTIONS: { value: HairStyle; label: string }[] = [
  { value: 'short', label: 'Court élégant' },
  { value: 'wavy', label: 'Ondulé' },
  { value: 'long', label: 'Long fluide' },
  { value: 'bun', label: 'Chignon' },
  { value: 'bob', label: 'Carré' },
  { value: 'curly', label: 'Bouclé' },
];

const OUTFIT_OPTIONS: { value: OutfitStyle; label: string }[] = [
  { value: 'suit', label: 'Costume' },
  { value: 'coat', label: 'Manteau long' },
  { value: 'trench', label: 'Trench' },
  { value: 'sweater', label: 'Pull chic' },
  { value: 'dress', label: 'Robe midi' },
  { value: 'gown', label: 'Robe de soirée' },
];

export const CustomizerModal: React.FC = () => {
  const { activeModal, closeModal, config, updateCharacter, updateConfig } = useMuseum();
  const [tab, setTab] = useState<'partnerA' | 'partnerB'>('partnerA');

  if (activeModal.type !== 'customizer') return null;

  const char = config.characters[tab];

  const handleModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    updateCharacter(tab, { customModelUrl: url, customModelName: file.name });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeModal}
        className="fixed inset-0 z-40 bg-[#1B1410]/55 backdrop-blur-sm flex items-center justify-end p-4"
      >
        <motion.div
          initial={{ x: 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 60, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-md max-h-[90vh] overflow-y-auto museum-scroll rounded-3xl bg-[#FBF7F0] border border-[#D4B483] p-6 shadow-museum text-[#2C221B]"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] tracking-[0.28em] uppercase text-[#9A7843]">Personnalisation 3D</p>
              <h2 className="font-display text-xl tracking-wider">Nos Personnages</h2>
            </div>
            <button onClick={closeModal} className="p-2 rounded-full hover:bg-[#D4B483]/20">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Walking Mode & Lead switcher */}
          <div className="rounded-2xl bg-[#F3EADF] p-3.5 mb-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-medium text-[#5A4634]">
                <Users className="w-3.5 h-3.5 text-[#C9A46B]" /> Mode de marche
              </span>
              <div className="flex gap-1.5">
                {(['side-by-side', 'follow'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => updateConfig((p) => ({ ...p, followMode: m }))}
                    className={`px-2.5 py-1 rounded-full text-[11px] transition ${
                      config.followMode === m
                        ? 'bg-[#C9A46B] text-[#FDFBF7] font-medium'
                        : 'bg-[#FDFBF7] text-[#5A4634]'
                    }`}
                  >
                    {m === 'side-by-side' ? 'Côte à côte' : 'Suivre'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#5A4634]">Personnage guidé</span>
              <div className="flex gap-1.5">
                {(['partnerA', 'partnerB'] as const).map((id) => (
                  <button
                    key={id}
                    onClick={() => updateConfig((p) => ({ ...p, leadCharacter: id }))}
                    className={`px-2.5 py-1 rounded-full text-[11px] transition ${
                      config.leadCharacter === id
                        ? 'bg-[#2C221B] text-[#FDFBF7]'
                        : 'bg-[#FDFBF7] text-[#5A4634]'
                    }`}
                  >
                    {config.characters[id].name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Character tabs */}
          <div className="grid grid-cols-2 gap-2 mb-5">
            {(['partnerA', 'partnerB'] as const).map((id) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`py-2.5 rounded-2xl font-display text-xs tracking-wider border transition ${
                  tab === id
                    ? 'bg-[#2C221B] text-[#F6E9D2] border-[#C9A46B]'
                    : 'bg-[#FDFBF7] text-[#5A4634] border-[#D4B483]/40 hover:bg-[#F3EADF]'
                }`}
              >
                {config.characters[id].name}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {/* Name */}
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] block mb-1">Nom</label>
              <input
                value={char.name}
                onChange={(e) => updateCharacter(tab, { name: e.target.value })}
                className="w-full rounded-xl bg-[#FDFBF7] border border-[#D4B483]/50 px-3 py-2 text-sm"
              />
            </div>

            {/* Skin Tone */}
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] block mb-1.5">Teint</label>
              <div className="flex gap-2">
                {SKIN_SWATCHES.map((col) => (
                  <button
                    key={col}
                    onClick={() => updateCharacter(tab, { skinColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-7 h-7 rounded-full border-2 transition ${
                      char.skinColor === col ? 'border-[#2C221B] scale-110' : 'border-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Hair style & color */}
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] block mb-1.5">Coiffure</label>
              <div className="grid grid-cols-3 gap-1.5 mb-2">
                {HAIR_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => updateCharacter(tab, { hairStyle: opt.value })}
                    className={`py-1.5 px-2 rounded-xl text-[11px] border transition ${
                      char.hairStyle === opt.value
                        ? 'bg-[#C9A46B] text-white border-[#C9A46B]'
                        : 'bg-white border-[#D4B483]/40 text-[#5A4634]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2">
                {HAIR_SWATCHES.map((col) => (
                  <button
                    key={col}
                    onClick={() => updateCharacter(tab, { hairColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-7 h-7 rounded-full border-2 transition ${
                      char.hairColor === col ? 'border-[#C9A46B] scale-110' : 'border-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Outfit style & color */}
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] block mb-1.5">Tenue</label>
              <div className="grid grid-cols-3 gap-1.5 mb-2">
                {OUTFIT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => updateCharacter(tab, { outfitStyle: opt.value })}
                    className={`py-1.5 px-2 rounded-xl text-[11px] border transition ${
                      char.outfitStyle === opt.value
                        ? 'bg-[#C9A46B] text-white border-[#C9A46B]'
                        : 'bg-white border-[#D4B483]/40 text-[#5A4634]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {OUTFIT_SWATCHES.map((col) => (
                  <button
                    key={col}
                    onClick={() => updateCharacter(tab, { outfitColor: col })}
                    style={{ backgroundColor: col }}
                    className={`w-7 h-7 rounded-full border-2 transition ${
                      char.outfitColor === col ? 'border-[#2C221B] scale-110' : 'border-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Height scale */}
            <div>
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] flex justify-between mb-1">
                <span>Taille</span>
                <span>{Math.round(char.heightScale * 100)}%</span>
              </label>
              <input
                type="range"
                min={0.86}
                max={1.12}
                step={0.01}
                value={char.heightScale}
                onChange={(e) => updateCharacter(tab, { heightScale: parseFloat(e.target.value) })}
                className="w-full accent-[#C9A46B]"
              />
            </div>

            {/* Custom GLB/GLTF 3D model importer */}
            <div className="pt-4 border-t border-[#D4B483]/35">
              <label className="text-[11px] uppercase tracking-widest text-[#8A7052] block mb-2">
                Importer un modèle 3D (.glb / .gltf)
              </label>
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border border-dashed border-[#C9A46B] bg-[#F4ECDF] text-xs font-medium text-[#5A4634] hover:bg-[#EDE0CC] cursor-pointer transition">
                <Upload className="w-4 h-4 text-[#9A7843]" />
                <span>{char.customModelName || 'Choisir un fichier .glb ou .gltf'}</span>
                <input type="file" accept=".glb,.gltf" onChange={handleModelUpload} className="hidden" />
              </label>
              {char.customModelUrl && (
                <button
                  onClick={() => updateCharacter(tab, { customModelUrl: undefined, customModelName: undefined })}
                  className="mt-2 flex items-center gap-1 text-[11px] text-[#B3554E] hover:underline"
                >
                  <Trash2 className="w-3 h-3" /> Revenir à l’avatar intégré
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
