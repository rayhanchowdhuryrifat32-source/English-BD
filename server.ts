import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { VOCABULARY_MASTER_LIST } from './src/data/vocabularyMasterData';
import { COURSE_LESSONS } from './src/data/englishBdCourses';
import { CONVERSATION_MODULES } from './src/data/conversationsAndAbroadData';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '64kb' }));

// Initialize Gemini client with telemetry User-Agent
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function requireAi(res: Response): GoogleGenAI | null {
  if (!ai) {
    res.status(503).json({
      error: 'AI সেবা সাময়িকভাবে অনুপলব্ধ। Settings > Secrets থেকে GEMINI_API_KEY কনফিগার করুন।',
    });
    return null;
  }
  return ai;
}

// Unlimited-friendly bounded 24h in-memory cache so repeated queries never consume extra quota
const AI_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const AI_CACHE_MAX_ENTRIES = 2000;
const translateCache = new Map<string, { value: any; expiresAt: number }>();
const pronunciationCache = new Map<string, { value: any; expiresAt: number }>();
const aiTeacherCache = new Map<string, { value: any; expiresAt: number }>();

let primaryCooldownUntil = 0;

function getCachedValue(cache: Map<string, { value: any; expiresAt: number }>, key: string) {
  const hit = cache.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    cache.delete(key);
    return null;
  }
  return hit.value;
}

