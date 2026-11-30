export type SoundProfile = 'warm-chime' | 'soft-pulse' | 'crystalline';
export type VoiceEngine = 'browser' | 'elevenlabs';
export type SpeechLanguage = 'auto' | 'en-IN' | 'hi' | 'hinglish';

export interface ElevenLabsConfig {
  apiKey?: string;
  voiceId?: string; // e.g. 'EXAVITQu4vr4xnSDxMaL' (Sarah - Multilingual)
  modelId?: string; // 'eleven_multilingual_v2' or 'eleven_turbo_v2_5'
  stability?: number; // 0 to 1
  similarityBoost?: number; // 0 to 1
}

export interface SensoryPreferences {
  isMuted: boolean;
  volume: number; // 0 to 1
  soundProfile: SoundProfile;
  hapticPulse: boolean;
  voiceRate: number; // 0.8 to 1.3
  reducedMotion: boolean;
  voiceEngine?: VoiceEngine;
  speechLanguage?: SpeechLanguage;
  elevenlabs?: ElevenLabsConfig;
  geminiApiKey?: string;
}

export interface UserSession {
  email: string;
  name: string;
  provider: 'email' | 'google' | 'github' | 'trial';
  rememberFor30Days: boolean;
  signedInAt: string;
  sessionId: string;
}

export interface VaultMemoryItem {
  id: string;
  title: string;
  summary: string;
  category: 'Context' | 'Preferences' | 'Focus';
  pinned: boolean;
  updatedAt: string;
}
