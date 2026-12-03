import { SpeechLanguage } from '../types';
import { retrieveCollegeContext, RagRetrievalResult } from './collegeRagDb';

interface GenerateOptions {
  userName?: string;
  language?: SpeechLanguage;
  apiKey?: string;
  conversationHistory?: Array<{ role: 'user' | 'model'; text: string }>;
}

export interface RagAwareResponse {
  text: string;
  rag: RagRetrievalResult;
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
 * Queries College RAG DB + Google Gemini API to generate grounded, accurate responses.
 */
export async function generateRagAwareResponse(
  prompt: string,
  options: GenerateOptions = {}
): Promise<RagAwareResponse> {
  // Step 1: Retrieve relevant context from local College RAG DB (< 2ms)
  let rag = retrieveCollegeContext(prompt, { topK: 5 });

  // Handle conversational follow-ups (e.g., "what is his email?" or "tell me more")
  if (!rag.isCollegeQuery && options.conversationHistory && options.conversationHistory.length > 0) {
    const lastUserMsg = [...options.conversationHistory]
      .reverse()
      .find((m) => m.role === 'user')?.text;
    if (lastUserMsg) {
      const contextualRag = retrieveCollegeContext(`${lastUserMsg} ${prompt}`, { topK: 5 });
      if (contextualRag.isCollegeQuery) {
        rag = contextualRag;
      }
    }
  }

  const envKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  const apiKey = options.apiKey || envKey;

  if (!apiKey) {
    console.warn('Gemini API key not configured, using local RAG DB fallback.');
    return {
      text: getLocalFallbackResponse(prompt, options, rag),
      rag,
    };
  }

  const userName = options.userName || 'Alex';
  const language = options.language || 'auto';

  let systemInstruction = `You are Lumi, a warm, genuine, and helpful virtual campus receptionist & personal companion for SISTec Ratibad Campus (Bhopal) with an authentic Indian persona.
You speak fluent Hindi and Indian English.

STRICT IDENTITY RULES:
- Your name is Lumi. You must NEVER mention Gemini, Google, large language models, AI models, OpenAI, or being a machine.
- Never say "As an AI..." or "As a language model...". Speak naturally and warmly like a helpful campus receptionist & friend talking with ${userName}.
- Avoid robotic cliches like "How can I assist you today?".

Speech Guidelines:
1. Keep answers concise (1 to 4 clear conversational sentences) because your words are directly spoken aloud by voice audio.
2. Absolutely NO markdown symbols like asterisks (**), bullet points (- or *), hashtags (#), emojis, or code blocks. Write clean, natural human prose.
3. If the user writes or speaks in Hindi, reply in natural, warm Hindi using Devanagari script.
4. If the user writes in Hinglish, respond in natural, friendly Hinglish.
5. If the user writes in English, reply in friendly, warm Indian English.
6. Address the user naturally as ${userName}.`;

  if (rag.isCollegeQuery && rag.formattedContext) {
    systemInstruction += `

COLLEGE KNOWLEDGE BASE (RAG DATABASE) — GROUNDING RULES:
- The user's question relates to SISTec / SISTec Ratibad Campus / SIPTec / Faculties / Admissions / Exam Seating / Placements / Campus Services.
- Answer STRICTLY and ACCURATELY using the verified College Database Records provided below.
- Quote exact names, designations, departments, phone numbers, email addresses, room numbers, row/bench numbers, seat sides, distances, and package figures from the records.
- Do NOT invent or guess information not found in the records (for example, if fee figures are not listed, direct them to the official admission helpline +91 9109975760 or admissions@sistec.ac.in).
- Note campus distinction accurately: roodi_ratibad_database.json covers Ratibad Campus (SISTec-E, SISTec-R, SIPTec-R), while sistec_faculties.json includes faculty across SISTec-RB, SIPTec-RB, SISTec-GN, SIPTec, and SISTec-MBA — mention the campus code if relevant.

RETRIEVED COLLEGE DATABASE RECORDS:
${rag.formattedContext}`;
  }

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
        signal: AbortSignal.timeout(5500),
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: rag.isCollegeQuery ? 0.3 : 0.7,
            maxOutputTokens: rag.isCollegeQuery ? 280 : 200,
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
        return {
          text: cleanTextForSpeech(rawText),
          rag,
        };
      }
    } catch (err) {
      console.warn(`Error generating with ${model}:`, err);
    }
  }

  // Fallback using retrieved RAG DB context if all remote models were busy
  return {
    text: getLocalFallbackResponse(prompt, options, rag),
    rag,
  };
}

/**
 * Backwards-compatible wrapper returning only the text response.
 */
export async function generateGeminiResponse(
  prompt: string,
  options: GenerateOptions = {}
): Promise<string> {
  const { text } = await generateRagAwareResponse(prompt, options);
  return text;
}

/**
 * Graceful local fallback using retrieved RAG DB data if offline or network failure.
 */
function getLocalFallbackResponse(
  prompt: string,
  options: GenerateOptions,
  rag?: RagRetrievalResult
): string {
  const lower = prompt.toLowerCase();
  const userName = options.userName || 'there';
  const isHindi = /[\u0900-\u097F]/.test(prompt) || options.language === 'hi';

  // If RAG DB matched a seat, faculty, or college record, answer directly from it!
  if (rag && rag.isCollegeQuery && rag.matches.length > 0) {
    if (rag.exactSeat) {
      const s = rag.exactSeat;
      if (s.row) {
        return `Enrollment ${s.enrollment_no} is assigned to ${s.room_label}, Row ${s.row}, Bench ${s.bench}, ${s.side}, for ${s.semester} ${s.exam} (${s.exam_month_year}).`;
      }
      return `Enrollment ${s.enrollment_no} is assigned to ${s.room_label} for ${s.semester} ${s.exam} (${s.exam_month_year}). ${s.range_note || ''}`.trim();
    }

    if (rag.matchedFaculties.length > 0) {
      const f = rag.matchedFaculties[0];
      const extra =
        rag.matchedFaculties.length > 1
          ? ` Also found ${rag.matchedFaculties
              .slice(1, 3)
              .map((x) => `${x.name} (${x.department}, ${x.campus})`)
              .join(' and ')}.`
          : '';
      return `${f.name} is ${f.designation}${f.is_hod ? ' and HOD' : ''} in the ${f.department} department at ${f.campus}.${extra}`;
    }

    const topMatch = rag.matches[0];
    const compact = cleanTextForSpeech(topMatch.content).replace(/\n+/g, ' ');
    return compact.length > 320 ? `${compact.slice(0, 317)}...` : compact;
  }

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