function setCachedValue(cache: Map<string, { value: any; expiresAt: number }>, key: string, value: any) {
  if (cache.size >= AI_CACHE_MAX_ENTRIES) {
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(key, { value, expiresAt: Date.now() + AI_CACHE_TTL_MS });
}

function lookupLocalPronunciation(rawInput: string) {
  const normalized = rawInput.trim().toLowerCase().replace(/[.!?]+$/, '');
  const vocabMatch = VOCABULARY_MASTER_LIST.find(
    (v) => v.word.toLowerCase() === normalized
  );
  if (vocabMatch) {
    return {
      englishText: vocabMatch.word,
      banglaPronunciation: vocabMatch.pronunciationBn,
      banglaMeaning: vocabMatch.meaningBn,
      ipa: vocabMatch.ipa,
      exampleSentence: vocabMatch.exampleEn,
      exampleTranslationBn: vocabMatch.exampleBn,
      articulationTipBn: `Part of speech: ${vocabMatch.partOfSpeech}. প্রতিটি অক্ষর স্পষ্ট করে ধীরে শুনুন ও ৩ বার বলুন।`,
    };
  }

  for (const lesson of COURSE_LESSONS) {
    if (lesson.englishContent.trim().toLowerCase().replace(/[.!?]+$/, '') === normalized) {
      return {
        englishText: lesson.englishContent,
        banglaPronunciation: lesson.banglaPronunciation,
        banglaMeaning: lesson.banglaMeaning,
        ipa: '',
        exampleSentence: lesson.examples[0]?.english || lesson.englishContent,
        exampleTranslationBn: lesson.examples[0]?.bangla || lesson.banglaMeaning,
        articulationTipBn: lesson.explanationBn,
      };
    }
    const exMatch = lesson.examples.find(
      (ex) => ex.english.trim().toLowerCase().replace(/[.!?]+$/, '') === normalized
    );
    if (exMatch) {
      return {
        englishText: exMatch.english,
        banglaPronunciation: exMatch.pronunciationBn,
        banglaMeaning: exMatch.bangla,
        ipa: '',
        exampleSentence: lesson.englishContent,
        exampleTranslationBn: lesson.banglaMeaning,
        articulationTipBn: lesson.explanationBn,
      };
    }
  }

  for (const mod of CONVERSATION_MODULES) {
    const lineMatch = mod.dialogue.find(
      (d) => d.english.trim().toLowerCase().replace(/[.!?]+$/, '') === normalized
    );
    if (lineMatch) {
      return {
        englishText: lineMatch.english,
        banglaPronunciation: lineMatch.pronunciationBn,
        banglaMeaning: lineMatch.bangla,
        ipa: '',
        exampleSentence: lineMatch.english,
        exampleTranslationBn: lineMatch.bangla,
        articulationTipBn: `${mod.titleBn} কথোপকথন থেকে সংগৃহীত — ০.৭৫x ও ১x গতিতে শুনে অনুশীলন করুন।`,
      };
    }
  }

  return null;
}

function lookupLocalTranslation(rawInput: string, dir: 'bn_to_en' | 'en_to_bn') {
  const normalized = rawInput.trim().toLowerCase().replace(/[.!?]+$/, '');
  if (dir === 'en_to_bn') {
    const vocab = VOCABULARY_MASTER_LIST.find((v) => v.word.toLowerCase() === normalized);
    if (vocab) {
      return {
        direction: dir,
        sourceText: rawInput.trim(),
        translatedText: vocab.meaningBn,
        pronunciationBn: vocab.pronunciationBn,
        alternatives: vocab.synonyms || [],
        structureExplanationBn: `এটি একটি ${vocab.partOfSpeech} শব্দ (${vocab.category})। উদাহরণ: ${vocab.exampleEn}`,
        difficultWords: [
          {
            word: vocab.word,
            meaningBn: vocab.meaningBn,
            pronunciationBn: vocab.pronunciationBn,
            partOfSpeech: vocab.partOfSpeech,
          },
        ],
        tipsBn: `${vocab.exampleEn} — ${vocab.exampleBn}`,
      };
    }
  } else {
    const vocab = VOCABULARY_MASTER_LIST.find(
      (v) => v.meaningBn.trim().toLowerCase() === normalized
    );
    if (vocab) {
      return {
        direction: dir,
        sourceText: rawInput.trim(),
        translatedText: vocab.word,
        pronunciationBn: vocab.pronunciationBn,
        alternatives: vocab.synonyms || [],
        structureExplanationBn: `"${vocab.meaningBn}" এর ইংরেজি হলো "${vocab.word}" (${vocab.partOfSpeech})।`,
        difficultWords: [
          {
            word: vocab.word,
            meaningBn: vocab.meaningBn,
            pronunciationBn: vocab.pronunciationBn,
            partOfSpeech: vocab.partOfSpeech,
          },
        ],
        tipsBn: `বাক্যে ব্যবহার: ${vocab.exampleEn} (${vocab.exampleBn})`,
      };
    }
  }
  return null;
}

function getErrorStatus(error: any): number {
  const rawStatus = Number(error?.status ?? error?.code);
  if (rawStatus >= 400 && rawStatus < 600) return rawStatus;
  const msg = String(error?.message || error || '');
  if (msg.includes('UNAVAILABLE') || msg.includes('"code":503') || msg.includes('503')) return 503;
  if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('"code":429') || msg.includes('429')) return 429;
  if (msg.includes('NOT_FOUND') || msg.includes('"code":404')) return 404;
  if (msg.includes('PERMISSION_DENIED') || msg.includes('"code":403')) return 403;
  if (msg.includes('API_KEY_INVALID') || msg.includes('INVALID_ARGUMENT')) return 400;
  return 500;
}

function extractRetrySeconds(error: any): number | null {
  const msg = String(error?.message || error || '');
  const match = msg.match(/retry in\s+([\d.]+)s/i) || msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
  if (!match) return null;
  const secs = Math.ceil(Number(match[1]));
  return Number.isFinite(secs) && secs > 0 ? secs : null;
}

async function generateWithFallback(
  client: GoogleGenAI,
  params: Omit<Parameters<GoogleGenAI['models']['generateContent']>[0], 'model'>
) {
  const useSecondaryFirst = Date.now() < primaryCooldownUntil;
  const candidateModels = useSecondaryFirst
    ? ['gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite']
    : ['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'];

  let lastError: any = null;
  const backoffMs = [0, 700, 1500, 2500];

  for (let i = 0; i < candidateModels.length; i++) {
    const model = candidateModels[i];
    if (backoffMs[i] > 0) {
      await new Promise((r) => setTimeout(r, backoffMs[i]));
    }
    try {
      return await client.models.generateContent({
        model,
        ...params,
      });
    } catch (err: any) {
      lastError = err;
      const status = getErrorStatus(err);
      console.warn(`Gemini attempt #${i + 1} (${model}) failed with status ${status}:`, String(err?.message || err).slice(0, 180));
      if ((status === 429 || status === 503) && model === 'gemini-4-hydrogen') {
        const retrySecs = extractRetrySeconds(err) ?? 30;
        primaryCooldownUntil = Date.now() + retrySecs * 1000;
      }
      if (status !== 429 && status < 500 && status !== 404) {
        throw err;
      }
    }
  }

  throw lastError;
}

