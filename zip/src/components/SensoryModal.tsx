import React, { useState } from 'react';
import { SensoryPreferences, SoundProfile, VoiceEngine } from '../types';
import { playSensoryTone, speakLumiLine } from '../utils/sensoryAudio';

interface SensoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  preferences: SensoryPreferences;
  onChange: (next: SensoryPreferences) => void;
}

const SOUND_PROFILES: { id: SoundProfile; label: string; desc: string }[] = [
  { id: 'warm-chime', label: 'Warm Chime', desc: 'Soft major triad harmonic' },
  { id: 'soft-pulse', label: 'Soft Pulse', desc: 'Gentle low-frequency resonance' },
  { id: 'crystalline', label: 'Crystalline', desc: 'Bright bell overtones' },
];

export const ELEVENLABS_VOICES = [
  { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah', style: 'Warm, Clear & Natural (Multilingual / Hindi)', tag: 'Recommended' },
  { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica', style: 'Playful, Bright & Warm (Multilingual)', tag: 'Multilingual' },
  { id: 'nPczCjzI2devNBz1zQrb', name: 'Brian', style: 'Deep, Resonant & Calm (Multilingual)', tag: 'Multilingual' },
  { id: 'bIHbv24MWmeRgasZH58o', name: 'Will', style: 'Relaxed & Friendly (Multilingual)', tag: 'Multilingual' },
  { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', style: 'British Accent', tag: 'British' },
  { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', style: 'British Accent', tag: 'British' },
];

export const SensoryModal: React.FC<SensoryModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onChange,
}) => {
  const [showApiKey, setShowApiKey] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [testingVoice, setTestingVoice] = useState(false);

  if (!isOpen) return null;

  const currentEngine: VoiceEngine = preferences.voiceEngine || 'elevenlabs';
  const currentVoiceId = preferences.elevenlabs?.voiceId || 'EXAVITQu4vr4xnSDxMaL';
  const currentApiKey = preferences.elevenlabs?.apiKey || '';

  const updatePrefs = (patch: Partial<SensoryPreferences>) => {
    const next = { ...preferences, ...patch };
    onChange(next);
  };

  const handleTestVoice = () => {
    setTestingVoice(true);
    let testPhrase = 'Namaste Alex! Lumi is calibrated with a natural Indian accent.';
    if (preferences.speechLanguage === 'hi') {
      testPhrase = 'नमस्ते Alex! मैं लुमी हूँ, आपका एआई साथी। यह आवाज़ का प्रीव्यू है।';
    } else if (preferences.speechLanguage === 'hinglish') {
      testPhrase = 'Namaste Alex! Lumi voice preview test complete. Sab perfectly setup hai!';
    }

    speakLumiLine(
      testPhrase,
      { ...preferences, isMuted: false },
      () => setTestingVoice(true),
      () => setTestingVoice(false)
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/35 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sensory-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-surface-container-lowest rounded-3xl p-6 shadow-2xl border border-outline-variant/30 my-8 max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2
              id="sensory-modal-title"
              className="text-lg font-bold text-on-surface tracking-tight"
            >
              Sensory &amp; Voice Settings
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Customize Lumi’s voice engine, ElevenLabs neural audio, and chimes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sensory settings"
            className="w-8 h-8 rounded-full bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface-variant transition cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        <div className="space-y-4">
          {/* Voice Engine Tabs: Web Speech vs ElevenLabs */}
          <div className="rounded-2xl bg-surface-container-low p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface">Voice Engine</span>
              <span className="text-[11px] text-on-surface-variant">
                {currentEngine === 'elevenlabs' ? 'Neural Studio Audio' : 'Standard Web Speech'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-surface-container p-1 rounded-2xl">
              <button
                type="button"
                onClick={() => updatePrefs({ voiceEngine: 'browser' })}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${currentEngine === 'browser'
                  ? 'bg-surface-container-lowest text-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
                  }`}
              >
                <span className="material-symbols-outlined text-[16px]">devices</span>
                <span>Web Speech</span>
              </button>

              <button
                type="button"
                onClick={() => updatePrefs({ voiceEngine: 'elevenlabs' })}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5 ${currentEngine === 'elevenlabs'
                  ? 'bg-primary text-on-primary shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
                  }`}
              >
                <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                <span>ElevenLabs AI</span>
              </button>
            </div>

            {/* ElevenLabs Configuration Panel */}
            {currentEngine === 'elevenlabs' && (
              <div className="pt-2 space-y-3 border-t border-outline-variant/20 mt-2">
                {/* Voice Selection */}
                <div>
                  <label className="text-[11px] font-semibold text-on-surface-variant mb-1.5 block">
                    Choose ElevenLabs Voice
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {ELEVENLABS_VOICES.map((v) => {
                      const isSelected = currentVoiceId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            updatePrefs({
                              elevenlabs: {
                                ...preferences.elevenlabs,
                                voiceId: v.id,
                              },
                            })
                          }
                          className={`p-2.5 rounded-xl text-left border transition cursor-pointer ${isSelected
                            ? 'bg-primary/10 border-primary text-primary'
                            : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface hover:border-outline'
                            }`}
                        >
                          <div className="text-xs font-semibold">{v.name}</div>
                          <div className="text-[10px] text-on-surface-variant truncate">
                            {v.style}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* API Key Input */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-semibold text-on-surface-variant">
                      ElevenLabs API Key
                    </label>
                    <a
                      href="https://elevenlabs.io"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-primary hover:underline"
                    >
                      Get Key from elevenlabs.io
                    </a>
                  </div>
                  <div className="relative flex items-center">
                    <input
                      type={showApiKey ? 'text' : 'password'}
                      value={currentApiKey}
                      onChange={(e) =>
                        updatePrefs({
                          elevenlabs: {
                            ...preferences.elevenlabs,
                            apiKey: e.target.value.trim(),
                          },
                        })
                      }
                      placeholder="sk_... (or set VITE_ELEVENLABS_API_KEY)"
                      className="w-full bg-surface-container-lowest rounded-xl pl-3 pr-9 py-2 text-xs text-on-surface placeholder:text-outline border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="absolute right-2.5 text-on-surface-variant hover:text-on-surface cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        {showApiKey ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                  <p className="text-[10px] text-on-surface-variant mt-1">
                    Saved locally in your encrypted browser storage. Falls back to Web Speech if unset.
                  </p>
                </div>
              </div>
            )}

            {/* Test Voice Button */}
            <button
              type="button"
              disabled={testingVoice}
              onClick={handleTestVoice}
              className="w-full py-2 px-3 rounded-full bg-surface-container-lowest hover:bg-primary-fixed/40 text-xs font-semibold text-primary flex items-center justify-center gap-1.5 transition border border-outline-variant/40 cursor-pointer disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[16px] animate-pulse">
                record_voice_over
              </span>
              <span>{testingVoice ? 'Playing Preview...' : 'Preview Voice Greeting'}</span>
            </button>
          </div>

          {/* Google Gemini AI Intelligence Key */}
          <div className="rounded-2xl bg-surface-container-low p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface">Gemini AI Intelligence</span>
              <span className="text-[11px] text-secondary font-medium">Gemini 3.5 Flash Active</span>
            </div>
            <div className="relative flex items-center">
              <input
                type={showGeminiKey ? 'text' : 'password'}
                value={preferences.geminiApiKey || ''}
                onChange={(e) => updatePrefs({ geminiApiKey: e.target.value.trim() })}
                placeholder="AQ... (or set VITE_GEMINI_API_KEY)"
                className="w-full bg-surface-container-lowest rounded-xl pl-3 pr-9 py-2 text-xs text-on-surface placeholder:text-outline border border-outline-variant/30 focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="button"
                onClick={() => setShowGeminiKey(!showGeminiKey)}
                className="absolute right-2.5 text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {showGeminiKey ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
            <p className="text-[10px] text-on-surface-variant">
              Generates empathetic answers in Hindi and Indian English before ElevenLabs converts them to speech.
            </p>
          </div>

          {/* Language & Accent Selector */}
          <div className="rounded-2xl bg-surface-container-low p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface">Language &amp; Accent</span>
              <span className="text-[11px] text-primary font-medium">
                {preferences.speechLanguage === 'hi'
                  ? 'Hindi (हिन्दी)'
                  : preferences.speechLanguage === 'hinglish'
                    ? 'Hinglish'
                    : preferences.speechLanguage === 'en-IN'
                      ? 'Indian English'
                      : 'Smart Auto'}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { id: 'auto', label: 'Auto Detect', desc: 'Hindi / English' },
                { id: 'en-IN', label: 'Indian English', desc: 'Indian Accent' },
                { id: 'hi', label: 'हिन्दी (Hindi)', desc: 'Pure Hindi' },
                { id: 'hinglish', label: 'Hinglish', desc: 'Conversational' },
              ].map((lang) => {
                const isSelected = (preferences.speechLanguage || 'auto') === lang.id;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => updatePrefs({ speechLanguage: lang.id as any })}
                    className={`py-2 px-2.5 rounded-xl text-left border transition cursor-pointer ${isSelected
                      ? 'bg-primary/10 border-primary text-primary'
                      : 'bg-surface-container-lowest border-outline-variant/30 text-on-surface hover:border-outline'
                      }`}
                  >
                    <div className="text-xs font-semibold">{lang.label}</div>
                    <div className="text-[10px] text-on-surface-variant">{lang.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Volume Slider */}
          <div className="rounded-2xl bg-surface-container-low p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant">Audio Volume</span>
              <span className="text-xs font-semibold tabular-nums text-on-surface">
                {Math.round(preferences.volume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={preferences.volume}
              onChange={(e) => updatePrefs({ volume: parseFloat(e.target.value) })}
              className="w-full accent-primary cursor-pointer"
            />
          </div>

          {/* Tone Profile Selector */}
          <div>
            <p className="text-xs font-semibold text-on-surface-variant mb-2">Harmonic Tone Profile</p>
            <div className="grid grid-cols-3 gap-2">
              {SOUND_PROFILES.map((profile) => {
                const active = preferences.soundProfile === profile.id;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    onClick={() => {
                      const next = { ...preferences, soundProfile: profile.id, isMuted: false };
                      onChange(next);
                      playSensoryTone('chime', next);
                    }}
                    className={`p-2.5 rounded-2xl text-left border transition cursor-pointer ${active
                      ? 'bg-primary-fixed/60 border-primary text-on-primary-fixed'
                      : 'bg-surface-container-low border-transparent hover:bg-surface-container text-on-surface'
                      }`}
                  >
                    <div className="text-xs font-semibold">{profile.label}</div>
                    <div className="text-[10px] text-on-surface-variant mt-0.5 leading-tight">
                      {profile.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};
