import { useEffect, useState } from 'react';
import { CompanionHome } from './components/CompanionHome';
import { CompanionWorkspace } from './components/CompanionWorkspace';
import { SensoryModal } from './components/SensoryModal';
import { SignInScreen } from './components/SignInScreen';
import { VaultInfoModal } from './components/VaultInfoModal';
import { SensoryPreferences, UserSession, VaultMemoryItem } from './types';
import { playSensoryTone } from './utils/sensoryAudio';

const SESSION_STORAGE_KEY = 'lumi_ai_session_v1';
const SENSORY_STORAGE_KEY = 'lumi_ai_sensory_v1';
const VAULT_STORAGE_KEY = 'lumi_ai_vault_v1';

const DEFAULT_SENSORY: SensoryPreferences = {
  isMuted: false,
  volume: 0.85,
  soundProfile: 'warm-chime',
  hapticPulse: true,
  voiceRate: 1.0,
  reducedMotion: false,
  voiceEngine: 'elevenlabs',
  speechLanguage: 'auto',
  elevenlabs: {
    voiceId: 'EXAVITQu4vr4xnSDxMaL', // Sarah (Multilingual / Natural Accent)
    modelId: 'eleven_multilingual_v2',
    stability: 0.5,
    similarityBoost: 0.75,
  },
};

const DEFAULT_DEMO_SESSION: UserSession = {
  email: 'alex.rivera@designflow.studio',
  name: 'Alex Rivera',
  provider: 'google',
  rememberFor30Days: true,
  signedInAt: new Date().toISOString(),
  sessionId: 'lumi_creative_workspace',
};

const INITIAL_VAULT_ITEMS: VaultMemoryItem[] = [
  {
    id: 'mem-1',
    title: 'Deep Design Sprint Cadence',
    summary:
      'Keep voice reminders calm and concise between 09:00 and 12:30 during studio review blocks.',
    category: 'Focus',
    pinned: true,
    updatedAt: 'Today · 09:15',
  },
  {
    id: 'mem-2',
    title: 'Audio & Haptic Sensitivity',
    summary:
      'Prefer warm major-triad harmonic chimes over sharp notification pings when switching contexts.',
    category: 'Preferences',
    pinned: false,
    updatedAt: 'Yesterday · 17:40',
  },
  {
    id: 'mem-3',
    title: 'DesignFlow Studio Q4 Brief',
    summary:
      'Primary palette uses soft lilac surfaces (#faf9fe) paired with deep indigo (#5c4cb3) and teal (#066b57).',
    category: 'Context',
    pinned: false,
    updatedAt: 'Nov 27 · 14:20',
  },
];

function loadInitialSession(): UserSession | null {
  try {
    const local = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (local) return JSON.parse(local) as UserSession;
    const tab = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (tab) return JSON.parse(tab) as UserSession;
  } catch {
    return null;
  }
  return null;
}

function loadSensoryPreferences(): SensoryPreferences {
  try {
    const raw = window.localStorage.getItem(SENSORY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SensoryPreferences>;
      // Auto-migrate from legacy British voice (Alice) to multilingual Indian-friendly voice
      if (parsed.elevenlabs?.voiceId === 'Xb7hH8MSUJpSbSDYk0k2') {
        parsed.elevenlabs.voiceId = 'EXAVITQu4vr4xnSDxMaL';
        parsed.elevenlabs.modelId = 'eleven_multilingual_v2';
      }
      return { ...DEFAULT_SENSORY, ...parsed };
    }
  } catch {
    // ignore storage errors
  }
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return { ...DEFAULT_SENSORY, reducedMotion: Boolean(prefersReduced) };
}