function sendGeminiError(res: Response, error: any, defaultErrorBn: string, contextLabel: string) {
  const status = getErrorStatus(error);
  if (status === 429) {
    const retrySecs = extractRetrySeconds(error);
    console.warn(`${contextLabel}: Gemini quota limit reached (429).`);
    return res.status(429).json({
      error: retrySecs
        ? `AI অনুরোধের মিনিট সীমা পূর্ণ হয়েছে। অনুগ্রহ করে ${retrySecs} সেকেন্ড পর আবার চেষ্টা করুন।`
        : 'AI অনুরোধের সাময়িক সীমা পূর্ণ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
    });
  }
  if (status === 503) {
    console.warn(`${contextLabel}: Gemini upstream temporarily overloaded (503).`);
    return res.status(503).json({
      error: 'AI সার্ভার এই মুহূর্তে অতিরিক্ত ব্যস্ত রয়েছে। অনুগ্রহ করে কয়েক সেকেন্ড পর আবার চেষ্টা করুন।',
    });
  }
  if (status === 403 || status === 400) {
    console.warn(`${contextLabel}: Gemini auth/config status ${status}.`);
    return res.status(status).json({
      error: 'AI API কী যাচাই করা যায়নি। Settings > Secrets থেকে GEMINI_API_KEY পরীক্ষা করুন।',
    });
  }
  console.error(contextLabel, error);
  return res.status(500).json({ error: defaultErrorBn });
}

// 1. Two-way English <-> Bengali Smart Translator API (no artificial limit)
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const { text, direction = 'en_to_bn' } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'অনুবাদের জন্য টেক্সট লিখুন।' });
    }
    if (text.length > 1500) {
      return res.status(400).json({ error: 'সর্বোচ্চ ১৫০০ অক্ষরের মধ্যে টেক্সট দিন।' });
    }

    const cleanText = text.trim();
    const dir = direction === 'bn_to_en' ? 'bn_to_en' : 'en_to_bn';
    const localTranslation = lookupLocalTranslation(cleanText, dir);
    if (localTranslation) {
      return res.json(localTranslation);
    }

    const cacheKey = `${dir}:${cleanText.toLowerCase()}`;
    const cached = getCachedValue(translateCache, cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const client = requireAi(res);
    if (!client) return;

    const instruction =
      dir === 'bn_to_en'
        ? `You are English BD's bilingual Bengali-to-English translator and teacher.
Translate the user's Bengali text into natural, accurate English.
Return JSON with:
- "sourceText": original Bengali text
- "translatedText": primary natural English translation
- "pronunciationBn": clear Bengali-script pronunciation guide of the English translation
- "alternatives": 2 natural alternative English ways to say it (can be empty if single word)
- "structureExplanationBn": clear Bengali explanation of the English sentence structure/grammar used
- "difficultWords": array of key words from the English translation with { "word", "meaningBn", "pronunciationBn", "partOfSpeech" }
- "tipsBn": one practical speaking tip in Bengali.`
        : `You are English BD's bilingual English-to-Bengali translator and teacher.
Translate the user's English text into clear, natural standard Bengali.
Return JSON with:
- "sourceText": original English text
- "translatedText": clear Bengali meaning
- "pronunciationBn": Bengali-script pronunciation guide of the English input
- "alternatives": 1-2 nuanced Bengali phrasings if helpful
- "structureExplanationBn": clear Bengali explanation of how the English sentence is built
- "difficultWords": array of important/difficult English words with { "word", "meaningBn", "pronunciationBn", "partOfSpeech" }
- "tipsBn": one practical pronunciation or usage tip in Bengali.`;

    const response = await generateWithFallback(client, {
      contents: cleanText,
      config: {
        systemInstruction: instruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sourceText: { type: Type.STRING },
            translatedText: { type: Type.STRING },
            pronunciationBn: { type: Type.STRING },
            alternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
            structureExplanationBn: { type: Type.STRING },
            difficultWords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaningBn: { type: Type.STRING },
                  pronunciationBn: { type: Type.STRING },
                  partOfSpeech: { type: Type.STRING },
                },
                required: ['word', 'meaningBn', 'pronunciationBn', 'partOfSpeech'],
              },
            },
            tipsBn: { type: Type.STRING },
          },
          required: [
            'sourceText',
            'translatedText',
            'pronunciationBn',
            'alternatives',
            'structureExplanationBn',
            'difficultWords',
            'tipsBn',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const payload = { ...parsed, direction: dir };
    setCachedValue(translateCache, cacheKey, payload);
    return res.json(payload);
  } catch (error: any) {
    return sendGeminiError(
      res,
      error,
      'অনুবাদ সম্পন্ন করতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
      'Translation error'
    );
  }
});

