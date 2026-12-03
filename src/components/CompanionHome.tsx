import React, { useState, useRef, useCallback, useEffect } from 'react';
import { SensoryPreferences, SpeechLanguage, UserSession } from '../types';
import { LumiMascot, MascotMood } from './LumiMascot';
import { SpatialBackground } from './SpatialBackground';
import { NavigationSection, NavTab } from './NavigationSection';
import {
  AppointmentsModal,
  ServicesModal,
  NoticesModal,
  MoreModal,
  CallReceptionModal,
} from './NavigationModals';
import { playSensoryTone, speakLumiLine } from '../utils/sensoryAudio';
import { generateRagAwareResponse } from '../utils/geminiApi';
import { RagMatch } from '../utils/collegeRagDb';
import { RagKnowledgeModal } from './RagKnowledgeModal';

interface CompanionHomeProps {
  session: UserSession;
  sensoryPrefs: SensoryPreferences;
  vaultItems?: any[];
  onOpenSensoryModal: () => void;
  onOpenVaultModal: () => void;
  onSignOut: () => void;
  onNavigateToVault?: () => void;
  onUpdateSensoryPrefs?: (next: SensoryPreferences) => void;
}

const QUICK_ACTIONS_BY_LANG: Record<'hi' | 'default', Array<{ icon: string; title: string; spoken: string }>> = {
  hi: [
    {
      icon: 'auto_fix_high',
      title: 'नोट्स ड्राफ्ट करें',
      spoken: 'स्प्रिंट नोट्स तैयार हैं: यूनीफाइड डिज़ाइन टोकन्स और सिक्योर लोकल मेमोरी।',
    },
    {
      icon: 'query_stats',
      title: 'टेस्ट सारांश',
      spoken: 'टेस्ट सारांश: वॉयस इंटरैक्शन पर 94% टास्क कम्प्लीशन रेट रहा।',
    },
    {
      icon: 'palette',
      title: 'टोकन बनाएं',
      spoken: 'कलर टोकन्स जेनरेट हो गए: सॉफ्ट लिलाक, डीप इंडिगो और रेडिएंट टील।',
    },
  ],
  default: [
    {
      icon: 'auto_fix_high',
      title: 'Draft notes',
      spoken: 'Sprint notes drafted with unified design tokens and encrypted memory.',
    },
    {
      icon: 'query_stats',
      title: 'Summarize tests',
      spoken: 'Test summary: 94% task completion rate across voice interactions.',
    },
    {
      icon: 'palette',
      title: 'Generate tokens',
      spoken: 'Color tokens generated: Soft lilac, Deep indigo, and Radiant teal.',
    },
  ],
};

const SUGGESTIONS_BY_LANG: Record<'hi' | 'default', string[]> = {
  hi: ['SISTec-R के प्रिंसिपल कौन हैं?', 'हाईएस्ट प्लेसमेंट पैकेज क्या है?', 'रिसेप्शन फोन नंबर बताओ'],
  default: ['Who is Principal of SISTec-R?', 'Find seat 0536IO241001', 'Highest placement package?'],
};

