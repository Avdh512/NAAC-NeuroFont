/**
 * Readability engine.
 *
 * Pure TypeScript, no DOM. Used by the web app (in-browser fallback) and the
 * REST API, so the two always agree. All formulas are the published ones and
 * all heuristics are labelled as such in the UI.
 */

export type ReadabilityBand =
  | 'very-easy'
  | 'easy'
  | 'fairly-easy'
  | 'standard'
  | 'fairly-difficult'
  | 'difficult'
  | 'very-difficult'
  | 'unknown';

export type ScriptName = 'latin' | 'devanagari' | 'mixed' | 'other';

export interface ReadabilityStats {
  characters: number;
  charactersNoSpaces: number;
  letters: number;
  words: number;
  sentences: number;
  paragraphs: number;
  syllables: number;
  polysyllables: number;
  complexWords: number;
  longWords: number;
  uniqueWords: number;
  avgWordsPerSentence: number;
  avgSyllablesPerWord: number;
  avgWordLength: number;
  longestSentenceWords: number;
  longWordRatio: number;
  complexWordRatio: number;
  readingTimeSeconds: number;
}

export interface ReadabilityScores {
  fleschReadingEase: number;
  fleschKincaidGrade: number;
  gunningFog: number;
  smog: number;
  colemanLiau: number;
  automatedReadabilityIndex: number;
}

export type SuggestionSeverity = 'info' | 'warn' | 'critical';

export interface ReadabilitySuggestion {
  id: string;
  severity: SuggestionSeverity;
  title: string;
  detail: string;
  fix: string;
}

export interface SentenceInsight {
  index: number;
  text: string;
  words: number;
  syllables: number;
  complexWords: number;
}

export interface ReadabilityReport {
  applicable: boolean;
  script: ScriptName;
  stats: ReadabilityStats;
  scores: ReadabilityScores | null;
  band: ReadabilityBand;
  /** Short, plain-language description of the grade band. */
  label: string;
  summary: string;
  suggestions: ReadabilitySuggestion[];
  hardestSentences: SentenceInsight[];
  note?: string;
}