// 2. Pronunciation Analyzer for any typed English word/sentence/paragraph
app.post('/api/pronunciation-analyze', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'ইংরেজি শব্দ বা বাক্য লিখুন।' });
    }
    if (text.length > 1000) {
      return res.status(400).json({ error: 'সর্বোচ্চ ১০০০ অক্ষরের মধ্যে টেক্সট দিন।' });
    }

    const cleanInput = text.trim();
    const localHit = lookupLocalPronunciation(cleanInput);
    if (localHit) {
      return res.json(localHit);
    }

    const cacheKey = cleanInput.toLowerCase();
    const cached = getCachedValue(pronunciationCache, cacheKey);
    if (cached) {
      return res.json(cached);
    }

    const client = requireAi(res);
    if (!client) return;

    const response = await generateWithFallback(client, {
      contents: cleanInput,
      config: {
        systemInstruction: `You are an English phonetics & Bengali bilingual coach for Bangladeshi learners.
Analyze the English input (word, sentence, or short paragraph) and return JSON:
- "englishText": cleaned English input
- "banglaPronunciation": natural Bengali-script pronunciation guide (e.g., "বিউ-টি-ফুল", "অ-পর-চু-নি-টি")
- "banglaMeaning": clear Bengali meaning
- "ipa": accurate IPA transcription (for a word or short phrase)
- "exampleSentence": one clear everyday English example sentence using this word/phrase (or a follow-up sentence if input is already a full paragraph)
- "exampleTranslationBn": Bengali translation of that example sentence
- "articulationTipBn": short practical tip in Bengali on stress, silent letters, or Bangladeshi learner pitfalls (e.g. p/f, v/bh, th).`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            englishText: { type: Type.STRING },
            banglaPronunciation: { type: Type.STRING },
            banglaMeaning: { type: Type.STRING },
            ipa: { type: Type.STRING },
            exampleSentence: { type: Type.STRING },
            exampleTranslationBn: { type: Type.STRING },
            articulationTipBn: { type: Type.STRING },
          },
          required: [
            'englishText',
            'banglaPronunciation',
            'banglaMeaning',
            'ipa',
            'exampleSentence',
            'exampleTranslationBn',
            'articulationTipBn',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    setCachedValue(pronunciationCache, cacheKey, parsed);
    return res.json(parsed);
  } catch (error: any) {
    return sendGeminiError(
      res,
      error,
      'উচ্চারণ বিশ্লেষণে সমস্যা হয়েছে।',
      'Pronunciation analyze error'
    );
  }
});

