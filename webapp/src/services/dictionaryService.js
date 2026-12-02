/**
 * Dictionary Service — dictionaryService.js
 * Enhanced with:
 * - Robust bidirectional Umlaut matching (u matches ü, a matches ä, o matches ö, ss matches ß)
 * - Rock-solid HTML/WikiLink tag stripping
 * - Psychology & Cognitive Language Learning tips
 * - Smart morphological engine for German prefixes/suffixes
 * - Multi-language architecture ready for expansion (EN, FR, ES, etc.)
 */

import wordsData from '../data/words.json';
import {
  resolveInflectedInput,
  buildNounGrammar,
  buildAdjectiveGrammar,
  buildVerbGrammar,
  buildPronounGrammar,
  getClauseSyntaxRule,
} from '../utils/grammarEngine';

const CACHE_PREFIX = 'dict_cache_v5_';
const CACHE_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
const memCache = new Map();

// Auto-purge stale cache keys from previous iterations
if (typeof localStorage !== 'undefined') {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && /^dict_cache_v[1-4]_/.test(key)) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    // ignore
  }
}

// ─── Cache helpers ─────────────────────────────────────────────────────────
function getCached(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const { data, ts } = JSON.parse(raw);
    if (Date.now() - ts > CACHE_TTL) {
      localStorage.removeItem(CACHE_PREFIX + key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCache(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ data, ts: Date.now() }));
  } catch {
    // quota exceeded
  }
}

// ─── HTML & WikiLink Sanitizer ─────────────────────────────────────────────
export function stripHtml(str) {
  if (!str || typeof str !== 'string') return '';
  let clean = str
    .replace(/<[^>]*>/gi, '') // remove all HTML tags
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]+)\]\]/g, '$1') // remove [[wiki|links]]
    .replace(/\{\{[^\}]+\}\}/g, '') // remove {{templates}}
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–');

  // Second pass regex to eliminate any malformed or double tags
  clean = clean.replace(/<[^>]*>/gi, '');
  return clean.replace(/\s+/g, ' ').trim();
}

