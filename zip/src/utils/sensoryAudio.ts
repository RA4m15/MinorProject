import { ElevenLabsConfig, SensoryPreferences, SoundProfile } from '../types';

let audioCtx: AudioContext | null = null;
let currentElevenLabsAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playSensoryTone(
  type: 'tap' | 'chime' | 'success' | 'privacy',
  prefs: SensoryPreferences
): void {
  if (prefs.isMuted || prefs.volume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const gainLevel = Math.min(0.22, Math.max(0.02, prefs.volume * 0.16));

  const profileFrequencies: Record<SoundProfile, number[]> = {
    'warm-chime': [440, 554.37, 659.25],
    'soft-pulse': [329.63, 392.0, 493.88],
    crystalline: [587.33, 739.99, 880],
  };

  const freqs = profileFrequencies[prefs.soundProfile];

  if (type === 'tap') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freqs[0], now);
    osc.frequency.exponentialRampToValueAtTime(freqs[0] * 1.15, now + 0.06);
    gain.gain.setValueAtTime(gainLevel * 0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    return;
  }

  if (type === 'privacy') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freqs[1], now);
    osc.frequency.exponentialRampToValueAtTime(freqs[0] * 0.85, now + 0.14);
    gain.gain.setValueAtTime(gainLevel * 0.55, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
    return;
  }

  const notes = type === 'success' ? freqs : [freqs[0], freqs[2]];
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = now + idx * 0.075;
    osc.type = prefs.soundProfile === 'soft-pulse' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainLevel, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.3);
  });
}

/**
 * Synthesizes voice audio using ElevenLabs REST API
 */
export async function speakWithElevenLabs(
  text: string,
  config: ElevenLabsConfig,
  volume: number,
  onStart?: () => void,
  onEnd?: () => void
): Promise<boolean> {
  const envKey = (import.meta as any).env?.VITE_ELEVENLABS_API_KEY;
  const apiKey = config.apiKey || envKey;
  // Default to fast low-latency turbo model with natural/multilingual cadence rather than British Alice
  const voiceId = config.voiceId || 'EXAVITQu4vr4xnSDxMaL'; // Sarah (Multilingual)
  const modelId = config.modelId || 'eleven_turbo_v2_5';

  if (!apiKey) {
    return false;
  }

  try {
    if (currentElevenLabsAudio) {
      currentElevenLabsAudio.pause();
      currentElevenLabsAudio = null;
    }

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: {
          stability: config.stability ?? 0.5,
          similarity_boost: config.similarityBoost ?? 0.75,
        },
      }),
    });

    if (!response.ok) {
      console.warn('ElevenLabs API request failed:', response.status, response.statusText);
      return false;
    }

    const blob = await response.blob();
    const audioUrl = URL.createObjectURL(blob);
    const audio = new Audio(audioUrl);
    audio.volume = Math.max(0, Math.min(1, volume));
    currentElevenLabsAudio = audio;

    audio.onplay = () => onStart?.();
    audio.onended = () => {
      onEnd?.();
      URL.revokeObjectURL(audioUrl);
      currentElevenLabsAudio = null;
    };
    audio.onerror = () => {
      onEnd?.();
      URL.revokeObjectURL(audioUrl);
      currentElevenLabsAudio = null;
    };

    await audio.play();
    return true;
  } catch (err) {
    console.warn('ElevenLabs playback error, falling back to Web Speech:', err);
    return false;
  }
}

/**
 * Local browser speech synthesis fallback
 */
function speakWithBrowserSpeech(
  text: string,
  prefs: SensoryPreferences,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    playSensoryTone('chime', prefs);
    onStart?.();
    setTimeout(() => onEnd?.(), 900);
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = Math.min(1, Math.max(0.1, prefs.volume));
    utterance.rate = prefs.voiceRate;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const isHindi =
      /[\u0900-\u097F]/.test(text) ||
      prefs.speechLanguage === 'hi';

    let selectedVoice: SpeechSynthesisVoice | undefined;

    if (isHindi) {
      utterance.lang = 'hi-IN';
      // Look for Hindi voice
      selectedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().startsWith('hi') ||
          v.name.toLowerCase().includes('hindi') ||
          v.name.includes('हिन्दी') ||
          v.name.includes('Swara') ||
          v.name.includes('Madhur') ||
          v.name.includes('Kalpana')
      );
    } else {
      // Prioritize Indian English accent over British / US
      utterance.lang = 'en-IN';
      selectedVoice = voices.find(
        (v) =>
          v.lang.toLowerCase().replace('_', '-') === 'en-in' ||
          v.name.toLowerCase().includes('india') ||
          v.name.includes('Heera') ||
          v.name.includes('Ravi') ||
          v.name.includes('Neerja') ||
          v.name.includes('Prabhat')
      );
    }

    // Secondary fallback: avoid British voices (en-GB, United Kingdom)
    if (!selectedVoice) {
      selectedVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          !v.lang.includes('GB') &&
          !v.name.toLowerCase().includes('united kingdom') &&
          !v.name.toLowerCase().includes('british') &&
          !v.name.toLowerCase().includes('hazel') &&
          !v.name.toLowerCase().includes('george')
      );
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
  }
}

/**
 * Unified speech synthesis entry point:
 * Uses ElevenLabs if configured/selected, with instant automatic fallback to Web Speech.
 */
export function speakLumiLine(
  text: string,
  prefs: SensoryPreferences,
  onStart?: () => void,
  onEnd?: () => void
): void {
  if (prefs.isMuted) return;

  const shouldUseElevenLabs =
    prefs.voiceEngine === 'elevenlabs' ||
    (Boolean(prefs.elevenlabs?.apiKey || (import.meta as any).env?.VITE_ELEVENLABS_API_KEY) &&
      prefs.voiceEngine !== 'browser');

  if (shouldUseElevenLabs) {
    speakWithElevenLabs(text, prefs.elevenlabs || {}, prefs.volume, onStart, onEnd).then(
      (success) => {
        if (!success) {
          // Automatic graceful fallback
          speakWithBrowserSpeech(text, prefs, onStart, onEnd);
        }
      }
    );
    return;
  }

  speakWithBrowserSpeech(text, prefs, onStart, onEnd);
}

export function stopLumiSpeech(): void {
  if (currentElevenLabsAudio) {
    currentElevenLabsAudio.pause();
    currentElevenLabsAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