function lookupCurriculumTeacherGuide(rawQuestion: string): string | null {
  const q = rawQuestion.trim();
  const normalized = q.toLowerCase();

  const quickGuides: Record<string, string> = {
    'আমি কীভাবে ইংরেজিতে বলব, "আমি প্রতিদিন ইংরেজি শিখছি"?': [
      'চমৎকার প্রশ্ন! কাজটি এখনই চলমান (Present Continuous), তাই বলতে পারেন:',
      '',
      '• English: I am learning English every day.',
      '• বাংলা উচ্চারণ: আই অ্যাম লার্নিং ইংলিশ এভরি ডে।',
      '• অর্থ: আমি প্রতিদিন ইংরেজি শিখছি।',
      '',
      'সহজ নিয়ম: Subject (I) + am + Verb-ing (learning) + বাকি অংশ।',
      'অনুশীলন: এখন নিজে বলুন — "I am practicing speaking today."',
    ].join('\n'),
    '"i am go to market yesterday" — এই বাক্যে ভুল কী? বাংলায় বুঝিয়ে দিন।': [
      'এই বাক্যে দুটি ছোট ভুল আছে, চলুন সহজ করে ঠিক করি:',
      '',
      '১) "yesterday" (গতকাল) থাকায় এটি অতীতকাল—তাই "am go" হবে না, Verb-এর Past রূপ "went" বসবে।',
      '২) "market"-এর আগে "the" বা নির্দিষ্ট বাজার বোঝাতে "to the market" বসালে বেশি স্বাভাবিক শোনায়।',
      '',
      '• সঠিক বাক্য: I went to the market yesterday.',
      '• বাংলা উচ্চারণ: আই ওয়েন্ট টু দ্য মার্কেট ইয়েস্টারডে।',
      '• অর্থ: আমি গতকাল বাজারে গিয়েছিলাম।',
      '',
      'অনুশীলন: গতকাল আপনি কী খেয়েছিলেন তা "Yesterday I ate..." দিয়ে বলুন।',
    ].join('\n'),
    'at, in, on প্রিপোজিশনের সহজ ব্যবহার উদাহরণসহ শেখান।': [
      'সময় ও স্থানের ক্ষেত্রে At, In, On মনে রাখার সবচেয়ে সহজ সূত্র:',
      '',
      '১) At = নির্দিষ্ট ঘড়ির সময় বা ছোট স্থান (at 7 AM, at home, at the bus stop)',
      '• Example: My class starts at 9 AM. (মাই ক্লাস স্টার্টস অ্যাট নাইন এএম।)',
      '',
      '২) On = দিন, বার, তারিখ বা কিছুর ওপর তল (on Monday, on 16 December, on the table)',
      '• Example: We will meet on Friday. (উই উইল মিট অন ফ্রাইডে।)',
      '',
      '৩) In = মাস, বছর, ঋতু বা বড় শহর/দেশ/ভেতরে (in January, in 2026, in Dhaka)',
      '• Example: I live in Bangladesh. (আই লিভ ইন বাংলাদেশ।)',
    ].join('\n'),
    'চাকরির ইন্টারভিউতে নিজের পরিচয় দেওয়ার ৫টি সহজ বাক্য দিন।': [
      'চাকরির ইন্টারভিউতে আত্মবিশ্বাসের সাথে নিজের পরিচয় দেওয়ার ৫টি সহজ ও স্মার্ট বাক্য:',
      '',
      '1. Good morning, thank you for giving me this opportunity. (শুভ সকাল, আমাকে এই সুযোগ দেওয়ার জন্য ধন্যবাদ।)',
      '2. My name is [Your Name], and I am from [Your City]. (আমার নাম ..., এবং আমি ... থেকে এসেছি।)',
      '3. I have completed my graduation in [Subject]. (আমি ... বিষয়ে স্নাতক সম্পন্ন করেছি।)',
      '4. I enjoy teamwork, problem-solving, and learning new skills quickly. (আমি দলগত কাজ ও দ্রুত নতুন দক্ষতা শিখতে ভালোবাসি।)',
      '5. I am excited to contribute my hard work and dedication to your team. (আপনাদের দলে আমার পরিশ্রম ও নিষ্ঠা দিয়ে অবদান রাখতে আমি আগ্রহী।)',
    ].join('\n'),
  };

  if (quickGuides[q] || quickGuides[normalized]) {
    return quickGuides[q] || quickGuides[normalized];
  }

  return null;
}