export const CompanionHome: React.FC<CompanionHomeProps> = ({
  session,
  sensoryPrefs,
  onOpenSensoryModal,
  onOpenVaultModal,
  onSignOut,
  onUpdateSensoryPrefs,
}) => {
  const [mascotMood, setMascotMood] = useState<MascotMood>('happy');
  const [mascotStatus, setMascotStatus] = useState<string>('');
  const [isListening, setIsListening] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [history, setHistory] = useState<Array<{ role: 'user' | 'model'; text: string }>>([]);

  // Navigation and Action Modals State
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('home');
  const [activeNavModal, setActiveNavModal] = useState<NavTab | 'call' | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [unreadNoticesCount, setUnreadNoticesCount] = useState(2);
  const [isRagModalOpen, setIsRagModalOpen] = useState(false);
  const [lastRagMatches, setLastRagMatches] = useState<RagMatch[]>([]);

  const currentLang: SpeechLanguage = sensoryPrefs.speechLanguage || 'auto';
  const isHindiMode = currentLang === 'hi';
  const firstName = session.name.split(' ')[0] || 'there';

  const getInitialGreeting = useCallback(
    (lang: SpeechLanguage) => {
      if (lang === 'hi') {
        return `नमस्ते ${firstName}! आज मैं आपकी क्या सहायता कर सकता हूँ?`;
      }
      if (lang === 'hinglish') {
        return `Namaste ${firstName}! How can I help you today? Aaj kya plan hai?`;
      }
      return `Namaste ${firstName}! How can I help you today?`;
    },
    [firstName]
  );

  const [speechText, setSpeechText] = useState(() => getInitialGreeting(currentLang));

  // Sync greeting when language switches
  useEffect(() => {
    setSpeechText(getInitialGreeting(currentLang));
  }, [currentLang, getInitialGreeting]);

  const inputRef = useRef<HTMLInputElement>(null);

  // Cycle languages on pill click
  const cycleLanguage = () => {
    playSensoryTone('tap', sensoryPrefs);
    const order: SpeechLanguage[] = ['auto', 'en-IN', 'hi', 'hinglish'];
    const nextIdx = (order.indexOf(currentLang) + 1) % order.length;
    const nextLang = order[nextIdx];
    onUpdateSensoryPrefs?.({ ...sensoryPrefs, speechLanguage: nextLang });

    let confirmation = 'Switched to Auto Detect (Hindi / English).';
    if (nextLang === 'en-IN') confirmation = 'Switched to Indian English accent.';
    if (nextLang === 'hi') confirmation = 'नमस्ते! अब मैं आपसे हिन्दी में बात करूँगा।';
    if (nextLang === 'hinglish') confirmation = 'Switched to Hinglish conversation mode.';

    setSpeechText(confirmation);
    speakLumiLine(
      confirmation,
      { ...sensoryPrefs, speechLanguage: nextLang },
      () => {
        setMascotMood('speaking');
        setMascotStatus(nextLang === 'hi' ? 'हिन्दी मोड' : 'Indian Voice');
      },
      () => {
        setMascotMood('happy');
        setMascotStatus('');
      }
    );
  };

  // Mascot Poke
  const handlePokeMascot = useCallback(() => {
    playSensoryTone('chime', sensoryPrefs);
    setMascotMood('celebrate');

    let line = `Ready when you are, ${firstName}! How can I assist you?`;
    let status = 'Ready! ✨';
    if (sensoryPrefs.speechLanguage === 'hi') {
      line = `मैं तैयार हूँ, ${firstName}! बताइए क्या शुरू करें? ✨`;
      status = 'तैयार! ✨';
    } else if (sensoryPrefs.speechLanguage === 'hinglish') {
      line = `Ready when you are, ${firstName}! Kuch naya start karein?`;
      status = 'Ready! ✨';
    }
    setMascotStatus(status);

    window.setTimeout(() => {
      speakLumiLine(
        line,
        sensoryPrefs,
        () => {
          setMascotMood('speaking');
          setMascotStatus(sensoryPrefs.speechLanguage === 'hi' ? 'बोल रहा हूँ...' : 'Speaking...');
        },
        () => {
          setMascotMood('happy');
          setMascotStatus('');
        }
      );
      setSpeechText(line);
    }, 300);
  }, [sensoryPrefs, firstName]);

  // Quick Action
  const handleQuickAction = (actionTitle: string, spokenText: string) => {
    playSensoryTone('tap', sensoryPrefs);
    setSpeechText(spokenText);

    speakLumiLine(
      spokenText,
      sensoryPrefs,
      () => {
        setMascotMood('speaking');
        setMascotStatus(actionTitle);
      },
      () => {
        setMascotMood('happy');
        setMascotStatus('');
      }
    );
  };

  // Suggestion Click
  const handleSuggestionChip = (prompt: string) => {
    playSensoryTone('tap', sensoryPrefs);
    setInputQuery(prompt);
    setMascotMood('curious');
    inputRef.current?.focus();
    window.setTimeout(() => setMascotMood('happy'), 1200);
  };

  // Submit Prompt with College RAG DB grounding + Gemini AI + ElevenLabs voice conversion
  const handleSendMessage = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const query = (overrideQuery !== undefined ? overrideQuery : inputQuery).trim();
    if (!query) return;

    playSensoryTone('success', sensoryPrefs);
    setInputQuery('');
    setMascotMood('thinking');
    setMascotStatus(isHindiMode ? 'Lumi सोच रहा है...' : 'Lumi is thinking...');

    const lower = query.toLowerCase();

    // Explicit instruction: switch to Hindi
    if (
      lower.includes('reply in hindi') ||
      lower.includes('speak in hindi') ||
      lower.includes('hindi me bolo') ||
      lower.includes('hindi please') ||
      lower.includes('हिंदी में बोलो') ||
      lower.includes('हिन्दी में')
    ) {
      onUpdateSensoryPrefs?.({ ...sensoryPrefs, speechLanguage: 'hi' });
      const reply =
        'बिल्कुल! अब से मैं आपसे हिन्दी में बात करूँगा। आप मुझसे कोई भी सवाल पूछ सकते हैं।';
      setLastRagMatches([]);
      setSpeechText(reply);
      speakLumiLine(
        reply,
        { ...sensoryPrefs, speechLanguage: 'hi' },
        () => {
          setMascotMood('speaking');
          setMascotStatus('बोल रहा हूँ...');
        },
        () => {
          setMascotMood('happy');
          setMascotStatus('');
        }
      );
      return;
    }

    // Explicit instruction: switch to English
    if (
      lower.includes('reply in english') ||
      lower.includes('speak in english') ||
      lower.includes('english me bolo') ||
      lower.includes('अंग्रेजी में')
    ) {
      onUpdateSensoryPrefs?.({ ...sensoryPrefs, speechLanguage: 'en-IN' });
      const reply = 'Sure! I have switched to Indian English accent. How can I assist you?';
      setLastRagMatches([]);
      setSpeechText(reply);
      speakLumiLine(
        reply,
        { ...sensoryPrefs, speechLanguage: 'en-IN' },
        () => {
          setMascotMood('speaking');
          setMascotStatus('Speaking...');
        },
        () => {
          setMascotMood('happy');
          setMascotStatus('');
        }
      );
      return;
    }

    try {
      // 1. Retrieve from College RAG DB + generate grounded answer
      const { text: lumiReply, rag } = await generateRagAwareResponse(query, {
        userName: firstName,
        language: currentLang,
        apiKey: sensoryPrefs.geminiApiKey,
        conversationHistory: history,
      });

      setLastRagMatches(rag.isCollegeQuery ? rag.matches : []);

      // 2. Track conversation memory
      setHistory((prev) => [
        ...prev.slice(-6),
        { role: 'user', text: query },
        { role: 'model', text: lumiReply },
      ]);

      // 3. Render answer
      setSpeechText(lumiReply);

      // 4. ElevenLabs converts Lumi's response directly into speech
      const isReplyHindi = /[\u0900-\u097F]/.test(lumiReply) || currentLang === 'hi';
      speakLumiLine(
        lumiReply,
        sensoryPrefs,
        () => {
          setMascotMood('speaking');
          setMascotStatus(isReplyHindi ? 'Lumi जवाब दे रहा है...' : 'Lumi is answering...');
        },
        () => {
          setMascotMood('happy');
          setMascotStatus('');
        }
      );
    } catch (err) {
      console.warn('Error during AI or voice processing:', err);
      const fallbackReply = `Namaste ${firstName}! I processed your query: "${query}". How can I assist further?`;
      setSpeechText(fallbackReply);
      speakLumiLine(
        fallbackReply,
        sensoryPrefs,
        () => {
          setMascotMood('speaking');
          setMascotStatus('Speaking...');
        },
        () => {
          setMascotMood('happy');
          setMascotStatus('');
        }
      );
    }
  };

  // Handler for navigation item selection
  const handleNavSelect = (tab: NavTab) => {
    setActiveNavTab(tab);
    setMobileNavOpen(false);
    playSensoryTone('tap', sensoryPrefs);
    if (tab === 'home') {
      setActiveNavModal(null);
    } else {
      setActiveNavModal(tab);
    }
  };

  // Handler for Call Reception trigger
  const handleCallReception = () => {
    playSensoryTone('success', sensoryPrefs);
    setMobileNavOpen(false);
    setActiveNavModal('call');
    // Lumi vocal confirmation
    speakLumiLine(
      isHindiMode
        ? 'रिसेप्शन डेस्क से संपर्क किया जा रहा है। कृपया प्रतीक्षा करें।'
        : 'Connecting you to the reception desk now. Please hold.',
      sensoryPrefs,
      () => {
        setMascotMood('speaking');
        setMascotStatus(isHindiMode ? 'कॉल कनेक्ट हो रहा है...' : 'Connecting call...');
      },
      () => {
        setMascotMood('happy');
        setMascotStatus('');
      }
    );
  };

  // Direct ask Lumi from modal
  const handleAskLumiFromModal = (promptText: string) => {
    handleSendMessage(undefined, promptText);
  };

  // Read notice aloud
  const handleReadNoticeAloud = (noticeContent: string) => {
    setSpeechText(noticeContent);
    speakLumiLine(
      noticeContent,
      sensoryPrefs,
      () => {
        setMascotMood('speaking');
        setMascotStatus('Reading notice...');
      },
      () => {
        setMascotMood('happy');
        setMascotStatus('');
      }
    );
  };

  // Block interaction feedback (Lumi can react playfully to mining / swords)
  const handleBlockInteract = (_name: string, _action: string) => {
    playSensoryTone('tap', sensoryPrefs);
    setMascotMood('curious');
    setTimeout(() => setMascotMood('happy'), 1500);
  };

  // Toggle Listening
  const toggleListening = () => {
    playSensoryTone('tap', sensoryPrefs);
    const next = !isListening;
    setIsListening(next);
    if (next) {
      setMascotMood('curious');
      const listenStatus = isHindiMode ? 'सुन रहा हूँ...' : 'Listening...';
      const promptText = isHindiMode ? 'बोलिए, मैं सुन रहा हूँ।' : 'Listening.';
      setMascotStatus(listenStatus);
      speakLumiLine(promptText, sensoryPrefs);
    } else {
      setMascotMood('happy');
      setMascotStatus('');
    }
  };

  const activeActions = isHindiMode ? QUICK_ACTIONS_BY_LANG.hi : QUICK_ACTIONS_BY_LANG.default;
  const activeSuggestions = isHindiMode ? SUGGESTIONS_BY_LANG.hi : SUGGESTIONS_BY_LANG.default;

  return (
    <div className="relative min-h-screen bg-surface font-sans text-on-surface flex flex-col selection:bg-secondary-container selection:text-on-secondary-fixed">
      {/* Spatial 3D Glassmorphic Background Objects & Interactive Parallax with Minecraft Blocks/Tools */}
      <SpatialBackground
        reducedMotion={sensoryPrefs.reducedMotion}
        isSpeaking={mascotMood === 'speaking'}
        onBlockInteract={handleBlockInteract}
      />

      {/* Essential Top Bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-md border-b border-outline-variant/20">
        <div className="h-14 max-w-4xl mx-auto px-4 flex items-center justify-between">
          {/* Logo & Mobile Menu Toggle */}
          <div className="flex items-center gap-2.5">
            {/* Mobile Nav Toggle */}
            <button
              type="button"
              onClick={() => setMobileNavOpen(!mobileNavOpen)}
              className="lg:hidden w-8 h-8 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer"
              title="Toggle Menu"
            >
              <span className="material-symbols-outlined text-xl">
                {mobileNavOpen ? 'close' : 'menu'}
              </span>
            </button>

            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-primary" />
              <span className="text-base font-bold text-on-surface tracking-tight">Lumi</span>
            </div>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            {/* College RAG DB Inspector Button */}
            <button
              type="button"
              onClick={() => {
                playSensoryTone('tap', sensoryPrefs);
                setIsRagModalOpen(true);
              }}
              title="Explore SISTec Ratibad College RAG Database"
              className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 hover:bg-primary/20 transition text-[11px] font-semibold text-primary cursor-pointer border border-primary/20"
            >
              <span className="material-symbols-outlined text-[14px]">database</span>
              <span className="hidden sm:inline">College DB</span>
            </button>

            {/* Quick Language / Accent Switcher */}
            <button
              type="button"
              onClick={cycleLanguage}
              title="Click to switch language: Auto / Indian English / Hindi / Hinglish"
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container hover:bg-surface-container-high transition text-[11px] font-semibold text-on-surface cursor-pointer border border-outline-variant/30"
            >
              <span className="w-2 h-2 rounded-full bg-secondary" />
              <span>
                {currentLang === 'hi'
                  ? '🇮🇳 हिन्दी (Hindi)'
                  : currentLang === 'hinglish'
                  ? '🇮🇳 Hinglish'
                  : currentLang === 'en-IN'
                  ? '🇮🇳 Indian Accent'
                  : '🇮🇳 Auto (IN/HI)'}
              </span>
            </button>

            {/* Sensory Settings */}
            <button
              type="button"
              onClick={() => {
                playSensoryTone('tap', sensoryPrefs);
                onOpenSensoryModal();
              }}
              title="Settings"
              className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high transition text-on-surface-variant cursor-pointer"
            >
              <span className="material-symbols-outlined text-[17px]">tune</span>
            </button>

            {/* Profile Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                className="flex items-center gap-1.5 pl-1 cursor-pointer focus:outline-none"
              >
                <div className="w-7 h-7 rounded-full bg-primary-fixed text-on-primary-fixed font-bold text-xs flex items-center justify-center ring-1 ring-primary/20">
                  {session.name ? session.name[0] : 'U'}
                </div>
              </button>

              {/* Profile Dropdown */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-surface-container-lowest rounded-2xl p-1.5 shadow-xl border border-outline-variant/30 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-surface-container">
                    <p className="font-semibold truncate">{session.name}</p>
                    <p className="text-on-surface-variant truncate text-[11px]">{session.email}</p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onOpenVaultModal();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-surface-container transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px] text-primary">
                        verified_user
                      </span>
                      <span>Vault</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowProfileMenu(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-error hover:bg-error-container/40 transition cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[15px]">logout</span>
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Companion Stage */}
      <main className="relative z-10 flex-1 w-full max-w-2xl mx-auto px-4 pt-20 pb-8 flex flex-col items-center justify-between">
        {/* Center Mascot */}
        <div className="w-full flex flex-col items-center my-auto">
          <LumiMascot
            mood={mascotMood}
            reducedMotion={sensoryPrefs.reducedMotion}
            onInteract={handlePokeMascot}
            statusText={mascotStatus}
            className="w-60 h-60 sm:w-68 sm:h-68 drop-shadow-md"
          />

          {/* Speech Response Bubble */}
          <div className="w-full mt-3 bg-surface-container-lowest rounded-2xl p-4 sm:p-5 shadow-sm border border-outline-variant/30 relative">
            {/* Lumi Response Identity Header */}
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <span
                  className={`w-2 h-2 rounded-full bg-primary ${
                    mascotMood === 'thinking'
                      ? 'animate-ping'
                      : mascotMood === 'speaking'
                      ? 'animate-pulse'
                      : ''
                  }`}
                />
                <span>
                  {mascotMood === 'thinking'
                    ? isHindiMode
                      ? 'Lumi सोच रहा है...'
                      : 'Lumi is thinking...'
                    : mascotMood === 'speaking'
                    ? isHindiMode
                      ? 'Lumi जवाब दे रहा है...'
                      : 'Lumi answering'
                    : 'Lumi'}
                </span>
              </div>

              {lastRagMatches.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsRagModalOpen(true)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-secondary-container/35 hover:bg-secondary-container/55 text-secondary text-[10px] font-bold border border-secondary/20 transition cursor-pointer"
                  title="Click to inspect retrieved College RAG Database records"
                >
                  <span className="material-symbols-outlined text-[12px]">database</span>
                  <span>Campus RAG ({lastRagMatches.length})</span>
                </button>
              )}
            </div>
            <p className="text-sm sm:text-base leading-relaxed text-on-surface">{speechText}</p>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center gap-1.5 mt-3 pt-1">
              {activeActions.map((action) => (
                <button
                  key={action.title}
                  type="button"
                  onClick={() => handleQuickAction(action.title, action.spoken)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-low hover:bg-primary hover:text-on-primary text-on-surface-variant transition text-xs font-medium cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px] text-primary">
                    {action.icon}
                  </span>
                  <span>{action.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Equalizer & Audio Controls */}
          <div className="w-full mt-3 flex items-center justify-between px-3 py-2 rounded-xl bg-surface-container-low/70 border border-outline-variant/20">
            {/* Live Vocal Equalizer */}
            <div className="flex items-center gap-1 h-5 px-2">
              <div className="w-1 rounded-full bg-primary h-2 animate-[pulse_0.8s_ease-in-out_infinite]" />
              <div className="w-1 rounded-full bg-primary h-4 animate-[pulse_1.2s_ease-in-out_infinite]" />
              <div className="w-1 rounded-full bg-secondary h-2 animate-[pulse_0.6s_ease-in-out_infinite]" />
              <div className="w-1 rounded-full bg-secondary h-5 animate-[pulse_1.4s_ease-in-out_infinite]" />
              <div className="w-1 rounded-full bg-primary h-3 animate-[pulse_0.9s_ease-in-out_infinite]" />
            </div>

            {/* Push to Talk Toggle */}
            <button
              type="button"
              onClick={toggleListening}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                isListening
                  ? 'bg-secondary text-on-secondary ring-1 ring-secondary'
                  : 'bg-surface-container hover:bg-surface-container-high text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {isListening ? 'mic' : 'mic_none'}
              </span>
              <span>
                {isListening
                  ? isHindiMode
                    ? 'सुन रहा हूँ...'
                    : 'Listening...'
                  : isHindiMode
                  ? 'बोलने के लिए दबाएं'
                  : 'Push to talk'}
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Conversational Dock */}
        <div className="w-full mt-4 flex flex-col gap-2">
          {/* Suggestion Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {activeSuggestions.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSuggestionChip(chip)}
                className="px-3 py-1 rounded-full bg-surface-container-lowest text-on-surface-variant hover:text-primary hover:bg-surface-container transition text-xs font-medium border border-outline-variant/20 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Clean Input Bar */}
          <form
            onSubmit={handleSendMessage}
            className="w-full bg-surface-container-lowest rounded-full p-1.5 pl-3.5 shadow-sm flex items-center gap-2 border border-outline-variant/30"
          >
            {/* Web Search Toggle */}
            <button
              type="button"
              onClick={() => {
                playSensoryTone('tap', sensoryPrefs);
                setWebSearchEnabled(!webSearchEnabled);
              }}
              title={webSearchEnabled ? 'Search on' : 'Search off'}
              className={`w-8 h-8 flex items-center justify-center rounded-full transition cursor-pointer ${
                webSearchEnabled
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">travel_explore</span>
            </button>

            {/* Query Input */}
            <input
              ref={inputRef}
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={isHindiMode ? 'लुमी से कुछ भी पूछें...' : 'Ask Lumi anything (English or हिन्दी)...'}
              className="flex-1 bg-transparent text-on-surface text-xs placeholder:text-outline focus:outline-none px-1"
            />

            {/* Mic Button */}
            <button
              type="button"
              onClick={toggleListening}
              title="Voice input"
              className={`w-8 h-8 flex items-center justify-center rounded-full transition cursor-pointer ${
                isListening
                  ? 'bg-secondary text-on-secondary'
                  : 'text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="material-symbols-outlined text-[17px]">mic</span>
            </button>

            {/* Send Button */}
            <button
              type="submit"
              className="h-8 px-3.5 bg-primary hover:bg-primary-container text-on-primary rounded-full flex items-center justify-center gap-1 font-semibold text-xs transition cursor-pointer"
            >
              <span>{isHindiMode ? 'भेजें' : 'Send'}</span>
              <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
            </button>
          </form>
        </div>
      </main>

      {/* Desktop Left-Floating Navigation & Urgent Help Section */}
      <NavigationSection
        activeTab={activeNavTab}
        onSelectTab={handleNavSelect}
        onCallReception={handleCallReception}
        unreadNoticesCount={unreadNoticesCount}
        className="hidden lg:flex fixed left-6 top-20 z-30"
      />

      {/* Mobile Drawer Navigation (visible when toggled via mobile menu button) */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden flex justify-start p-4 animate-fade-in"
          onClick={() => setMobileNavOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full flex flex-col justify-start pt-14"
            onClick={(e) => e.stopPropagation()}
          >
            <NavigationSection
              activeTab={activeNavTab}
              onSelectTab={handleNavSelect}
              onCallReception={handleCallReception}
              unreadNoticesCount={unreadNoticesCount}
              className="w-full"
            />
          </div>
        </div>
      )}

      {/* Interactive Workable Navigation Modals */}
      <AppointmentsModal
        isOpen={activeNavModal === 'appointments'}
        onClose={() => setActiveNavModal(null)}
        onAskLumi={handleAskLumiFromModal}
      />

      <ServicesModal
        isOpen={activeNavModal === 'services'}
        onClose={() => setActiveNavModal(null)}
        onAskLumi={handleAskLumiFromModal}
      />

      <NoticesModal
        isOpen={activeNavModal === 'notices'}
        onClose={() => {
          setActiveNavModal(null);
          setUnreadNoticesCount(0);
        }}
        onReadAloud={handleReadNoticeAloud}
      />

      <MoreModal
        isOpen={activeNavModal === 'more'}
        onClose={() => setActiveNavModal(null)}
        onSelectOption={(_title, prompt) => handleAskLumiFromModal(prompt)}
      />

      <CallReceptionModal
        isOpen={activeNavModal === 'call'}
        onClose={() => setActiveNavModal(null)}
        onLumiPrompt={handleAskLumiFromModal}
      />

      <RagKnowledgeModal
        isOpen={isRagModalOpen}
        onClose={() => setIsRagModalOpen(false)}
        onAskLumi={handleAskLumiFromModal}
        lastMatchedSources={lastRagMatches}
      />
    </div>
  );
};