// ─── Umlaut-aware normalization ─────────────────────────────────────────────
// Normalizes German characters so "u" matches "ü", "a" matches "ä", "o" matches "ö", "ss" matches "ß"
export function normalizeGerman(str) {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Check if a word matches a user search query, with Umlaut awareness */
export function wordMatches(wordEntry, query) {
  if (!query || !wordEntry) return false;
  const qRaw = query.trim().toLowerCase();
  const qNorm = normalizeGerman(query);

  const wordRaw = wordEntry.word.toLowerCase();
  const wordBare = wordEntry.word.replace(/^(der|die|das)\s+/i, '').toLowerCase();
  const transRaw = (wordEntry.translation || '').toLowerCase();

  const wordNorm = normalizeGerman(wordRaw);
  const bareNorm = normalizeGerman(wordBare);
  const transNorm = normalizeGerman(transRaw);

  // Exact prefix matches on bare word or article word
  if (wordBare.startsWith(qRaw) || wordRaw.startsWith(qRaw)) return true;
  if (bareNorm.startsWith(qNorm) || wordNorm.startsWith(qNorm)) return true;

  // Substring matches
  if (wordBare.includes(qRaw) || wordRaw.includes(qRaw) || transRaw.includes(qRaw)) return true;
  if (bareNorm.includes(qNorm) || wordNorm.includes(qNorm) || transNorm.includes(qNorm)) return true;

  // Check synonyms
  if (Array.isArray(wordEntry.synonyms)) {
    for (const syn of wordEntry.synonyms) {
      const synNorm = normalizeGerman(syn);
      if (syn.toLowerCase().includes(qRaw) || synNorm.includes(qNorm)) return true;
    }
  }

  return false;
}

// ─── Local Word Lookup & Instant Hover Word Bank ────────────────────────────
export const COMMON_WORD_BANK = new Map([
  // Pronouns & Articles (Explicitly requested: sie, das, ihn, etc.)
  ['sie', 'she / they / you (formal)'],
  ['das', 'the (neuter) / that'],
  ['der', 'the (masculine)'],
  ['die', 'the (feminine / plural)'],
  ['ihn', 'him (accusative)'],
  ['ihm', 'him (dative)'],
  ['ihr', 'her / their / you all'],
  ['ihnen', 'them / to them'],
  ['mich', 'me (accusative)'],
  ['mir', 'me (dative)'],
  ['dich', 'you (accusative)'],
  ['dir', 'you (dative)'],
  ['uns', 'us'],
  ['euch', 'you all'],
  ['ich', 'I'],
  ['du', 'you (informal)'],
  ['er', 'he'],
  ['es', 'it'],
  ['wir', 'we'],
  ['man', 'one / people / you'],

  // High-frequency Verbs & Modals (Explicitly requested: kann, etc.)
  ['kann', 'can / is able to'],
  ['können', 'can / to be able to'],
  ['konnte', 'could / was able to'],
  ['muss', 'must / has to'],
  ['müssen', 'must / to have to'],
  ['musste', 'had to'],
  ['will', 'wants to'],
  ['wollen', 'to want'],
  ['soll', 'should / is supposed to'],
  ['sollen', 'should / to be supposed to'],
  ['darf', 'may / is allowed to'],
  ['dürfen', 'may / to be allowed to'],
  ['ist', 'is'],
  ['sind', 'are'],
  ['war', 'was'],
  ['waren', 'were'],
  ['wird', 'becomes / will'],
  ['werden', 'to become / will'],
  ['wurde', 'became / was'],
  ['hat', 'has'],
  ['haben', 'to have'],
  ['hatte', 'had'],
  ['hatten', 'had'],
  ['gibt', 'gives / there is'],
  ['geben', 'to give'],
  ['geht', 'goes / works'],
  ['gehen', 'to go / walk'],
  ['ging', 'went'],
  ['kommt', 'comes'],
  ['kommen', 'to come'],
  ['kam', 'came'],
  ['sieht', 'sees'],
  ['sehen', 'to see'],
  ['sah', 'saw'],
  ['macht', 'makes / does'],
  ['machen', 'to make / do'],
  ['machte', 'made / did'],
  ['weiß', 'knows (fact)'],
  ['wissen', 'to know'],
  ['wusste', 'knew'],
  ['kennt', 'knows (person/place)'],
  ['kennen', 'to know'],
  ['steht', 'stands'],
  ['stehen', 'to stand'],
  ['stand', 'stood'],
  ['liegt', 'lies / is located'],
  ['liegen', 'to lie / be situated'],
  ['lag', 'lay'],
  ['sitzt', 'sits'],
  ['sitzen', 'to sit'],
  ['saß', 'sat'],
  ['findet', 'finds'],
  ['finden', 'to find'],
  ['fand', 'found'],
  ['bleibt', 'stays'],
  ['bleiben', 'to stay'],
  ['blieb', 'stayed'],
  ['denkt', 'thinks'],
  ['denken', 'to think'],
  ['dachte', 'thought'],
  ['bringt', 'brings'],
  ['bringen', 'to bring'],
  ['brachte', 'brought'],
  ['sagt', 'says'],
  ['sagen', 'to say'],
  ['sagte', 'said'],
  ['fährt', 'drives / travels'],
  ['fahren', 'to drive / travel'],
  ['fuhr', 'drove'],
  ['hört', 'hears'],
  ['hören', 'to hear'],
  ['hörte', 'heard'],
  ['hilft', 'helps'],
  ['helfen', 'to help'],
  ['half', 'helped'],
  ['nimmt', 'takes'],
  ['nehmen', 'to take'],
  ['nahm', 'took'],
  ['liest', 'reads'],
  ['lesen', 'to read'],
  ['schreibt', 'writes'],
  ['schreiben', 'to write'],
  ['schrieb', 'wrote'],
  ['spricht', 'speaks'],
  ['sprechen', 'to speak'],
  ['sprach', 'spoke'],
  ['drückt', 'presses / pushes'],
  ['drücken', 'to press / push'],

  // High-frequency Nouns (Explicitly requested: ziel, regal, etc.)
  ['ziel', 'goal / target / destination'],
  ['ziele', 'goals / targets'],
  ['regal', 'shelf / bookcase'],
  ['regale', 'shelves'],
  ['alltag', 'everyday life / daily routine'],
  ['leben', 'life / to live'],
  ['zeit', 'time'],
  ['jahr', 'year'],
  ['jahre', 'years'],
  ['tag', 'day'],
  ['tage', 'days'],
  ['woche', 'week'],
  ['wochen', 'weeks'],
  ['monat', 'month'],
  ['monate', 'months'],
  ['mensch', 'human / person'],
  ['menschen', 'people / humans'],
  ['mann', 'man'],
  ['frau', 'woman / Mrs.'],
  ['kind', 'child'],
  ['kinder', 'children'],
  ['freund', 'friend (male)'],
  ['freunde', 'friends'],
  ['freundin', 'friend (female)'],
  ['haus', 'house / home'],
  ['häuser', 'houses'],
  ['stadt', 'city / town'],
  ['städte', 'cities'],
  ['land', 'country / land'],
  ['länder', 'countries'],
  ['arbeit', 'work / job'],
  ['beruf', 'profession / occupation'],
  ['geld', 'money'],
  ['hand', 'hand'],
  ['hände', 'hands'],
  ['auge', 'eye'],
  ['augen', 'eyes'],
  ['kopf', 'head'],
  ['weg', 'way / path'],
  ['wege', 'ways / paths'],
  ['idee', 'idea'],
  ['ideen', 'ideas'],
  ['frage', 'question'],
  ['fragen', 'questions / to ask'],
  ['antwort', 'answer'],
  ['antworten', 'answers / to reply'],
  ['beispiel', 'example'],
  ['beispiele', 'examples'],
  ['problem', 'problem'],
  ['probleme', 'problems'],
  ['wasser', 'water'],
  ['buch', 'book'],
  ['bücher', 'books'],
  ['tisch', 'table'],
  ['stuhl', 'chair'],
  ['zimmer', 'room'],
  ['fenster', 'window'],
  ['tür', 'door'],
  ['auto', 'car'],
  ['straße', 'street'],
  ['zug', 'train'],
  ['taste', 'button / key'],
  ['tasten', 'buttons / keys'],
  ['knopf', 'button / knob'],
  ['autor', 'author'],
  ['autoren', 'authors'],
  ['roman', 'novel'],

  // Adjectives, Adverbs & Particles
  ['gut', 'good / well'],
  ['besser', 'better'],
  ['beste', 'best'],
  ['schlecht', 'bad'],
  ['groß', 'big / large / tall'],
  ['klein', 'small / little'],
  ['neu', 'new'],
  ['alt', 'old'],
  ['schnell', 'fast / quick'],
  ['langsam', 'slow'],
  ['schön', 'beautiful / nice'],
  ['wichtig', 'important'],
  ['einfach', 'simple / easy'],
  ['schwer', 'heavy / difficult'],
  ['richtig', 'correct / right'],
  ['falsch', 'wrong / incorrect'],
  ['klar', 'clear'],
  ['oft', 'often'],
  ['immer', 'always'],
  ['nie', 'never'],
  ['manchmal', 'sometimes'],
  ['heute', 'today'],
  ['morgen', 'tomorrow / morning'],
  ['gestern', 'yesterday'],
  ['jetzt', 'now'],
  ['hier', 'here'],
  ['dort', 'there'],
  ['da', 'there / here'],
  ['sehr', 'very'],
  ['viel', 'much / a lot'],
  ['viele', 'many'],
  ['wenig', 'little / few'],
  ['mehr', 'more'],
  ['ganz', 'whole / quite'],
  ['wirklich', 'really / truly'],
  ['schon', 'already'],
  ['noch', 'still / yet'],
  ['auch', 'also / too'],
  ['nur', 'only / just'],
  ['nicht', 'not'],
  ['kein', 'no / none'],
  ['keine', 'no / none (fem/pl)'],
  ['keinen', 'no (acc masc)'],
  ['bitte', 'please'],
  ['danke', 'thank you'],
  ['gern', 'gladly'],
  ['gerne', 'gladly'],
  ['zusammen', 'together'],
  ['allein', 'alone'],
  ['vielleicht', 'maybe / perhaps'],
  ['genau', 'exactly'],
  ['überhaupt', 'at all / in general / anyway'],
  ['eigentlich', 'actually / really'],
  ['übrigens', 'by the way'],
  ['deshalb', 'therefore'],
  ['trotzdem', 'nevertheless / anyway'],
  ['außerdem', 'besides / moreover'],
  ['natürlich', 'of course / natural'],
  ['besonders', 'especially'],

  // Prepositions & Connectors
  ['mit', 'with (dative)'],
  ['ohne', 'without (accusative)'],
  ['für', 'for (accusative)'],
  ['gegen', 'against (accusative)'],
  ['durch', 'through (accusative)'],
  ['um', 'around / at (time)'],
  ['von', 'from / of (dative)'],
  ['zu', 'to / at (dative)'],
  ['nach', 'to / after (dative)'],
  ['bei', 'at / with (dative)'],
  ['aus', 'out of / from (dative)'],
  ['seit', 'since (dative)'],
  ['in', 'in / into'],
  ['an', 'at / on'],
  ['auf', 'on / onto'],
  ['über', 'over / about'],
  ['unter', 'under / below'],
  ['vor', 'before / in front of'],
  ['hinter', 'behind'],
  ['neben', 'next to / beside'],
  ['zwischen', 'between'],
  ['und', 'and'],
  ['oder', 'or'],
  ['aber', 'but / however'],
  ['denn', 'because / for'],
  ['weil', 'because'],
  ['wenn', 'if / when'],
  ['dass', 'that (conjunction)'],
  ['ob', 'whether / if'],
  ['als', 'than / when / as'],
  ['wie', 'how / like / as']
]);

// Auto-seed COMMON_WORD_BANK from wordsData
for (const w of wordsData) {
  const bare = w.word.replace(/^(der|die|das)\s+/i, '').toLowerCase();
  if (!COMMON_WORD_BANK.has(bare)) {
    COMMON_WORD_BANK.set(bare, w.translation);
  }
}

export function getWordMeaning(word) {
  if (!word) return null;
  const raw = word.toLowerCase().trim();
  const bare = raw.replace(/^(der|die|das)\s+/i, '');
  const norm = normalizeGerman(bare);

  if (COMMON_WORD_BANK.has(bare)) return COMMON_WORD_BANK.get(bare);
  if (COMMON_WORD_BANK.has(raw)) return COMMON_WORD_BANK.get(raw);
  if (COMMON_WORD_BANK.has(norm)) return COMMON_WORD_BANK.get(norm);

  const found = wordsData.find(w => {
    const b = w.word.replace(/^(der|die|das)\s+/i, '').toLowerCase();
    return b === bare || b === norm || w.word.toLowerCase() === raw;
  });

  return found ? found.translation : null;
}

const VOCAB_MAP = new Map();
for (const w of wordsData) {
  const bare = w.word.replace(/^(der|die|das)\s+/i, '').toLowerCase();
  VOCAB_MAP.set(bare, w);
  VOCAB_MAP.set(w.word.toLowerCase(), w);
  VOCAB_MAP.set(normalizeGerman(bare), w);
}

export function findLocalWord(query) {
  if (!query) return null;
  const q = query.trim().toLowerCase();
  const qBare = q.replace(/^(der|die|das)\s+/i, '');
  const qNorm = normalizeGerman(qBare);

  if (VOCAB_MAP.has(qBare)) return VOCAB_MAP.get(qBare);
  if (VOCAB_MAP.has(q)) return VOCAB_MAP.get(q);
  if (VOCAB_MAP.has(qNorm)) return VOCAB_MAP.get(qNorm);

  return (
    wordsData.find(w => {
      const bare = w.word.replace(/^(der|die|das)\s+/i, '').toLowerCase();
      return bare === qBare || w.word.toLowerCase() === q;
    }) || null
  );
}

export function getSuggestions(query, limit = 8) {
  if (!query || !query.trim()) return [];
  const q = query.trim();
  const results = [];
  const seen = new Set();

  // First priority: words starting with the query (bare or normalized)
  for (const w of wordsData) {
    if (results.length >= limit) break;
    const bare = w.word.replace(/^(der|die|das)\s+/i, '');
    const bareNorm = normalizeGerman(bare);
    const qNorm = normalizeGerman(q);
    if (bare.toLowerCase().startsWith(q.toLowerCase()) || bareNorm.startsWith(qNorm)) {
      if (!seen.has(w.word)) {
        seen.add(w.word);
        results.push({ word: w.word, translation: w.translation });
      }
    }
  }

  // Second priority: words containing the query anywhere
  if (results.length < limit) {
    for (const w of wordsData) {
      if (results.length >= limit) break;
      if (!seen.has(w.word) && wordMatches(w, q)) {
        seen.add(w.word);
        results.push({ word: w.word, translation: w.translation });
      }
    }
  }

  return results;
}

export function searchWords(query, limit = 30) {
  if (!query || !query.trim()) return [];
  const q = query.trim();

  // Rank results: exact start > contains in word > contains in translation
  const startsList = [];
  const containsList = [];
  const transList = [];
  const seen = new Set();

  const qNorm = normalizeGerman(q);

  for (const w of wordsData) {
    const bare = w.word.replace(/^(der|die|das)\s+/i, '');
    const bareNorm = normalizeGerman(bare);

    if (bare.toLowerCase().startsWith(q.toLowerCase()) || bareNorm.startsWith(qNorm)) {
      if (!seen.has(w.word)) {
        seen.add(w.word);
        startsList.push(w);
      }
    } else if (bare.toLowerCase().includes(q.toLowerCase()) || bareNorm.includes(qNorm)) {
      if (!seen.has(w.word)) {
        seen.add(w.word);
        containsList.push(w);
      }
    } else if (wordMatches(w, q)) {
      if (!seen.has(w.word)) {
        seen.add(w.word);
        transList.push(w);
      }
    }
  }

  return [...startsList, ...containsList, ...transList].slice(0, limit);
}

// ─── Psychology & Cognitive Language Learning Tips ─────────────────────────
export const PSYCHOLOGY_TIPS = [
  {
    title: "Der Spacing-Effekt",
    tag: "Gedächtnis",
    icon: "🧠",
    text: "Hermann Ebbinghaus bewies: Das Wiederholen eines Wortes nach 1 Tag, 3 Tagen und 7 Tagen erhöht die Langzeiterinnerung um über 80% gegenüber Pauken an einem Tag."
  },
  {
    title: "Artikel mit Farben verknüpfen",
    tag: "Visualisierung",
    icon: "🎨",
    text: "Stelle dir maskuline Nomen (der) blau, feminine (die) rot/rosa und neutrale (das) grün vor. Unser Gehirn speichert Farbassoziationen 3x schneller als reine Grammatikregeln."
  },
  {
    title: "Die 2-Sekunden-Aussprache-Regel",
    tag: "Phonetik",
    icon: "🗣️",
    text: "Sprich neue Wörter mindestens zweimal laut aus. Das aktiviert das motorische Sprachzentrum (Broca-Areal) und verankert das Wort doppelt im Gehirn."
  },
  {
    title: "Chunking & Wortbausteine",
    tag: "Struktur",
    icon: "🧩",
    text: "Deutsche Wörter sind oft wie Lego gebaut: 'Handschuh' = Hand + Schuh, 'Krankenhaus' = Kranke + Haus. Zerlege lange Komposita in ihre Einzelteile!"
  },
  {
    title: "Der Habit-Loop (Gewohnheitsschleife)",
    tag: "Motivation",
    icon: "🔥",
    text: "Verbinde Deutschlernen mit einer bestehenden Routine: 5 Minuten morgens zum Kaffee. Kleine tägliche Einheiten schlagen seltene lange Sessions jedes Mal."
  },
  {
    title: "Aktives Abrufen schlägt passives Lesen",
    tag: "Lernpsychologie",
    icon: "⚡",
    text: "Decke die englische Übersetzung ab und versuche, die Bedeutung selbst zu erinnern, bevor du nachschaust. Dieser mentale Widerstand erzeugt stärkere synaptische Bahnen."
  }
];

export function getRandomPsychologyTip() {
  return PSYCHOLOGY_TIPS[Math.floor(Math.random() * PSYCHOLOGY_TIPS.length)];
}

// ─── Morphological AI Analysis / Smart Explainer ───────────────────────────
export function getSmartExplainer(wordStr) {
  const bare = wordStr.replace(/^(der|die|das)\s+/i, '').trim();

  // Prefix analysis
  const prefixes = [
    { p: 'über-', meaning: 'Überquerung, Übermaß oder Abstraktion (z.B. überhaupt, überraschen, übersetzen)' },
    { p: 'ver-', meaning: 'Veränderung, Fehler oder Abschluss (z.B. vertrauen, vergessen, verbessern)' },
    { p: 'unter-', meaning: 'Unterordnung, Richtung nach unten oder Stützung (z.B. unterstützen, unternehmen)' },
    { p: 'auf-', meaning: 'Beginn, Öffnung oder Richtung nach oben (z.B. aufstehen, aufpassen)' },
    { p: 'aus-', meaning: 'Bewegung nach außen oder Abschluss (z.B. ausgehen, auswählen)' },
    { p: 'ein-', meaning: 'Bewegung nach innen oder Beginn (z.B. einkaufen, einladen)' },
    { p: 'vor-', meaning: 'zeitlich/räumlich davor oder Planung (z.B. vorbereiten, vorstellen)' },
    { p: 'nach-', meaning: 'Wiederholung, Folgen oder Prüfung (z.B. nachdenken, nachschlagen)' },
    { p: 'mit-', meaning: 'Gemeinsamkeit oder Begleitung (z.B. mitmachen, mitnehmen)' },
    { p: 'ab-', meaning: 'Trennung oder Reduktion (z.B. abhängen, abnehmen)' },
    { p: 'ent-', meaning: 'Beginn oder Wegnahme (z.B. entscheiden, entwickeln, entstehen)' },
    { p: 'be-', meaning: 'Macht ein Verb transitiv, fokussiert auf ein Objekt (z.B. beantworten, beschreiben)' },
    { p: 'zer-', meaning: 'Zerstörung oder Auflösung (z.B. zerstören, zerreißen)' },
    { p: 'un-', meaning: 'Verneinung oder Gegenteil (z.B. unmöglich, unsicher)' },
  ];

  for (const { p, meaning } of prefixes) {
    const rawP = p.replace('-', '');
    if (bare.toLowerCase().startsWith(rawP) && bare.length > rawP.length + 2) {
      return {
        type: 'Präfix-Analyse',
        badge: p,
        note: `Beginnt mit ‚${p}‘: Signaliert ${meaning}.`
      };
    }
  }

  // Suffix analysis for Nouns & Adjectives
  if (bare.endsWith('ung')) {
    return { type: 'Endung-Regel', badge: '-ung', note: "Nomen mit ‚-ung‘ sind im Deutschen immer feminin (die) und bilden den Plural mit ‚-en‘." };
  }
  if (bare.endsWith('keit') || bare.endsWith('heit')) {
    return { type: 'Endung-Regel', badge: '-keit / -heit', note: "Abstrakte Nomen auf ‚-keit‘ oder ‚-heit‘ sind ausnahmslos feminin (die)." };
  }
  if (bare.endsWith('schaft')) {
    return { type: 'Endung-Regel', badge: '-schaft', note: "Nomen mit ‚-schaft‘ beschreiben Beziehungen oder Gruppen und sind immer feminin (die)." };
  }
  if (bare.endsWith('tion') || bare.endsWith('tät')) {
    return { type: 'Endung-Regel', badge: '-tion / -tät', note: "Fremdwörter auf ‚-tion‘ oder ‚-tät‘ sind immer feminin (die)." };
  }
  if (bare.endsWith('chen') || bare.endsWith('lein')) {
    return { type: 'Endung-Regel', badge: 'Diminutiv', note: "Verkleinerungsformen mit ‚-chen‘ oder ‚-lein‘ sind stets neutral (das)." };
  }
  if (bare.endsWith('ment') || bare.endsWith('tum')) {
    return { type: 'Endung-Regel', badge: '-ment / -tum', note: "Nomen auf ‚-ment‘ oder ‚-tum‘ sind fast immer neutral (das)." };
  }
  if (bare.endsWith('lich') || bare.endsWith('ig')) {
    return { type: 'Wortbildung', badge: '-lich / -ig', note: "Typische Adjektiv-Endung: Bildet aus Nomen oder Verben beschreibende Adjektive." };
  }
  if (bare.endsWith('bar')) {
    return { type: 'Wortbildung', badge: '-bar', note: "Die Endung ‚-bar‘ bedeutet ‚kann gemacht werden‘ (wie ‚-able‘ im Englischen, z.B. machbar)." };
  }
  if (bare.endsWith('los')) {
    return { type: 'Wortbildung', badge: '-los', note: "Die Endung ‚-los‘ bedeutet ‚ohne‘ (wie ‚-less‘ im Englischen, z.B. kostenlos)." };
  }

  return null;
}

// ─── Word of the day & categories ──────────────────────────────────────────
export function getWordOfDay() {
  const dayIdx = Math.floor(Date.now() / 86400000) % wordsData.length;
  return wordsData[dayIdx];
}

export function getFeaturedByCategory() {
  const verbs = wordsData
    .filter(w => !/^(der|die|das)\s/i.test(w.word) && (w.word.endsWith('en') || w.word.endsWith('ern') || w.word.endsWith('n')))
    .slice(0, 16);
  const der = wordsData.filter(w => /^der\s/i.test(w.word)).slice(0, 16);
  const die = wordsData.filter(w => /^die\s/i.test(w.word)).slice(0, 16);
  const das = wordsData.filter(w => /^das\s/i.test(w.word)).slice(0, 16);
  return { verbs, der, die, das };
}

// ─── Wiktionary API ────────────────────────────────────────────────────────
const WIKI_API = 'https://en.wiktionary.org/api/rest_v1/page/definition';
const WIKI_TITLE_SEARCH_API = 'https://en.wiktionary.org/w/rest.php/v1/search/title';

/**
 * Live title search via Wiktionary REST v1 (handles ASCII-to-Umlaut like uberhaupt -> überhaupt)
 */
export async function searchWiktionaryTitles(query, limit = 8) {
  const q = (query || '').trim();
  if (q.length < 2) return [];
  const cacheKey = `title_search:${q.toLowerCase()}:${limit}`;
  if (memCache.has(cacheKey)) return memCache.get(cacheKey);

  try {
    const res = await fetch(
      `${WIKI_TITLE_SEARCH_API}?q=${encodeURIComponent(q)}&limit=${limit}`,
      { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return [];
    const json = await res.json();
    const pages = (json.pages || []).map(p => ({
      word: p.title,
      translation: p.description && !p.description.toLowerCase().includes('wiktionary') ? p.description : '',
      isLive: true,
    }));
    memCache.set(cacheKey, pages);
    return pages;
  } catch {
    return [];
  }
}

async function fetchWiktionaryRaw(word, lang = 'de') {
  try {
    const res = await fetch(`${WIKI_API}/${encodeURIComponent(word)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const entries = json[lang];
    if (!entries?.length) return null;

    const definitions = [];
    for (const entry of entries.slice(0, 3)) {
      const defs = (entry.definitions || [])
        .slice(0, 4)
        .map(d => ({
          definition: stripHtml(d.definition),
          examples: (d.parsedExamples || d.examples || [])
            .slice(0, 3)
            .map(e => stripHtml(typeof e === 'string' ? e : e.example || ''))
            .filter(Boolean),
        }))
        .filter(d => d.definition && d.definition.length > 1);
      if (defs.length) definitions.push({ pos: entry.partOfSpeech || '', defs });
    }
    return definitions.length ? definitions : null;
  } catch {
    return null;
  }
}

function generateUmlautCandidates(word) {
  const candidates = new Set([word]);
  const cap = word.charAt(0).toUpperCase() + word.slice(1);
  candidates.add(cap);
  candidates.add(word.toLowerCase());

  // Common ASCII-to-German umlaut/ß substitutions for English keyboards
  const replacements = [
    [/ue/g, 'ü'],
    [/ae/g, 'ä'],
    [/oe/g, 'ö'],
    [/ss/g, 'ß'],
    [/u/g, 'ü'],
    [/a/g, 'ä'],
    [/o/g, 'ö'],
  ];

  for (const base of [word, cap, word.toLowerCase()]) {
    for (const [pattern, char] of replacements) {
      // Replace first occurrence
      const first = base.replace(pattern, char);
      if (first !== base) candidates.add(first);
      // Replace all occurrences
      const all = base.replace(new RegExp(pattern.source, 'g'), char);
      if (all !== base) candidates.add(all);
    }
  }

  return Array.from(candidates).slice(0, 10);
}

async function fetchWiktionary(word, lang = 'de') {
  if (!word) return null;
  const clean = word.trim();
  const candidates = generateUmlautCandidates(clean);

  for (const candidate of candidates) {
    const res = await fetchWiktionaryRaw(candidate, lang);
    if (res) return { definitions: res, matchedWord: candidate };
  }
  return null;
}

// ─── Grammar conjugations, declensions & adjective comparison ────────────────
const IRREGULAR_ADJECTIVES = {
  groß: { comparative: 'größer', superlative: 'am größten' },
  gut: { comparative: 'besser', superlative: 'am besten' },
  viel: { comparative: 'mehr', superlative: 'am meisten' },
  hoch: { comparative: 'höher', superlative: 'am höchsten' },
  nah: { comparative: 'näher', superlative: 'am nächsten' },
  gern: { comparative: 'lieber', superlative: 'am liebsten' },
  alt: { comparative: 'älter', superlative: 'am ältesten' },
  jung: { comparative: 'jünger', superlative: 'am jüngsten' },
  klein: { comparative: 'kleiner', superlative: 'am kleinsten' },
  stark: { comparative: 'stärker', superlative: 'am stärksten' },
  lang: { comparative: 'länger', superlative: 'am längsten' },
  kurz: { comparative: 'kürzer', superlative: 'am kürzesten' },
  warm: { comparative: 'wärmer', superlative: 'am wärmsten' },
  kalt: { comparative: 'kälter', superlative: 'am kältesten' },
};

function buildAdjectiveForms(wordStr) {
  const base = wordStr.replace(/^(der|die|das)\s+/i, '').trim().toLowerCase();
  if (IRREGULAR_ADJECTIVES[base]) {
    return { positive: base, ...IRREGULAR_ADJECTIVES[base] };
  }
  const stem = base.endsWith('e') ? base.slice(0, -1) : base;
  const supSuffix =
    base.endsWith('t') || base.endsWith('d') || base.endsWith('s') || base.endsWith('ß') || base.endsWith('z') || base.endsWith('sch')
      ? 'esten'
      : 'sten';
  return {
    positive: base,
    comparative: `${stem}er`,
    superlative: `am ${base}${supSuffix}`,
  };
}

/** Fetch German noun gender (m/f/n) from Wiktionary REST page source when not in local data */
async function fetchGermanNounGender(word) {
  try {
    const res = await fetch(
      `https://en.wiktionary.org/w/rest.php/v1/page/${encodeURIComponent(word)}`,
      { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(3500) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const src = json.source || '';
    const match = src.match(/\{\{de-noun\|([mfn])/i);
    if (!match) return null;
    const g = match[1].toLowerCase();
    if (g === 'm') return { article: 'der', gender: 'masculine', label: 'Maskulinum' };
    if (g === 'f') return { article: 'die', gender: 'feminine', label: 'Femininum' };
    if (g === 'n') return { article: 'das', gender: 'neuter', label: 'Neutrum' };
    return null;
  } catch {
    return null;
  }
}

function detectGender(wordStr) {
  if (/^der\s/i.test(wordStr)) return { article: 'der', gender: 'masculine', label: 'Maskulinum' };
  if (/^die\s/i.test(wordStr)) return { article: 'die', gender: 'feminine', label: 'Femininum' };
  if (/^das\s/i.test(wordStr)) return { article: 'das', gender: 'neuter', label: 'Neutrum' };
  return null;
}

function buildVerbForms(wordStr) {
  const verb = wordStr.replace(/^(der|die|das)\s+/i, '').trim();
  const stem = verb.endsWith('ern')
    ? verb.slice(0, -3) + 'er'
    : verb.endsWith('eln')
    ? verb.slice(0, -3) + 'el'
    : verb.endsWith('en')
    ? verb.slice(0, -2)
    : verb.endsWith('n')
    ? verb.slice(0, -1)
    : verb;

  const stemE =
    stem.endsWith('t') || stem.endsWith('d') || stem.endsWith('chn') || stem.endsWith('gn')
      ? stem + 'e'
      : stem;

  return {
    infinitive: verb,
    present: {
      ich: stem + 'e',
      du: stemE + 'st',
      'er/sie/es': stemE + 't',
      wir: verb,
      ihr: stemE + 't',
      'Sie/sie': verb,
    },
    simple_past: {
      ich: stem + 'te',
      du: stem + 'test',
      'er/sie/es': stem + 'te',
      wir: stem + 'ten',
      ihr: stem + 'tet',
      'Sie/sie': stem + 'ten',
    },
    partizip2: `ge${stem}t`,
    auxiliary: 'haben',
  };
}

function buildNounForms(wordStr) {
  const genderInfo = detectGender(wordStr);
  if (!genderInfo) return null;
  const noun = wordStr.replace(/^(der|die|das)\s+/i, '').trim();
  const { gender } = genderInfo;

  const pluralBase =
    noun.endsWith('ung') ||
    noun.endsWith('heit') ||
    noun.endsWith('keit') ||
    noun.endsWith('schaft') ||
    noun.endsWith('tion') ||
    noun.endsWith('tät')
      ? noun + 'en'
      : noun.endsWith('nis')
      ? noun + 'se'
      : noun.endsWith('er') || noun.endsWith('el') || noun.endsWith('chen') || noun.endsWith('lein')
      ? noun
      : noun.endsWith('e')
      ? noun + 'n'
      : noun.endsWith('ent') || noun.endsWith('and')
      ? noun + 'en'
      : noun + 'e';

  const arts = {
    masculine: { nom: 'der', acc: 'den', dat: 'dem', gen: 'des' },
    feminine: { nom: 'die', acc: 'die', dat: 'der', gen: 'der' },
    neuter: { nom: 'das', acc: 'das', dat: 'dem', gen: 'des' },
  };
  const a = arts[gender];
  const genSuffix =
    gender === 'masculine' || gender === 'neuter'
      ? noun.endsWith('s') || noun.endsWith('x') || noun.endsWith('z')
        ? 'es'
        : 's'
      : '';

  return {
    genderInfo,
    singular: {
      Nominativ: `${a.nom} ${noun}`,
      Akkusativ: `${a.acc} ${noun}`,
      Dativ: `${a.dat} ${noun}`,
      Genitiv: `${a.gen} ${noun}${genSuffix}`,
    },
    plural: {
      Nominativ: `die ${pluralBase}`,
      Akkusativ: `die ${pluralBase}`,
      Dativ: `den ${pluralBase}n`,
      Genitiv: `der ${pluralBase}`,
    },
  };
}

// ─── Mastery / SRS Confidence Tracking ───────────────────────────────────────
const MASTERY_KEY = 'deutschway_word_mastery_v1';

export function getWordMastery(word) {
  if (!word) return null;
  try {
    const map = JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}');
    return map[word.toLowerCase().trim()] || null;
  } catch {
    return null;
  }
}

export function setWordMastery(word, level) {
  if (!word) return;
  try {
    const map = JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}');
    map[word.toLowerCase().trim()] = { level, updatedAt: Date.now() };
    localStorage.setItem(MASTERY_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

// ─── Secondary Free Corpus API: Tatoeba Bilingual Sentences ──────────────────
async function fetchTatoebaExamples(word) {
  if (!word || word.length < 2) return [];
  try {
    const res = await fetch(
      `https://tatoeba.org/en/api_v0/search?from=deu&to=eng&query=${encodeURIComponent(word)}&sort=relevance`,
      { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(4000) }
    );
    if (!res.ok) return [];
    const json = await res.json();
    const results = json?.results || [];
    const pairs = [];
    for (const item of results) {
      if (pairs.length >= 4) break;
      const german = stripHtml(item.text || '');
      const engObj = item.translations?.flat()?.find(t => t.lang === 'eng' && t.text);
      const english = engObj ? stripHtml(engObj.text) : null;
      if (german && english && german.length > 6 && german.length < 160) {
        pairs.push({ german, english, source: 'Tatoeba' });
      }
    }
    return pairs;
  } catch {
    return [];
  }
}

// ─── Free MyMemory API for Bilingual Sentence Translation ─────────────────────
async function translateSentence(deText) {
  if (!deText || deText.length < 5) return null;
  const cacheKey = `tr_${deText.slice(0, 60)}`;
  const cached = getCached(cacheKey);
  if (cached) return cached;

  try {
    const res = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(deText)}&langpair=de|en`,
      { signal: AbortSignal.timeout(3500) }
    );
    if (!res.ok) return null;
    const json = await res.json();
    const translated = json?.responseData?.translatedText;
    if (translated && translated.toLowerCase() !== deText.toLowerCase()) {
      setCache(cacheKey, translated);
      return translated;
    }
    return null;
  } catch {
    return null;
  }
}

// ─── Main lookupWord (Dual-API + Multi-POS + Lemma Resolution) ────────────────
const POS_LABEL_DE = {
  noun: 'Nomen',
  'proper noun': 'Eigenname',
  verb: 'Verb',
  adjective: 'Adjektiv',
  adverb: 'Adverb',
  pronoun: 'Pronomen',
  determiner: 'Artikel / Pronomen',
  conjunction: 'Konjunktion',
  preposition: 'Präposition',
  particle: 'Partikel',
  interjection: 'Interjektion',
};

export async function lookupWord(query, lang = 'de') {
  const rawQ = (query || '').trim();
  if (!rawQ) return null;

  // 1. Resolve inflected forms (e.g. "größer" -> "groß", "ging" -> "gehen")
  const inflected = resolveInflectedInput(rawQ);
  const effectiveQ = inflected ? inflected.lemma : rawQ;
  const cacheKey = `${lang}:${effectiveQ.toLowerCase()}`;

  if (memCache.has(cacheKey)) {
    const cachedMem = memCache.get(cacheKey);
    return inflected ? { ...cachedMem, lemmaBanner: inflected } : cachedMem;
  }
  const cached = getCached(cacheKey);
  if (cached) {
    memCache.set(cacheKey, cached);
    return inflected ? { ...cached, lemmaBanner: inflected } : cached;
  }

  const local = findLocalWord(effectiveQ);
  const wordStr = local ? local.word : effectiveQ;
  const bareWord = wordStr.replace(/^(der|die|das)\s+/i, '').trim();
  const localGender = detectGender(wordStr);

  // 2. Parallel Dual-API Fetch (Wiktionary + Tatoeba) via Promise.allSettled
  const [wiktSettled, tatoebaSettled] = await Promise.allSettled([
    fetchWiktionary(bareWord, lang),
    fetchTatoebaExamples(bareWord),
  ]);

  const wiktRes = wiktSettled.status === 'fulfilled' ? wiktSettled.value : null;
  const wiktDefs = wiktRes?.definitions || null;
  const matchedWiktWord = wiktRes?.matchedWord || null;
  const tatoebaPairs = tatoebaSettled.status === 'fulfilled' ? tatoebaSettled.value : [];

  const finalWord = !local && matchedWiktWord ? matchedWiktWord : wordStr;
  const finalBare = finalWord.replace(/^(der|die|das)\s+/i, '').trim();

  // 3. Collect Wiktionary examples & translate fallback if Tatoeba returned < 2
  const wiktRawExamples = [];
  if (wiktDefs) {
    for (const group of wiktDefs) {
      for (const def of group.defs) {
        for (const ex of def.examples) {
          const cleanEx = stripHtml(ex);
          const isSingleWord = !cleanEx.includes(' ') || cleanEx.toLowerCase() === finalBare.toLowerCase();
          if (cleanEx && cleanEx.length > 8 && !isSingleWord && !wiktRawExamples.includes(cleanEx)) {
            wiktRawExamples.push(cleanEx);
          }
        }
      }
    }
  }

  let additionalExamples = [...tatoebaPairs];
  if (additionalExamples.length < 3 && wiktRawExamples.length > 0) {
    const needed = wiktRawExamples.slice(0, 3 - additionalExamples.length);
    const translated = await Promise.all(
      needed.map(async (german) => ({
        german,
        english: await translateSentence(german),
      }))
    );
    additionalExamples = [...additionalExamples, ...translated];
  }

  // 4. Determine all Parts of Speech (Multi-POS Tabs)
  const rawPosGroups = wiktDefs && wiktDefs.length > 0 ? wiktDefs : [];
  const hasNounPos = !!localGender || rawPosGroups.some(g => g.pos?.toLowerCase() === 'noun');
  let resolvedGender = localGender;
  if (hasNounPos && !resolvedGender) {
    resolvedGender = await fetchGermanNounGender(finalBare);
  }

  const buildRoleObject = (posRaw, defsForPos) => {
    const posKey = (posRaw || '').toLowerCase();
    const isNoun = posKey === 'noun' || (posKey === '' && !!resolvedGender);
    const isVerb = posKey === 'verb' || (posKey === '' && !isNoun && /(en|ern|eln)$/i.test(finalBare));
    const isAdjective = posKey === 'adjective';
    const isAdverb = posKey === 'adverb';
    const isPronoun = posKey === 'pronoun' || posKey === 'determiner' || !!buildPronounGrammar(finalBare);
    const isConjunction = posKey === 'conjunction';

    const roleDisplayWord =
      isNoun && resolvedGender && !/^(der|die|das)\s/i.test(finalWord)
        ? `${resolvedGender.article} ${finalBare}`
        : finalWord;

    return {
      id: posKey || 'primary',
      posKey,
      label: isNoun && resolvedGender ? `Nomen (${resolvedGender.article})` : POS_LABEL_DE[posKey] || (isVerb ? 'Verb' : 'Wort'),
      badgeLabel: isNoun && resolvedGender ? resolvedGender.label : POS_LABEL_DE[posKey] || (isVerb ? 'Verb' : 'Wort'),
      displayWord: roleDisplayWord,
      genderInfo: isNoun ? resolvedGender : null,
      isNoun,
      isVerb,
      isAdjective,
      isAdverb,
      isPronoun,
      isConjunction,
      definitions: defsForPos,
      nounForms: isNoun && resolvedGender ? buildNounGrammar(roleDisplayWord, resolvedGender) : null,
      verbForms: isVerb ? buildVerbGrammar(finalBare) : null,
      adjectiveForms: isAdjective ? buildAdjectiveGrammar(finalBare) : null,
      pronounGrid: isPronoun ? buildPronounGrammar(finalBare) : null,
      clauseSyntax: getClauseSyntaxRule(finalBare, posKey),
    };
  };

  let posRoles = [];
  if (rawPosGroups.length > 0) {
    const grouped = new Map();
    for (const g of rawPosGroups) {
      const k = (g.pos || 'word').toLowerCase();
      if (!grouped.has(k)) grouped.set(k, []);
      grouped.get(k).push(g);
    }
    for (const [k, groups] of grouped.entries()) {
      posRoles.push(buildRoleObject(k, groups));
    }
  } else {
    const inferredPos = localGender
      ? 'noun'
      : buildPronounGrammar(finalBare)
      ? 'pronoun'
      : getClauseSyntaxRule(finalBare, '')
      ? 'adverb'
      : /(en|ern|eln)$/i.test(finalBare)
      ? 'verb'
      : 'word';
    posRoles.push(buildRoleObject(inferredPos, []));
  }

  const primaryRole = posRoles[0];
  const smartExplainer = getSmartExplainer(finalWord);
  const wiktSummary = wiktDefs?.[0]?.defs?.[0]?.definition || null;

  const result = {
    word: primaryRole.displayWord,
    bareWord: finalBare,
    translation: local?.translation || wiktSummary || null,
    genderInfo: primaryRole.genderInfo,
    posLabel: primaryRole.badgeLabel,
    isNoun: primaryRole.isNoun,
    isVerb: primaryRole.isVerb,
    isAdjective: primaryRole.isAdjective,
    isAdverb: primaryRole.isAdverb,
    example: local?.example ? stripHtml(local.example) : null,
    exampleTranslation: local?.exampleTranslation ? stripHtml(local.exampleTranslation) : null,
    grammarNote: local?.grammarNote || null,
    synonyms: local?.synonyms || [],
    verbForms: primaryRole.verbForms,
    nounForms: primaryRole.nounForms,
    adjectiveForms: primaryRole.adjectiveForms,
    definitions: wiktDefs || [],
    additionalExamples,
    smartExplainer,
    posRoles,
    sourceLang: lang,
  };

  memCache.set(cacheKey, result);
  setCache(cacheKey, result);
  return inflected ? { ...result, lemmaBanner: inflected } : result;
}