// 3. AI English Teacher (Bengali & English Q&A, Grammar, Sentence Correction, Mini Practice)
app.post('/api/ai-teacher', async (req: Request, res: Response) => {
  try {
    const { question, level = 'Beginner', history = [] } = req.body;
    if (!question || typeof question !== 'string' || !question.trim()) {
      return res.status(400).json({ error: 'আপনার প্রশ্নটি লিখুন।' });
    }
    if (question.length > 1500) {
      return res.status(400).json({ error: 'প্রশ্নটি সংক্ষিপ্ত করে লিখুন।' });
    }

    const curriculumAnswer = lookupCurriculumTeacherGuide(question);
    if (curriculumAnswer) {
      return res.json({ answer: curriculumAnswer, source: 'curriculum' });
    }

    const recentHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m: any) => `${m.role === 'user' ? 'Student' : 'Teacher'}: ${String(m.text || '').slice(0, 400)}`)
          .join('\n')
      : '';

    const teacherCacheKey = !recentHistory ? `${level}:${question.trim().toLowerCase()}` : '';
    if (teacherCacheKey) {
      const cachedAnswer = getCachedValue(aiTeacherCache, teacherCacheKey);
      if (cachedAnswer) {
        return res.json(cachedAnswer);
      }
    }

    const client = requireAi(res);
    if (!client) return;

    const systemInstruction = `You are "English BD AI Teacher" (ইংলিশ বিডি AI শিক্ষক) — a patient, warm, encouraging English teacher for Bangladeshi learners.
Learner Level: ${String(level).slice(0, 40)}.
Guidelines:
1. Respond primarily in clear, simple Bengali, mixed with crisp English sentences.
2. Whenever giving an English sentence/word answer, ALWAYS format clearly with:
   - English phrase/sentence
   - বাংলা উচ্চারণ (Bengali pronunciation)
   - অর্থ (Bengali meaning)
3. If the student wrote an incorrect English sentence, gently correct it, explain the mistake in simple Bengali, and suggest 1–2 better natural sentences.
4. Explain grammar rules in easy Bengali with everyday Bangladeshi examples when asked.
5. End with a short 1-line practice exercise or follow-up question when helpful. Keep responses concise and well-structured.`;

    const contents = recentHistory
      ? `Previous conversation:\n${recentHistory}\n\nNew Student Message: ${question.trim()}`
      : question.trim();

    const response = await generateWithFallback(client, {
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const payload = { answer: response.text || '', source: 'gemini' };
    if (teacherCacheKey && payload.answer) {
      setCachedValue(aiTeacherCache, teacherCacheKey, payload);
    }
    return res.json(payload);
  } catch (error: any) {
    return sendGeminiError(
      res,
      error,
      'AI শিক্ষকের উত্তর লোড হতে সমস্যা হয়েছে।',
      'AI Teacher error'
    );
  }
});