const WORD_RE = /[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu;
const LATIN_RE = /[A-Za-z]/g;
const DEVANAGARI_RE = /[\u0900-\u097F]/g;

/** Function words ignored by the repetition heuristic. */
const STOP_WORDS = new Set(
  `a an the and or but if while of to in on at for with without from by as is are was were be been being it its this that these those there here we you your they their he she his her i me my our us not no so than then too very can could would should will just do does did have has had about into over under more most some such only own same other new one two also`.split(
    /\s+/,
  ),
);

export function splitWords(text: string): string[] {
  return text.match(WORD_RE) ?? [];
}

/**
 * Count syllables in a Latin word using the classic vowel-group heuristic.
 * Documented as approximate in the UI; it is accurate within ±1 for most
 * everyday English words and deliberately errs low on silent endings.
 */
export function countSyllables(rawWord: string): number {
  const word = rawWord
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
  if (!word) return 0;
  if (word.length <= 3) return 1;

  let candidate = word;
  // Silent final e ("make", "sentence") — but keep the e in "the".
  if (candidate.endsWith('e') && !candidate.endsWith('le') && candidate.length > 3) {
    candidate = candidate.slice(0, -1);
  }
  const groups = candidate.match(/[aeiouy]+/g);
  let count = groups ? groups.length : 0;
  // "simple", "little", "table": consonant + le is its own syllable.
  if (word.endsWith('le') && /[^aeiouy]le$/.test(word) && count < 2) count += 1;
  // "-ed" is usually silent unless preceded by t/d.
  if (word.endsWith('ed') && !/[td]ed$/.test(word) && count > 1) count -= 1;
  return Math.max(1, count);
}

function protectAbbreviations(text: string): string {
  return (
    text
      .replace(/\b(Mr|Mrs|Ms|Dr|Prof|Sr|Jr|St|vs|etc|Fig|No|Inc|Ltd|e\.g|i\.e)\./gi, (match) =>
        match.replace('.', '\u0001'),
      )
      .replace(/(\d)\.(\d)/g, '$1\u0001$2')
      // J. R. R. Tolkien — protect a single initial before another capitalised word.
      .replace(/\b([A-Z])\.(?=\s+[A-Z])/g, '$1\u0001')
  );
}

/** Split prose into sentences. Handles abbreviations, decimals and Devanagari danda. */
export function splitSentences(text: string): string[] {
  if (!text.trim()) return [];
  const protectedText = protectAbbreviations(text);
  return protectedText
    .split(/(?<=[.!?…।])\s+|\n{2,}/u)
    .map((sentence) => sentence.split('\u0001').join('.').trim())
    .filter((sentence) => splitWords(sentence).length > 0);
}

export function splitParagraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function detectScript(text: string): ScriptName {
  const latin = (text.match(LATIN_RE) ?? []).length;
  const devanagari = (text.match(DEVANAGARI_RE) ?? []).length;
  const total = latin + devanagari;
  if (total === 0) return 'other';
  const devanagariShare = devanagari / total;
  if (devanagariShare > 0.85) return 'devanagari';
  if (devanagariShare < 0.1) return 'latin';
  return 'mixed';
}

export function bandFromFlesch(score: number): ReadabilityBand {
  if (!Number.isFinite(score)) return 'unknown';
  if (score >= 90) return 'very-easy';
  if (score >= 80) return 'easy';
  if (score >= 70) return 'fairly-easy';
  if (score >= 60) return 'standard';
  if (score >= 50) return 'fairly-difficult';
  if (score >= 30) return 'difficult';
  return 'very-difficult';
}

export const BAND_LABEL: Record<Exclude<ReadabilityBand, 'unknown'>, string> = {
  'very-easy': 'Very easy · around grade 5 and below',
  easy: 'Easy · around grade 6',
  'fairly-easy': 'Fairly easy · around grade 7',
  standard: 'Plain English · around grade 8–9',
  'fairly-difficult': 'Fairly difficult · around grade 10–12',
  difficult: 'Difficult · college level',
  'very-difficult': 'Very difficult · specialist reading',
};

function round(value: number, digits = 1): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** digits;
  const rounded = Math.round(value * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function safeDivide(a: number, b: number): number {
  return b === 0 ? 0 : a / b;
}

function emptyStats(): ReadabilityStats {
  return {
    characters: 0,
    charactersNoSpaces: 0,
    letters: 0,
    words: 0,
    sentences: 0,
    paragraphs: 0,
    syllables: 0,
    polysyllables: 0,
    complexWords: 0,
    longWords: 0,
    uniqueWords: 0,
    avgWordsPerSentence: 0,
    avgSyllablesPerWord: 0,
    avgWordLength: 0,
    longestSentenceWords: 0,
    longWordRatio: 0,
    complexWordRatio: 0,
    readingTimeSeconds: 0,
  };
}

export function computeStats(text: string): {
  stats: ReadabilityStats;
  sentences: string[];
  words: string[];
  syllablesByWord: number[];
  paragraphs: string[];
} {
  const sentences = splitSentences(text);
  const words = splitWords(text);
  const paragraphs = splitParagraphs(text);
  const syllablesByWord = words.map(countSyllables);
  const letters = (text.match(/\p{L}/gu) ?? []).length;
  const syllables = syllablesByWord.reduce((sum, n) => sum + n, 0);
  const polysyllables = syllablesByWord.filter((n) => n >= 3).length;
  const complexWords = words.filter((word, index) => {
    if ((syllablesByWord[index] ?? 0) < 3) return false;
    // Proper nouns are usually familiar names, not vocabulary load.
    return !/^[A-Z]/.test(word.slice(0, 1));
  }).length;
  const longWords = words.filter((word) => word.length >= 7).length;
  const uniqueWords = new Set(words.map((word) => word.toLowerCase())).size;
  const stats: ReadabilityStats = {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    letters,
    words: words.length,
    sentences: sentences.length,
    paragraphs: paragraphs.length,
    syllables,
    polysyllables,
    complexWords,
    longWords,
    uniqueWords,
    avgWordsPerSentence: round(safeDivide(words.length, sentences.length)),
    avgSyllablesPerWord: round(safeDivide(syllables, words.length)),
    avgWordLength: round(safeDivide(letters, words.length)),
    longestSentenceWords: sentences.reduce((max, sentence) => {
      return Math.max(max, splitWords(sentence).length);
    }, 0),
    longWordRatio: round(safeDivide(longWords, words.length), 3),
    complexWordRatio: round(safeDivide(complexWords, words.length), 3),
    readingTimeSeconds: Math.round(safeDivide(words.length, 200) * 60),
  };
  return { stats, sentences, words, syllablesByWord, paragraphs };
}

function computeScores(stats: ReadabilityStats): ReadabilityScores {
  const { words, sentences, syllables, letters, polysyllables } = stats;
  const wordsPerSentence = safeDivide(words, sentences);
  const syllablesPerWord = safeDivide(syllables, words);
  const lettersPer100Words = safeDivide(letters, words) * 100;
  const sentencesPer100Words = safeDivide(sentences, words) * 100;
  const complexRatio = safeDivide(stats.complexWords, words);

  const flesch = 206.835 - 1.015 * wordsPerSentence - 84.6 * syllablesPerWord;
  const fk = 0.39 * wordsPerSentence + 11.8 * syllablesPerWord - 15.59;
  const fog = 0.4 * (wordsPerSentence + 100 * complexRatio);
  const smog = sentences > 0 ? 1.043 * Math.sqrt(polysyllables * (30 / sentences)) + 3.1291 : 0;
  const colemanLiau = 0.0588 * lettersPer100Words - 0.296 * sentencesPer100Words - 15.8;
  const ari = 4.71 * safeDivide(letters, words) + 0.5 * wordsPerSentence - 21.43;

  return {
    fleschReadingEase: round(Math.max(0, Math.min(121, flesch))),
    fleschKincaidGrade: round(Math.max(0, fk)),
    gunningFog: round(Math.max(0, fog)),
    smog: round(Math.max(0, smog)),
    colemanLiau: round(Math.max(0, colemanLiau)),
    automatedReadabilityIndex: round(Math.max(0, ari)),
  };
}

function passiveVoiceHits(sentences: string[]): number {
  let hits = 0;
  for (const sentence of sentences) {
    if (/\b(?:is|are|was|were|been|being|be)\s+\w+(?:ed|en)\b/i.test(sentence)) hits += 1;
  }
  return hits;
}

function buildSuggestions(
  stats: ReadabilityStats,
  scores: ReadabilityScores,
  sentences: string[],
  words: string[],
  paragraphs: string[],
): ReadabilitySuggestion[] {
  const suggestions: ReadabilitySuggestion[] = [];
  if (stats.words < 30) {
    suggestions.push({
      id: 'short-sample',
      severity: 'info',
      title: 'Add a little more text',
      detail:
        'Scores are noisy on fewer than 30 words. Paste a full paragraph for a stable result.',
      fix: 'Paste another 50–100 words and the numbers will settle down.',
    });
  }

  if (stats.avgWordsPerSentence > 25) {
    suggestions.push({
      id: 'long-sentences',
      severity: 'critical',
      title: 'Sentences are carrying too much',
      detail: `Average sentence length is ${stats.avgWordsPerSentence} words. Long sentences ask the reader to hold too many ideas at once.`,
      fix: 'Split anything over 20 words at the first comma, “and”, or “but”. Aim for one idea per sentence.',
    });
  } else if (stats.avgWordsPerSentence > 20) {
    suggestions.push({
      id: 'sentence-length',
      severity: 'warn',
      title: 'Trim a few sentences',
      detail: `Average sentence length is ${stats.avgWordsPerSentence} words. Plain-English guidance is 15–20.`,
      fix:
        'Break the longest sentences into two. The longest here is ' +
        stats.longestSentenceWords +
        ' words.',
    });
  }

  if (stats.complexWordRatio > 0.15) {
    suggestions.push({
      id: 'complex-words',
      severity: 'warn',
      title: 'Heavy vocabulary load',
      detail: `${Math.round(stats.complexWordRatio * 100)}% of words have three or more syllables.`,
      fix: 'Swap specialist or multi-syllable words for everyday equivalents where the meaning survives.',
    });
  } else if (stats.longWordRatio > 0.22) {
    suggestions.push({
      id: 'long-words',
      severity: 'info',
      title: 'Many long words',
      detail: `${Math.round(stats.longWordRatio * 100)}% of words are seven or more letters.`,
      fix: 'Check whether any long words can be replaced or explained once, then reused.',
    });
  }

  if (scores.fleschReadingEase < 50) {
    suggestions.push({
      id: 'hard-overall',
      severity: 'warn',
      title: 'Overall reading ease is low',
      detail: `Flesch Reading Ease is ${scores.fleschReadingEase}/100. Below 50 is hard work for general readers.`,
      fix: 'Combine the sentence and vocabulary fixes above; even two edits usually lift the score.',
    });
  }

  const passive = passiveVoiceHits(sentences);
  if (stats.sentences >= 3 && passive / stats.sentences > 0.3) {
    suggestions.push({
      id: 'passive-voice',
      severity: 'info',
      title: 'Possible passive voice',
      detail: `${passive} of ${stats.sentences} sentences look passive (“was measured”, “is required”).`,
      fix: 'Name the actor and use an active verb: “the team measured” instead of “it was measured”.',
    });
  }

  const longestParagraph = paragraphs.reduce(
    (max, paragraph) => Math.max(max, splitWords(paragraph).length),
    0,
  );
  if (longestParagraph > 150) {
    suggestions.push({
      id: 'dense-paragraphs',
      severity: 'info',
      title: 'One paragraph is very long',
      detail: `The longest paragraph is about ${longestParagraph} words. Dense blocks are hard to track.`,
      fix: 'Break long paragraphs every 3–5 sentences and add a short lead-in line.',
    });
  }

  const caps = words.filter((word) => /^[A-Z]{4,}$/.test(word));
  if (words.length > 0 && caps.length / words.length > 0.02) {
    suggestions.push({
      id: 'all-caps',
      severity: 'warn',
      title: 'All-caps shouting',
      detail: `${caps.length} words are in capitals. Capital-heavy text is slower to read.`,
      fix: 'Use sentence case and bold or colour for emphasis instead.',
    });
  }

  const frequency = new Map<string, number>();
  for (const word of words) {
    const key = word.toLowerCase();
    if (key.length < 4 || STOP_WORDS.has(key)) continue;
    frequency.set(key, (frequency.get(key) ?? 0) + 1);
  }
  const repeated = [...frequency.entries()].sort((a, b) => b[1] - a[1])[0];
  if (repeated && repeated[1] >= 4 && repeated[1] / Math.max(words.length, 1) > 0.03) {
    suggestions.push({
      id: 'repetition',
      severity: 'info',
      title: 'Repeated word',
      detail: `“${repeated[0]}” appears ${repeated[1]} times.`,
      fix: 'Vary the wording or use a pronoun to keep the rhythm moving.',
    });
  }

  if (stats.sentences === 1 && stats.words > 40) {
    suggestions.push({
      id: 'one-sentence',
      severity: 'warn',
      title: 'One very long sentence',
      detail: 'The whole sample is a single sentence.',
      fix: 'Add full stops. Aim for one main idea per sentence.',
    });
  }

  const order: Record<SuggestionSeverity, number> = { critical: 0, warn: 1, info: 2 };
  return suggestions.sort((a, b) => order[a.severity] - order[b.severity]);
}

export function analyzeReadability(text: string): ReadabilityReport {
  const { stats, sentences, words, paragraphs } = computeStats(text);
  const script = detectScript(text);
  const applicable = script === 'latin';

  if (stats.words === 0) {
    return {
      applicable: false,
      script,
      stats: emptyStats(),
      scores: null,
      band: 'unknown',
      label: 'Waiting for text',
      summary: 'Add some text to see a plain-language readability score.',
      suggestions: [],
      hardestSentences: [],
    };
  }

  const scores = applicable ? computeScores(stats) : null;
  const band: ReadabilityBand = scores ? bandFromFlesch(scores.fleschReadingEase) : 'unknown';
  const label = band === 'unknown' ? 'No score yet' : BAND_LABEL[band];
  const suggestions =
    applicable && scores
      ? buildSuggestions(stats, scores, sentences, words, paragraphs)
      : [
          {
            id: 'language',
            severity: 'info' as const,
            title: 'English formulas only',
            detail:
              'Flesch, Fog and SMOG were designed and validated for English. This sample is not Latin-script English, so scoring it would be misleading.',
            fix: 'Use the surface stats and the spacing checks below. A language-specific formula is on the roadmap.',
          },
        ];

  const hardestSentences: SentenceInsight[] = sentences
    .map((sentence, index) => {
      const sentenceWords = splitWords(sentence);
      const syllables = sentenceWords.reduce((sum, word) => sum + countSyllables(word), 0);
      return {
        index,
        text: sentence.length > 220 ? `${sentence.slice(0, 217)}…` : sentence,
        words: sentenceWords.length,
        syllables,
        complexWords: sentenceWords.filter((word) => countSyllables(word) >= 3).length,
      };
    })
    .sort((a, b) => b.words - a.words || b.complexWords - a.complexWords)
    .slice(0, 3);

  let summary: string;
  if (!applicable || !scores) {
    summary = `${stats.words} words · ${stats.sentences} sentences · ${stats.paragraphs} paragraphs. Surface stats only — English readability formulas do not apply to this script.`;
  } else {
    const grade = Math.round(scores.fleschKincaidGrade);
    summary = `${stats.words} words read in about ${formatDuration(stats.readingTimeSeconds)}. Roughly grade ${grade} (Flesch ${Math.round(scores.fleschReadingEase)}/100) — ${label.toLowerCase()}.`;
  }

  return {
    applicable,
    script,
    stats,
    scores,
    band,
    label,
    summary,
    suggestions,
    hardestSentences,
    note: applicable
      ? 'Syllable counts are a documented heuristic; expect ±1 syllable on uncommon words.'
      : 'English-only scoring. Surface statistics remain useful for other scripts.',
  };
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} sec`;
}

/** Compact metrics used by the API and the live playground footer. */
export function quickMetrics(text: string): {
  words: number;
  sentences: number;
  grade: number | null;
} {
  const report = analyzeReadability(text);
  return {
    words: report.stats.words,
    sentences: report.stats.sentences,
    grade: report.scores ? Math.round(report.scores.fleschKincaidGrade) : null,
  };
}
