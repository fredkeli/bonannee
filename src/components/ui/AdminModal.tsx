import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Lock, Plus, Trash2, Download, Upload, RotateCcw, Image as ImageIcon } from 'lucide-react';
import { useMuseum } from '../../context/MuseumContext';
import { GalleryRoomId } from '../../types/museum';

type AdminTab = 'photos' | 'texts' | 'letter' | 'newyear' | 'music';

export const AdminModal: React.FC = () => {
  const {
    activeModal,
    closeModal,
    config,
    updateConfig,
    addPhoto,
    updatePhoto,
    deletePhoto,
    resetConfigToDefault,
  } = useMuseum();

  const [unlocked, setUnlocked] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<AdminTab>('photos');
  const [filterRoom, setFilterRoom] = useState<GalleryRoomId | 'all'>('all');

  // New photo form state
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState('31 December 2026');
  const [newRoom, setNewRoom] = useState<GalleryRoomId>('salle1');
  const [newDesc, setNewDesc] = useState('');
  const [newImg, setNewImg] = useState('');

  if (activeModal.type !== 'admin') return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === config.adminPassword) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Mot de passe incorrect (par défaut : museum2027)');
    }
  };

  const handleFileToDataUrl = (file: File, onReady: (dataUrl: string) => void) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') onReady(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const nextNum = String(config.photos.length + 1).padStart(3, '0');
    addPhoto({
      exhibitionNumber: nextNum,
      roomId: newRoom,
      title: newTitle.trim(),
      date: newDate.trim(),
      description: newDesc.trim() || 'Un souvenir précieux ajouté à notre musée.',
      imageUrl: newImg.trim() || undefined,
      artTheme: 'sunset-couple',
      palette: ['#F2D3C4', '#D4A88E', '#5A4136'],
    });
    setNewTitle('');
    setNewDesc('');
    setNewImg('');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'museum-of-us-config.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string);
        updateConfig((prev) => ({ ...prev, ...parsed }));
      } catch {
        alert('Fichier JSON invalide.');
      }
    };
    reader.readAsText(file);
  };

  const visiblePhotos =
    filterRoom === 'all' ? config.photos : config.photos.filter((p) => p.roomId === filterRoom);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeModal}
        className="fixed inset-0 z-50 bg-[#1B1410]/70 backdrop-blur-md flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.94, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-4xl max-h-[88vh] flex flex-col rounded-3xl bg-[#FBF7F0] border border-[#C9A46B] shadow-museum overflow-hidden text-[#2C221B]"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-[#2C221B] text-[#F7EBDA] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#DFC18A]" />
              <div>
                <h2 className="font-display text-sm tracking-[0.2em]">ESPACE ADMINISTRATION</h2>
                <p className="text-[11px] text-[#D4B483]">Personnaliser le musée, les photos et les textes</p>
              </div>
            </div>
            <button onClick={closeModal} className="p-2 rounded-full hover:bg-white/10">
              <X className="w-4 h-4" />
            </button>
          </div>

          {!unlocked ? (
            <form onSubmit={handleLogin} className="p-10 max-w-md mx-auto text-center space-y-4">
              <p className="font-serif italic text-xl text-[#4B3A2C]">
                Entrez le mot de passe conservateur pour modifier votre musée.
              </p>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mot de passe (défaut : museum2027)"
                className="w-full rounded-xl border border-[#C9A46B] bg-white px-4 py-3 text-center text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A46B]/40"
              />
              {error && <p className="text-xs text-[#B3554E]">{error}</p>}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#C9A46B] to-[#DFC18A] font-display text-xs tracking-[0.2em] font-semibold text-[#231A14]"
              >
                DÉVERROUILLER
              </button>
            </form>
          ) : (
            <>
              {/* Tabs & Import/Export toolbar */}
              <div className="px-6 py-3 bg-[#F3EADF] border-b border-[#D4B483]/40 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['photos', `Photos (${config.photos.length})`],
                      ['letter', 'Lettre'],
                      ['newyear', 'Nouvel An'],
                      ['texts', 'Textes & Accueil'],
                      ['music', 'Musique & Sécurité'],
                    ] as [AdminTab, string][]
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      onClick={() => setTab(id)}
                      className={`px-3 py-1.5 rounded-full text-xs transition ${
                        tab === id
                          ? 'bg-[#2C221B] text-[#F8EEDB]'
                          : 'bg-white text-[#5A4634] hover:bg-[#EAE0CE]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleExportJson}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4B483]/50 text-[11px]"
                    title="Exporter la configuration JSON"
                  >
                    <Download className="w-3.5 h-3.5" /> Exporter
                  </button>
                  <label className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#D4B483]/50 text-[11px] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" /> Importer
                    <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
                  </label>
                  <button
                    onClick={() => {
                      if (window.confirm('Réinitialiser tout le musée aux valeurs par défaut ?')) {
                        resetConfigToDefault();
                      }
                    }}
                    className="p-1.5 rounded-lg bg-white border border-[#D4B483]/50 text-[#B3554E]"
                    title="Réinitialiser"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="p-6 overflow-y-auto museum-scroll flex-1 space-y-6">
                {tab === 'photos' && (
                  <>
                    {/* Add Photo Form */}
                    <form onSubmit={handleAddPhoto} className="rounded-2xl bg-[#F4ECDE] border border-[#D4B483]/45 p-4 space-y-3">
                      <h3 className="font-display text-xs tracking-[0.18em] uppercase text-[#6B503E] flex items-center gap-1.5">
                        <Plus className="w-4 h-4 text-[#C9A46B]" /> Ajouter une photographie
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <input
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="Titre du souvenir"
                          className="rounded-xl border border-[#D4B483]/50 bg-white px-3 py-2 text-xs"
                        />
                        <input
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          placeholder="Date (ex: 14 February 2025)"
                          className="rounded-xl border border-[#D4B483]/50 bg-white px-3 py-2 text-xs"
                        />
                        <select
                          value={newRoom}
                          onChange={(e) => setNewRoom(e.target.value as GalleryRoomId)}
                          className="rounded-xl border border-[#D4B483]/50 bg-white px-3 py-2 text-xs"
                        >
                          <option value="salle1">Salle 1 : First Memories</option>
                          <option value="salle2">Salle 2 : Beautiful Moments</option>
                          <option value="salle3">Salle 3 : The Little Things</option>
                          <option value="salle4">Salle 4 : Forever Us</option>
                          <option value="memory-wall">The Memory Wall</option>
                        </select>
                      </div>
                      <textarea
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Description romantique..."
                        rows={2}
                        className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3 py-2 text-xs"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          value={newImg}
                          onChange={(e) => setNewImg(e.target.value)}
                          placeholder="URL de l'image ou chemin (/photos/01.jpg)"
                          className="flex-1 min-w-[200px] rounded-xl border border-[#D4B483]/50 bg-white px-3 py-2 text-xs"
                        />
                        <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-dashed border-[#C9A46B] text-xs cursor-pointer">
                          <ImageIcon className="w-3.5 h-3.5 text-[#9A7843]" /> Importer photo
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleFileToDataUrl(f, setNewImg);
                            }}
                            className="hidden"
                          />
                        </label>
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#C9A46B] text-white text-xs font-medium"
                        >
                          Ajouter au musée
                        </button>
                      </div>
                    </form>

                    {/* Filter */}
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[11px] uppercase tracking-widest text-[#8A7052] mr-1">Filtrer :</span>
                      {(['all', 'salle1', 'salle2', 'salle3', 'salle4', 'memory-wall'] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => setFilterRoom(r)}
                          className={`px-2.5 py-1 rounded-full text-[11px] border ${
                            filterRoom === r ? 'bg-[#C9A46B] text-white border-[#C9A46B]' : 'bg-white border-[#D4B483]/40'
                          }`}
                        >
                          {r === 'all' ? 'Toutes' : r}
                        </button>
                      ))}
                    </div>

                    {/* Photo Editor List */}
                    <div className="space-y-3">
                      {visiblePhotos.map((p) => (
                        <div key={p.id} className="rounded-2xl bg-white border border-[#D4B483]/40 p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
                          <div className="md:col-span-3 space-y-1.5">
                            <input
                              value={p.exhibitionNumber}
                              onChange={(e) => updatePhoto(p.id, { exhibitionNumber: e.target.value })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2 py-1 text-[11px] font-mono"
                              placeholder="Nº"
                            />
                            <input
                              value={p.date || ''}
                              onChange={(e) => updatePhoto(p.id, { date: e.target.value })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2 py-1 text-xs"
                              placeholder="Date (optionnelle)"
                            />
                            <select
                              value={p.frame || 'gold'}
                              onChange={(e) => updatePhoto(p.id, { frame: e.target.value as 'gold' | 'champagne' | 'walnut' | 'ivory' })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2 py-1 text-[11px]"
                            >
                              <option value="gold">Cadre Or</option>
                              <option value="champagne">Cadre Champagne</option>
                              <option value="walnut">Cadre Noyer</option>
                              <option value="ivory">Cadre Ivoire</option>
                            </select>
                          </div>
                          <div className="md:col-span-6 space-y-1.5">
                            <input
                              value={p.title}
                              onChange={(e) => updatePhoto(p.id, { title: e.target.value })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2.5 py-1 text-xs font-semibold"
                              placeholder="Titre"
                            />
                            <textarea
                              value={p.description || ''}
                              onChange={(e) => updatePhoto(p.id, { description: e.target.value })}
                              rows={2}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2.5 py-1 text-xs"
                              placeholder="Description"
                            />
                            <textarea
                              value={p.story || ''}
                              onChange={(e) => updatePhoto(p.id, { story: e.target.value })}
                              rows={2}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2.5 py-1 text-xs italic"
                              placeholder="Histoire personnelle (THE STORY BEHIND THE PICTURE)"
                            />
                            <input
                              value={p.quote || ''}
                              onChange={(e) => updatePhoto(p.id, { quote: e.target.value })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2.5 py-1 text-[11px]"
                              placeholder="Citation romantique (optionnelle)"
                            />
                            <input
                              value={p.imageUrl || ''}
                              onChange={(e) => updatePhoto(p.id, { imageUrl: e.target.value || undefined })}
                              className="w-full rounded-lg border border-[#E5D9C6] px-2.5 py-1 text-[11px]"
                              placeholder="URL image (vide = œuvre artistique par défaut)"
                            />
                          </div>
                          <div className="md:col-span-3 flex flex-col gap-1.5 items-end">
                            <label className="w-full text-center px-2 py-1.5 rounded-lg bg-[#F4ECDE] border border-[#D4B483]/50 text-[11px] cursor-pointer">
                              Remplacer photo
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  const f = e.target.files?.[0];
                                  if (f) handleFileToDataUrl(f, (url) => updatePhoto(p.id, { imageUrl: url }));
                                }}
                                className="hidden"
                              />
                            </label>
                            <button
                              onClick={() => deletePhoto(p.id)}
                              className="flex items-center gap-1 text-[11px] text-[#B3554E] hover:underline"
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Supprimer
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {tab === 'letter' && (
                  <div className="space-y-3">
                    <input
                      value={config.loveLetter.title}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, loveLetter: { ...p.loveLetter, title: e.target.value } }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm font-semibold"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        value={config.loveLetter.salutation}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, loveLetter: { ...p.loveLetter, salutation: e.target.value } }))
                        }
                        className="rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                      />
                      <input
                        value={config.loveLetter.date}
                        onChange={(e) =>
                          updateConfig((p) => ({ ...p, loveLetter: { ...p.loveLetter, date: e.target.value } }))
                        }
                        className="rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                    <textarea
                      rows={8}
                      value={config.loveLetter.paragraphs.join('\n\n')}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          loveLetter: {
                            ...p.loveLetter,
                            paragraphs: e.target.value.split(/\n{2,}/).filter(Boolean),
                          },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2.5 text-sm leading-relaxed"
                    />
                    <input
                      value={config.loveLetter.signature}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, loveLetter: { ...p.loveLetter, signature: e.target.value } }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                )}

                {tab === 'newyear' && (
                  <div className="space-y-3">
                    <label className="text-xs font-medium block">Titre du message</label>
                    <input
                      value={config.newYear.messageTitle}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, newYear: { ...p.newYear, messageTitle: e.target.value } }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                    <label className="text-xs font-medium block">Date cible du compte à rebours (ISO)</label>
                    <input
                      value={config.newYear.targetIsoDate}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, newYear: { ...p.newYear, targetIsoDate: e.target.value } }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm font-mono"
                    />
                    <label className="text-xs font-medium block">Lignes du message (une par ligne)</label>
                    <textarea
                      rows={6}
                      value={config.newYear.messageLines.join('\n')}
                      onChange={(e) =>
                        updateConfig((p) => ({
                          ...p,
                          newYear: { ...p.newYear, messageLines: e.target.value.split('\n') },
                        }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                    <label className="text-xs font-medium block">Signature</label>
                    <input
                      value={config.newYear.signature}
                      onChange={(e) =>
                        updateConfig((p) => ({ ...p, newYear: { ...p.newYear, signature: e.target.value } }))
                      }
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                )}

                {tab === 'texts' && (
                  <div className="space-y-3">
                    <label className="text-xs font-medium block">Titre principal du musée</label>
                    <input
                      value={config.museumTitle}
                      onChange={(e) => updateConfig((p) => ({ ...p, museumTitle: e.target.value }))}
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                    <label className="text-xs font-medium block">Sous-titre</label>
                    <input
                      value={config.museumSubtitle}
                      onChange={(e) => updateConfig((p) => ({ ...p, museumSubtitle: e.target.value }))}
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                    <label className="text-xs font-medium block">Message d’accueil</label>
                    <textarea
                      rows={3}
                      value={config.welcomeMessage}
                      onChange={(e) => updateConfig((p) => ({ ...p, welcomeMessage: e.target.value }))}
                      className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                )}

                {tab === 'music' && (
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-medium block mb-1">
                        URL musique romantique personnalisée (optionnel — vide = piano romantique intégré)
                      </label>
                      <input
                        value={config.customMusicUrl || ''}
                        onChange={(e) => updateConfig((p) => ({ ...p, customMusicUrl: e.target.value }))}
                        placeholder="/audio/notre-chanson.mp3"
                        className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1">
                        URL musique festive Nouvel An (optionnel)
                      </label>
                      <input
                        value={config.celebrationMusicUrl || ''}
                        onChange={(e) => updateConfig((p) => ({ ...p, celebrationMusicUrl: e.target.value }))}
                        placeholder="/audio/newyear.mp3"
                        className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium block mb-1">Mot de passe d’administration</label>
                      <input
                        value={config.adminPassword}
                        onChange={(e) => updateConfig((p) => ({ ...p, adminPassword: e.target.value }))}
                        className="w-full rounded-xl border border-[#D4B483]/50 bg-white px-3.5 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