// 4. AI Speaking Practice (Real-life Conversation, Correction, Suggestions)
app.post('/api/ai-speaking', async (req: Request, res: Response) => {
  try {
    const { scenario, mode = 'beginner', userSpeech, history = [] } = req.body;
    if (!userSpeech || typeof userSpeech !== 'string' || !userSpeech.trim()) {
      return res.status(400).json({ error: 'ইংরেজিতে আপনার উত্তরটি বলুন বা লিখুন।' });
    }
    if (userSpeech.length > 1500) {
      return res.status(400).json({ error: 'বক্তব্যটি সংক্ষিপ্ত করুন।' });
    }

    const client = requireAi(res);
    if (!client) return;

    const cleanHistory = Array.isArray(history)
      ? history
          .slice(-6)
          .map((h: any) => `${h.role === 'user' ? 'Learner' : 'Partner'}: ${String(h.text || '').slice(0, 300)}`)
          .join('\n')
      : '';

    const response = await generateWithFallback(client, {
      contents: `Scenario: ${String(scenario || 'Daily Conversation').slice(0, 120)}
Mode: ${mode === 'advanced' ? 'Advanced (fluent natural idioms & follow-ups)' : 'Beginner (simple, slow, encouraging)'}
Recent Dialogue:
${cleanHistory || 'Start of conversation'}
Learner just said: "${userSpeech.trim()}"`,
      config: {
        systemInstruction: `You are a friendly English conversation partner for Bangladeshi learners on English BD.
Do NOT invent or claim numeric acoustic pronunciation accuracy scores from text alone. Instead, provide genuine grammar, phrasing, and spoken delivery feedback.
Return JSON:
- "aiReplyEn": natural next conversational reply in English (short, 1-2 sentences)
- "aiReplyBn": Bengali translation of your reply
- "aiReplyPronunciationBn": Bengali pronunciation guide of your reply
- "correctionBn": gentle Bengali explanation if the learner's sentence had grammar/word issues (or praise if completely natural)
- "betterSentence": a cleaner or more natural English version of what the learner tried to say
- "practiceHintBn": short spoken delivery or vocabulary tip in Bengali`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            aiReplyEn: { type: Type.STRING },
            aiReplyBn: { type: Type.STRING },
            aiReplyPronunciationBn: { type: Type.STRING },
            correctionBn: { type: Type.STRING },
            betterSentence: { type: Type.STRING },
            practiceHintBn: { type: Type.STRING },
          },
          required: [
            'aiReplyEn',
            'aiReplyBn',
            'aiReplyPronunciationBn',
            'correctionBn',
            'betterSentence',
            'practiceHintBn',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    return sendGeminiError(
      res,
      error,
      'স্পিকিং ফিডব্যাক তৈরি করতে সমস্যা হয়েছে।',
      'AI Speaking error'
    );
  }
});

// 5. English Writing Evaluation (Word, Sentence, Paragraph, Story, Email, Application, Translation)
app.post('/api/writing-evaluate', async (req: Request, res: Response) => {
  try {
    const { writingType = 'paragraph', prompt = '', content } = req.body;
    if (!content || typeof content !== 'string' || content.trim().length < 2) {
      return res.status(400).json({ error: 'মূল্যায়নের জন্য কিছু লিখুন।' });
    }
    if (content.length > 4000) {
      return res.status(400).json({ error: 'সর্বোচ্চ ৪০০০ অক্ষরের মধ্যে লিখুন।' });
    }

    const client = requireAi(res);
    if (!client) return;

    const response = await generateWithFallback(client, {
      contents: `Writing Task Type: ${String(writingType).slice(0, 40)}
Prompt: ${String(prompt).slice(0, 300)}
Student Submission:
"""
${content.trim()}
"""`,
      config: {
        systemInstruction: `You are an encouraging bilingual English writing teacher on English BD.
Evaluate the Bangladeshi student's writing honestly and helpfully in Bengali.
Return JSON:
- "overallFeedbackBn": encouraging evaluation and level summary in clear Bengali
- "correctedVersion": grammatically clean version preserving the student's ideas
- "upgradedVersion": a more natural / polished English version
- "strengthsBn": 2 strengths in Bengali
- "improvementsBn": 2-3 specific grammar/spelling/vocabulary improvements in Bengali
- "usefulWords": 2-3 helpful words/phrases with { "word", "meaningBn" }`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallFeedbackBn: { type: Type.STRING },
            correctedVersion: { type: Type.STRING },
            upgradedVersion: { type: Type.STRING },
            strengthsBn: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvementsBn: { type: Type.ARRAY, items: { type: Type.STRING } },
            usefulWords: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaningBn: { type: Type.STRING },
                },
                required: ['word', 'meaningBn'],
              },
            },
          },
          required: [
            'overallFeedbackBn',
            'correctedVersion',
            'upgradedVersion',
            'strengthsBn',
            'improvementsBn',
            'usefulWords',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    return sendGeminiError(
      res,
      error,
      'লেখা মূল্যায়ন করতে সমস্যা হয়েছে।',
      'Writing evaluate error'
    );
  }
});

// 6. IELTS Speaking & Essay Evaluators (kept & upgraded to gemini-4-hydrogen)
app.post('/api/ielts-evaluate', async (req: Request, res: Response) => {
  try {
    const { topic, userSpeech } = req.body;
    if (!userSpeech || typeof userSpeech !== 'string') {
      return res.status(400).json({ error: 'Speech transcript is required' });
    }
    const client = requireAi(res);
    if (!client) return;

    const response = await generateWithFallback(client, {
      contents: `Topic: ${String(topic || 'General Topic').slice(0, 200)}\nTranscript: ${userSpeech.slice(0, 2500)}`,
      config: {
        systemInstruction: `You are a certified IELTS Speaking Examiner guiding a Bangladeshi learner. Evaluate the transcript fairly without claiming acoustic mic pitch measurements; focus on Fluency, Coherence, Lexical Resource, and Grammar. Provide warm Bengali feedback.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedBand: { type: Type.NUMBER },
            fluencyScore: { type: Type.NUMBER },
            vocabularyScore: { type: Type.NUMBER },
            grammarScore: { type: Type.NUMBER },
            overallFeedbackBn: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvedVersion: { type: Type.STRING },
          },
          required: [
            'estimatedBand',
            'fluencyScore',
            'vocabularyScore',
            'grammarScore',
            'overallFeedbackBn',
            'strengths',
            'improvements',
            'improvedVersion',
          ],
        },
      },
    });
    return res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    return sendGeminiError(res, error, 'IELTS মূল্যায়ন ব্যর্থ হয়েছে।', 'IELTS evaluate error');
  }
});

app.post('/api/ielts-essay-evaluate', async (req: Request, res: Response) => {
  try {
    const { prompt: essayPrompt, essay, taskType = 'Task 2' } = req.body;
    if (!essay || typeof essay !== 'string') {
      return res.status(400).json({ error: 'Essay text is required.' });
    }
    const words = essay.trim().split(/\s+/).filter(Boolean);
    if (words.length < 15) {
      return res.status(400).json({
        error: 'অনুগ্রহ করে মূল্যায়নের জন্য অন্তত ১৫টি শব্দের একটি রচনা লিখুন।',
      });
    }

    const client = requireAi(res);
    if (!client) return;

    const response = await generateWithFallback(client, {
      contents: `Task Type: IELTS Writing ${String(taskType).slice(0, 30)}\nPrompt: ${String(essayPrompt || '').slice(0, 300)}\nWord Count: ${words.length}\n\nStudent Essay:\n"""\n${essay.trim().slice(0, 4500)}\n"""`,
      config: {
        systemInstruction: `You are a certified senior IELTS Writing Examiner assessing a Bangladeshi candidate. Provide realistic 0.5-step band scores and practical Bengali feedback.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallBand: { type: Type.NUMBER },
            taskResponseScore: { type: Type.NUMBER },
            coherenceScore: { type: Type.NUMBER },
            lexicalScore: { type: Type.NUMBER },
            grammarScore: { type: Type.NUMBER },
            overallFeedbackBn: { type: Type.STRING },
            criteriaFeedback: {
              type: Type.OBJECT,
              properties: {
                taskResponse: { type: Type.STRING },
                coherenceCohesion: { type: Type.STRING },
                lexicalResource: { type: Type.STRING },
                grammaticalRange: { type: Type.STRING },
              },
              required: ['taskResponse', 'coherenceCohesion', 'lexicalResource', 'grammaticalRange'],
            },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } },
            upgradedParagraph: { type: Type.STRING },
            recommendedVocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  word: { type: Type.STRING },
                  meaningBn: { type: Type.STRING },
                  phoneticBangla: { type: Type.STRING },
                  usageExample: { type: Type.STRING },
                },
                required: ['word', 'meaningBn', 'phoneticBangla', 'usageExample'],
              },
            },
          },
          required: [
            'overallBand',
            'taskResponseScore',
            'coherenceScore',
            'lexicalScore',
            'grammarScore',
            'overallFeedbackBn',
            'criteriaFeedback',
            'strengths',
            'improvements',
            'upgradedParagraph',
            'recommendedVocabulary',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ ...parsed, wordCount: words.length });
  } catch (error: any) {
    return sendGeminiError(res, error, 'রচনা মূল্যায়ন করতে সমস্যা হয়েছে।', 'Essay evaluation error');
  }
});

// SEO: robots.txt & sitemap.xml
app.get('/robots.txt', (_req: Request, res: Response) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\n`);
});

app.get('/sitemap.xml', (req: Request, res: Response) => {
  const baseUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
  const routes = [
    '',
    '/courses',
    '/pronunciation',
    '/translator',
    '/vocabulary',
    '/spoken',
    '/abroad',
    '/ai-teacher',
    '/speaking',
    '/listening',
    '/reading',
    '/writing',
    '/grammar',
    '/quizzes',
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map((r) => `  <url><loc>${baseUrl}${r}</loc><changefreq>weekly</changefreq></url>`)
    .join('\n')}\n</urlset>`;
  res.type('application/xml').send(xml);
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`English BD server running at http://localhost:${PORT}`);
  });
}

startServer();
