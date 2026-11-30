import React, { useState } from 'react';
import { SensoryPreferences, UserSession, VaultMemoryItem } from '../types';
import { LumiMascot, MascotMood } from './LumiMascot';
import { playSensoryTone, speakLumiLine, stopLumiSpeech } from '../utils/sensoryAudio';

interface CompanionWorkspaceProps {
  session: UserSession;
  sensoryPrefs: SensoryPreferences;
  vaultItems: VaultMemoryItem[];
  onAddVaultItem: (item: Omit<VaultMemoryItem, 'id' | 'updatedAt'>) => void;
  onTogglePin: (id: string) => void;
  onDeleteVaultItem: (id: string) => void;
  onClearVault: () => void;
  onToggleMute: () => void;
  onOpenSensoryModal: () => void;
  onOpenVaultModal: () => void;
  onSignOut: () => void;
}

const VOICE_PRESETS = [
  'Summarize my afternoon focus blocks gently.',
  'Vault session active. Zero external retention enabled.',
  'Good to see you. Ready to organize your priorities.',
];

export const CompanionWorkspace: React.FC<CompanionWorkspaceProps> = ({
  session,
  sensoryPrefs,
  vaultItems,
  onAddVaultItem,
  onTogglePin,
  onDeleteVaultItem,
  onClearVault,
  onToggleMute,
  onOpenSensoryModal,
  onOpenVaultModal,
  onSignOut,
}) => {
  const [mascotMood, setMascotMood] = useState<MascotMood>('happy');
  const [speechText, setSpeechText] = useState(
    `Welcome back, ${session.name.split(' ')[0]}. Your Zero-Retention Vault is unlocked.`
  );
  const [activeCategory, setActiveCategory] = useState<'All' | VaultMemoryItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [newTitle, setNewTitle] = useState('');
  const [newSummary, setNewSummary] = useState('');
  const [newCategory, setNewCategory] = useState<VaultMemoryItem['category']>('Focus');
  const [isAddingMemory, setIsAddingMemory] = useState(false);

  const filteredItems = vaultItems.filter((item) => {
    const matchesCat = activeCategory === 'All' || item.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const sortedItems = [...filteredItems].sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const handleSpeak = (textToSpeak: string) => {
    speakLumiLine(
      textToSpeak,
      sensoryPrefs,
      () => setMascotMood('speaking'),
      () => setMascotMood('happy')
    );
  };

  const handleCreateMemory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSummary.trim()) return;
    playSensoryTone('success', sensoryPrefs);
    onAddVaultItem({
      title: newTitle.trim(),
      summary: newSummary.trim(),
      category: newCategory,
      pinned: false,
    });
    setNewTitle('');
    setNewSummary('');
    setIsAddingMemory(false);
  };

  const providerLabel =
    session.provider === 'google'
      ? 'Google OAuth'
      : session.provider === 'github'
      ? 'GitHub OAuth'
      : session.provider === 'trial'
      ? '14-Day Free Trial'
      : 'Email Vault Key';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Top Bar (3-zone contract) */}
      <header className="border-b border-outline-variant/30 bg-surface-container-lowest/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-[1240px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-lg font-bold tracking-tight text-on-surface whitespace-nowrap">
              Lumi AI
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-on-surface-variant">
            <button
              type="button"
              onClick={onOpenVaultModal}
              className="hover:text-on-surface transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Zero-Retention Vault
            </button>
            <button
              type="button"
              onClick={onOpenSensoryModal}
              className="hover:text-on-surface transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sensory Calibration
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              className="hover:text-on-surface transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sensoryPrefs.isMuted ? 'Unmute Voice' : 'Mute Voice'}
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-on-surface-variant truncate max-w-[180px]">
              {session.email}
            </span>
            <button
              type="button"
              onClick={() => {
                stopLumiSpeech();
                playSensoryTone('tap', sensoryPrefs);
                onSignOut();
              }}
              className="px-4 py-2 rounded-full bg-surface-container hover:bg-surface-container-high text-xs font-semibold text-on-surface transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace Split */}
      <main className="flex-1 w-full max-w-[1240px] mx-auto px-4 lg:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Companion Stage */}
        <section className="lg:col-span-5 rounded-[2.5rem] bg-surface-container-low p-6 lg:p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 right-0 w-64 h-64 rounded-full bg-secondary-container/40 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <div>
              <h1 className="text-xl font-semibold text-on-surface tracking-tight">
                {session.name}
              </h1>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {providerLabel} · {session.rememberFor30Days ? '30-day session' : 'Tab-only session'}
              </p>
            </div>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={sensoryPrefs.isMuted ? 'Unmute Lumi' : 'Mute Lumi'}
              className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
                sensoryPrefs.isMuted
                  ? 'bg-surface-container-high text-on-surface-variant'
                  : 'bg-primary-fixed text-on-primary-fixed'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {sensoryPrefs.isMuted ? 'volume_off' : 'volume_up'}
              </span>
            </button>
          </div>

          <div className="relative z-10 my-2">
            <LumiMascot
              mood={mascotMood}
              reducedMotion={sensoryPrefs.reducedMotion}
              onInteract={() => handleSpeak(speechText)}
              className="w-full h-[300px]"
            />
          </div>

          {/* Voice Synthesis Tester */}
          <div className="relative z-10 bg-surface-container-lowest/90 backdrop-blur-md rounded-3xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface">
                Realtime Voice Synthesis
              </span>
              <span className="text-[11px] font-medium text-secondary tabular-nums">
                {mascotMood === 'speaking' ? 'Speaking' : 'Ready'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={speechText}
                onChange={(e) => setSpeechText(e.target.value)}
                aria-label="Phrase for Lumi to speak"
                className="flex-1 bg-surface-container-low rounded-full px-4 py-2 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                type="button"
                onClick={() => handleSpeak(speechText)}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-semibold hover:brightness-105 transition whitespace-nowrap cursor-pointer"
              >
                Speak
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {VOICE_PRESETS.map((preset, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setSpeechText(preset);
                    handleSpeak(preset);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-full bg-surface-container-low hover:bg-primary-fixed/40 text-on-surface-variant hover:text-on-primary-fixed transition cursor-pointer"
                >
                  Preset {index + 1}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Zero-Retention Personal Memory Vault */}
        <section className="lg:col-span-7 rounded-[2.5rem] bg-surface-container-lowest p-6 lg:p-8 shadow-sm flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl font-semibold text-on-surface tracking-tight">
                Personal Memory Vault
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                {vaultItems.length} local encrypted entries · Stored only in this browser
              </p>
            </div>

            <div className="flex items-center gap-2">
              {vaultItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    playSensoryTone('privacy', sensoryPrefs);
                    onClearVault();
                  }}
                  className="px-3.5 py-2 rounded-full bg-surface-container hover:bg-error-container hover:text-on-error-container text-xs font-semibold text-on-surface-variant transition cursor-pointer"
                >
                  Purge Vault
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playSensoryTone('tap', sensoryPrefs);
                  setIsAddingMemory((prev) => !prev);
                }}
                className="px-4 py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary text-xs font-semibold hover:brightness-105 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {isAddingMemory ? 'close' : 'add'}
                </span>
                <span>{isAddingMemory ? 'Cancel' : 'Add Memory'}</span>
              </button>
            </div>
          </div>

          {isAddingMemory && (
            <form
              onSubmit={handleCreateMemory}
              className="mb-5 p-4 rounded-3xl bg-surface-container-low space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Memory title (e.g., Morning focus window)"
                  className="sm:col-span-2 bg-surface-container-lowest rounded-full px-4 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as VaultMemoryItem['category'])
                  }
                  className="bg-surface-container-lowest rounded-full px-4 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  <option value="Focus">Focus</option>
                  <option value="Preferences">Preferences</option>
                  <option value="Context">Context</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Context Lumi should remember during this session..."
                className="w-full bg-surface-container-lowest rounded-2xl px-4 py-2.5 text-xs text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container transition cursor-pointer"
                >
                  Save to Vault
                </button>
              </div>
            </form>
          )}

          {/* Filter & Search Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-1 p-1 bg-surface-container-low rounded-full">
              {(['All', 'Focus', 'Preferences', 'Context'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative flex items-center min-w-[200px] flex-1 sm:flex-initial">
              <span className="material-symbols-outlined absolute left-3 text-outline text-[18px]">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vault..."
                className="w-full bg-surface-container-low rounded-full pl-9 pr-4 py-1.5 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary/25"
              />
            </div>
          </div>

          {/* Memory List */}
          <div className="flex-1 divide-y divide-outline-variant/30 overflow-y-auto">
            {sortedItems.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-surface-container-low flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[24px]">inventory_2</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-on-surface">
                    No matching vault entries
                  </p>
                  <p className="text-xs text-on-surface-variant mt-1">
                    Add personal context notes or reset your filter to view saved memories.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory('All');
                    setSearchQuery('');
                    setIsAddingMemory(true);
                  }}
                  className="px-4 py-2 rounded-full bg-primary-fixed text-on-primary-fixed text-xs font-semibold hover:bg-primary-fixed-dim transition cursor-pointer"
                >
                  Log First Memory
                </button>
              </div>
            ) : (
              sortedItems.map((item) => (
                <div
                  key={item.id}
                  className="py-4 flex items-start justify-between gap-4 hover:bg-surface-container-low/50 px-3 -mx-3 rounded-2xl transition"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs text-on-surface-variant">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.updatedAt}</span>
                      {item.pinned && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-primary font-semibold">Pinned</span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-on-surface">{item.title}</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      {item.summary}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        playSensoryTone('tap', sensoryPrefs);
                        onTogglePin(item.id);
                      }}
                      aria-label={item.pinned ? 'Unpin memory' : 'Pin memory'}
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                        item.pinned
                          ? 'bg-primary-fixed text-primary'
                          : 'text-outline hover:bg-surface-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">push_pin</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playSensoryTone('tap', sensoryPrefs);
                        onDeleteVaultItem(item.id);
                      }}
                      aria-label="Delete memory"
                      className="w-8 h-8 rounded-full text-outline hover:bg-error-container hover:text-on-error-container flex items-center justify-center transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
};
