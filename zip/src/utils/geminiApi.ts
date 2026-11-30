import { SpeechLanguage } from '../types';

interface GenerateOptions {
  userName?: string;
  language?: SpeechLanguage;
  apiKey?: string;
  conversationHistory?: Array<{ role: 'user' | 'model'; text: string }>;
}

const CANDIDATE_MODELS = [
  'gemini-3.5-flash-lite', // Ultra-low latency (~600ms - 1s, designed for voice/chat)
  'gemini-3.1-flash-lite', // Rapid fallback (~1.5s)
  'gemini-3.5-flash',      // General fallback
];

/**
 * Strips markdown symbols (asterisks, hashtags, backticks)
 * so that ElevenLabs speaks clean, natural human prose without saying "star star" or punctuation aloud.
 */
export function cleanTextForSpeech(text: string): string {
  return text
    .replace(/\*\*(.*?)\*\*/g, '$1') // Bold
    .replace(/\*(.*?)\*/g, '$1')     // Italics
    .replace(/__(.*?)__/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/^#+\s+/gm, '')        // Headers
    .replace(/`([^`]+)`/g, '$1')     // Inline code
    .replace(/```[\s\S]*?```/g, '')  // Code blocks
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
    .replace(/[\u2022\u25E6\u2023\u2219]/g, '') // Bullets
    .replace(/^\s*[-+*]\s+/gm, '')   // List markers
    .replace(/\n\s*\n/g, ' ')        // Double newlines to space
    .trim();
}

/**
 * Queries Google Gemini API to generate real-time intelligent responses.
 */
export async function generateGeminiResponse(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  const envKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  const apiKey = options.apiKey || envKey;

  if (!apiKey) {
    console.warn('Gemini API key not configured, falling back to local heuristic response.');
    return getLocalFallbackResponse(prompt, options);
  }

  const userName = options.userName || 'Alex';
  const language = options.language || 'auto';

  // System instruction tailored for ElevenLabs text-to-speech output
  let systemInstruction = `You are Lumi, a warm, highly intelligent, and empathetic AI companion with an authentic Indian persona.
You speak fluent Hindi and Indian English.

Speech Synthesis Guidelines:
1. Keep answers concise (1 to 3 conversational sentences) because your response will be immediately converted into speech audio by ElevenLabs.
2. Avoid bullet points, asterisks, hashtags, emoji walls, or technical markdown. Write clean, natural prose that sounds wonderful when spoken aloud.
3. If the user writes in Hindi or asks for Hindi, respond in natural, graceful Hindi using Devanagari script.
4. If the user writes in Hinglish, respond in natural conversational Hinglish.
5. If the user writes in English, reply in friendly English with Indian cultural warmth (e.g. "Namaste ${userName}!").
6. The user's name is ${userName}.`;

  if (language === 'hi') {
    systemInstruction += `\nThe user has explicitly selected Hindi mode. Always reply in Hindi (Devanagari script).`;
  } else if (language === 'en-IN') {
    systemInstruction += `\nThe user has selected Indian English mode. Always reply in Indian English.`;
  } else if (language === 'hinglish') {
    systemInstruction += `\nThe user has selected Hinglish mode. Reply in friendly conversational Hinglish.`;
  }

  const contents = [];

  // Add recent context if available
  if (options.conversationHistory && options.conversationHistory.length > 0) {
    for (const msg of options.conversationHistory.slice(-4)) {
      contents.push({
        role: msg.role === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }],
      });
    }
  }

  // Current prompt
  contents.push({
    role: 'user',
    parts: [{ text: prompt }],
  });

  // Try candidate models in order of priority (handling transient 503 load spikes)
  for (const model of CANDIDATE_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(4500),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 200,
          },
        }),
      });

      if (!response.ok) {
        console.warn(`Model ${model} returned status ${response.status}`);
        continue;
      }

      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (rawText && rawText.trim().length > 0) {
        return cleanTextForSpeech(rawText);
      }
    } catch (err) {
      console.warn(`Error generating with ${model}:`, err);
    }
  }

  // Fallback if all models were busy
  return getLocalFallbackResponse(prompt, options);
}

/**
 * Graceful local fallback if offline or network failure
 */
function getLocalFallbackResponse(prompt: string, options: GenerateOptions): string {
  const lower = prompt.toLowerCase();
  const userName = options.userName || 'there';
  const isHindi = /[\u0900-\u097F]/.test(prompt) || options.language === 'hi';

  if (isHindi) {
    if (lower.includes('नमस्ते') || lower.includes('hello')) {
      return `नमस्ते ${userName}! मैं Lumi हूँ। आज मैं आपकी क्या सहायता कर सकता हूँ?`;
    }
    if (lower.includes('नोट्स') || lower.includes('ड्राफ्ट')) {
      return `स्प्रिंट नोट्स तैयार हैं: यूनीफाइड डिज़ाइन टोकन्स और सिक्योर लोकल मेमोरी।`;
    }
    return `नमस्ते ${userName}! आपके सवाल "${prompt}" पर मैंने विचार किया है। बताइए आगे क्या करना है?`;
  }

  if (lower.includes('hero') || lower.includes('copy')) {
    return 'Hero copy: Where empathetic intelligence meets creative flow.';
  }
  if (lower.includes('sprint') || lower.includes('plan')) {
    return 'Sprint plan: Block 1 Design tokens, Block 2 Voice interactions, Block 3 Vault sync.';
  }
  if (lower.includes('notes') || lower.includes('draft')) {
    return 'Release notes: v2.5 features sub-20ms voice response and encrypted local memory.';
  }
  return `Namaste ${userName}! Here is what I prepared for "${prompt}". How would you like to proceed?`;
}