function loadVaultItems(): VaultMemoryItem[] {
  try {
    const raw = window.localStorage.getItem(VAULT_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as VaultMemoryItem[];
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_VAULT_ITEMS;
}

export default function App() {
  const [session, setSession] = useState<UserSession | null>(() => loadInitialSession());
  const [sensoryPrefs, setSensoryPrefs] = useState<SensoryPreferences>(() =>
    loadSensoryPreferences()
  );
  const [vaultItems, setVaultItems] = useState<VaultMemoryItem[]>(() => loadVaultItems());
  const [activeView, setActiveView] = useState<'home' | 'vault'>('home');

  const [isSensoryModalOpen, setIsSensoryModalOpen] = useState(false);
  const [isVaultModalOpen, setIsVaultModalOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(SENSORY_STORAGE_KEY, JSON.stringify(sensoryPrefs));
    } catch {
      // ignore storage errors
    }
  }, [sensoryPrefs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vaultItems));
    } catch {
      // ignore storage errors
    }
  }, [vaultItems]);

  const handleAuthenticated = (nextSession: UserSession) => {
    setSession(nextSession);
    setActiveView('home');
    try {
      if (nextSession.rememberFor30Days) {
        window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
      } else {
        window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(nextSession));
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  };

  const handleSignOut = () => {
    setSession(null);
    try {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
      window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleToggleMute = () => {
    setSensoryPrefs((prev) => {
      const next = { ...prev, isMuted: !prev.isMuted };
      if (!next.isMuted) {
        playSensoryTone('chime', next);
      }
      return next;
    });
  };

  const handleAddVaultItem = (item: Omit<VaultMemoryItem, 'id' | 'updatedAt'>) => {
    const now = new Date();
    const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const created: VaultMemoryItem = {
      ...item,
      id: `mem-${Date.now()}`,
      updatedAt: `Today · ${timeLabel}`,
    };
    setVaultItems((prev) => [created, ...prev]);
  };

  const handleTogglePin = (id: string) => {
    setVaultItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, pinned: !item.pinned } : item))
    );
  };

  const handleDeleteVaultItem = (id: string) => {
    setVaultItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearVault = () => {
    setVaultItems([]);
  };

  return (
    <>
      {session ? (
        activeView === 'home' ? (
          <CompanionHome
            session={session}
            sensoryPrefs={sensoryPrefs}
            vaultItems={vaultItems}
            onOpenSensoryModal={() => setIsSensoryModalOpen(true)}
            onOpenVaultModal={() => setIsVaultModalOpen(true)}
            onSignOut={handleSignOut}
            onNavigateToVault={() => setActiveView('vault')}
            onUpdateSensoryPrefs={setSensoryPrefs}
          />
        ) : (
          <div className="relative">
            {/* Quick bar to return to Home view */}
            <div className="bg-surface-container-low px-6 py-2 flex items-center justify-between border-b border-outline-variant/30 text-xs">
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className="flex items-center gap-1.5 font-semibold text-primary hover:underline cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                <span>Back to Companion Home</span>
              </button>
              <span className="text-on-surface-variant">Zero-Retention Vault Explorer</span>
            </div>
            <CompanionWorkspace
              session={session}
              sensoryPrefs={sensoryPrefs}
              vaultItems={vaultItems}
              onAddVaultItem={handleAddVaultItem}
              onTogglePin={handleTogglePin}
              onDeleteVaultItem={handleDeleteVaultItem}
              onClearVault={handleClearVault}
              onToggleMute={handleToggleMute}
              onOpenSensoryModal={() => setIsSensoryModalOpen(true)}
              onOpenVaultModal={() => setIsVaultModalOpen(true)}
              onSignOut={handleSignOut}
            />
          </div>
        )
      ) : (
        <SignInScreen
          sensoryPrefs={sensoryPrefs}
          onToggleMute={handleToggleMute}
          onOpenSensoryModal={() => setIsSensoryModalOpen(true)}
          onOpenVaultModal={() => setIsVaultModalOpen(true)}
          onAuthenticated={handleAuthenticated}
        />
      )}

      {/* Sensory & Sound Customization Modal */}
      <SensoryModal
        isOpen={isSensoryModalOpen}
        onClose={() => setIsSensoryModalOpen(false)}
        preferences={sensoryPrefs}
        onChange={setSensoryPrefs}
      />

      {/* Vault Info & Privacy Guarantee Modal */}
      <VaultInfoModal
        isOpen={isVaultModalOpen}
        onClose={() => setIsVaultModalOpen(false)}
      />
    </>
  );
}
