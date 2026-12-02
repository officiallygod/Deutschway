// ─── Existing Public Exports (Preserved for WordCard & FunFactWidget) ─────────
export const getGenderInfo = (word) => {
  if (!word) return null;
  if (word.startsWith('der ')) return { label: 'Masculine', rule: 'Often ends in -er, -ig, -ling' };
  if (word.startsWith('die ')) return { label: 'Feminine / Plural', rule: 'Often ends in -ung, -keit, -schaft, -tion' };
  if (word.startsWith('das ')) return { label: 'Neuter', rule: 'Often ends in -chen, -lein, -ment' };
  return null;
};

export const FUN_FACTS = [
  "German is the most widely spoken native language in the European Union.",
  "All nouns in German are capitalized!",
  "The longest German word published is 'Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft'.",
  "German has three genders: masculine (der), feminine (die), and neuter (das).",
  "About 60% of English vocabulary shares roots with German."
];

export const getRandomFunFact = () => {
  return FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
};

// ─── 1. Inflected Input / Lemma Resolver ──────────────────────────────────────
const INFLECTED_MAP = {
  // Adjectives
  größer: { lemma: 'groß', formLabel: 'Komparativ' },
  größere: { lemma: 'groß', formLabel: 'Komparativ' },
  größeren: { lemma: 'groß', formLabel: 'Komparativ' },
  größtes: { lemma: 'groß', formLabel: 'Superlativ' },
  größten: { lemma: 'groß', formLabel: 'Superlativ' },
  größte: { lemma: 'groß', formLabel: 'Superlativ' },
  besser: { lemma: 'gut', formLabel: 'Komparativ' },
  besten: { lemma: 'gut', formLabel: 'Superlativ' },
  beste: { lemma: 'gut', formLabel: 'Superlativ' },
  mehr: { lemma: 'viel', formLabel: 'Komparativ' },
  meisten: { lemma: 'viel', formLabel: 'Superlativ' },
  höher: { lemma: 'hoch', formLabel: 'Komparativ' },
  höchsten: { lemma: 'hoch', formLabel: 'Superlativ' },
  lieber: { lemma: 'gern', formLabel: 'Komparativ' },
  liebsten: { lemma: 'gern', formLabel: 'Superlativ' },
  älter: { lemma: 'alt', formLabel: 'Komparativ' },
  ältesten: { lemma: 'alt', formLabel: 'Superlativ' },
  // Verbs (Präteritum & Partizip II)
  ging: { lemma: 'gehen', formLabel: 'Präteritum' },
  gegangen: { lemma: 'gehen', formLabel: 'Partizip II' },
  war: { lemma: 'sein', formLabel: 'Präteritum' },
  gewesen: { lemma: 'sein', formLabel: 'Partizip II' },
  hatte: { lemma: 'haben', formLabel: 'Präteritum' },
  gehabt: { lemma: 'haben', formLabel: 'Partizip II' },
  wurde: { lemma: 'werden', formLabel: 'Präteritum' },
  geworden: { lemma: 'werden', formLabel: 'Partizip II' },
  konnte: { lemma: 'können', formLabel: 'Präteritum' },
  musste: { lemma: 'müssen', formLabel: 'Präteritum' },
  wollte: { lemma: 'wollen', formLabel: 'Präteritum' },
  sah: { lemma: 'sehen', formLabel: 'Präteritum' },
  gesehen: { lemma: 'sehen', formLabel: 'Partizip II' },
  gab: { lemma: 'geben', formLabel: 'Präteritum' },
  gegeben: { lemma: 'geben', formLabel: 'Partizip II' },
  nahm: { lemma: 'nehmen', formLabel: 'Präteritum' },
  genommen: { lemma: 'nehmen', formLabel: 'Partizip II' },
  sprach: { lemma: 'sprechen', formLabel: 'Präteritum' },
  gesprochen: { lemma: 'sprechen', formLabel: 'Partizip II' },
  fuhr: { lemma: 'fahren', formLabel: 'Präteritum' },
  gefahren: { lemma: 'fahren', formLabel: 'Partizip II' },
  schrieb: { lemma: 'schreiben', formLabel: 'Präteritum' },
  geschrieben: { lemma: 'schreiben', formLabel: 'Partizip II' },
  fand: { lemma: 'finden', formLabel: 'Präteritum' },
  gefunden: { lemma: 'finden', formLabel: 'Partizip II' },
  blieb: { lemma: 'bleiben', formLabel: 'Präteritum' },
  geblieben: { lemma: 'bleiben', formLabel: 'Partizip II' },
  kam: { lemma: 'kommen', formLabel: 'Präteritum' },
  gekommen: { lemma: 'kommen', formLabel: 'Partizip II' },
  aß: { lemma: 'essen', formLabel: 'Präteritum' },
  gegessen: { lemma: 'essen', formLabel: 'Partizip II' },
  trank: { lemma: 'trinken', formLabel: 'Präteritum' },
  getrunken: { lemma: 'trinken', formLabel: 'Partizip II' },
  wusste: { lemma: 'wissen', formLabel: 'Präteritum' },
  gewusst: { lemma: 'wissen', formLabel: 'Partizip II' },
};

export function resolveInflectedInput(rawQuery) {
  const clean = (rawQuery || '').trim();
  const lower = clean.toLowerCase().replace(/^am\s+/i, '');
  if (INFLECTED_MAP[lower]) {
    const info = INFLECTED_MAP[lower];
    return {
      lemma: info.lemma,
      matchedForm: clean,
      formLabel: info.formLabel,
    };
  }
  return null;
}

// ─── 2. Noun Grammar Engine (Gender, N-Declension, Compounds, Tantum) ─────────
const N_DECLENSION_NOUNS = new Set([
  'student', 'mensch', 'junge', 'name', 'kollege', 'nachbar', 'präsident',
  'herr', 'kunde', 'autor', 'experte', 'bauer', 'polizist', 'tourist',
  'journalist', 'patient', 'elefant', 'löwe', 'bär', 'affe', 'hase', 'zeuge'
]);

const SINGULAR_ONLY = new Set([
  'milch', 'geld', 'glück', 'hunger', 'durst', 'musik', 'wetter', 'alltag',
  'obst', 'fleisch', 'wasser', 'butter', 'käse', 'schnee', 'regen', 'liebe',
  'ruhe', 'geduld', 'gesundheit', 'verkehr', 'urlaub'
]);

const PLURAL_ONLY = new Set([
  'eltern', 'leute', 'ferien', 'kosten', 'möbel', 'geschwister',
  'lebensmittel', 'finanzen', 'daten', 'zinsen', 'trümmer'
]);

const COMPOUND_PARTS = {
  krankenhaus: [{ part: 'krank', gloss: 'sick' }, { part: 'das Haus', gloss: 'house' }],
  wörterbuch: [{ part: 'Wörter', gloss: 'words' }, { part: 'das Buch', gloss: 'book' }],
  taschenlampe: [{ part: 'die Tasche', gloss: 'pocket' }, { part: 'die Lampe', gloss: 'lamp' }],
  taschenrechner: [{ part: 'die Tasche', gloss: 'pocket' }, { part: 'der Rechner', gloss: 'calculator' }],
  taschentuch: [{ part: 'die Tasche', gloss: 'pocket' }, { part: 'das Tuch', gloss: 'cloth' }],
  taschengeld: [{ part: 'die Tasche', gloss: 'pocket' }, { part: 'das Geld', gloss: 'money' }],
  bahnhof: [{ part: 'die Bahn', gloss: 'train/track' }, { part: 'der Hof', gloss: 'yard' }],
  flughafen: [{ part: 'der Flug', gloss: 'flight' }, { part: 'der Hafen', gloss: 'harbor/port' }],
  hauptstadt: [{ part: 'haupt-', gloss: 'main' }, { part: 'die Stadt', gloss: 'city' }],
  lebensmittel: [{ part: 'das Leben', gloss: 'life' }, { part: 'das Mittel', gloss: 'means' }],
  schreibtisch: [{ part: 'schreiben', gloss: 'to write' }, { part: 'der Tisch', gloss: 'table' }],
  schlafzimmer: [{ part: 'schlafen', gloss: 'to sleep' }, { part: 'das Zimmer', gloss: 'room' }],
  kühlschrank: [{ part: 'kühl', gloss: 'cool' }, { part: 'der Schrank', gloss: 'cabinet' }],
  handschuh: [{ part: 'die Hand', gloss: 'hand' }, { part: 'der Schuh', gloss: 'shoe' }],
  regenschirm: [{ part: 'der Regen', gloss: 'rain' }, { part: 'der Schirm', gloss: 'screen/shield' }],
  geburtstag: [{ part: 'die Geburt', gloss: 'birth' }, { part: 'der Tag', gloss: 'day' }],
  wochenende: [{ part: 'die Woche', gloss: 'week' }, { part: 'das Ende', gloss: 'end' }],
  supermarkt: [{ part: 'super', gloss: 'super' }, { part: 'der Markt', gloss: 'market' }],
};

const KNOWN_COMPOUND_TAILS = [
  ['haus', 'das Haus'], ['buch', 'das Buch'], ['tisch', 'der Tisch'],
  ['stadt', 'die Stadt'], ['zeit', 'die Zeit'], ['tag', 'der Tag'],
  ['geld', 'das Geld'], ['zimmer', 'das Zimmer'], ['schule', 'die Schule'],
  ['arbeit', 'die Arbeit'], ['lampe', 'die Lampe'], ['uhr', 'die Uhr'],
  ['tuch', 'das Tuch'], ['bahn', 'die Bahn'], ['zug', 'der Zug'],
  ['platz', 'der Platz'], ['straße', 'die Straße'], ['karte', 'die Karte'],
];

export function splitCompoundNoun(bareWord) {
  if (!bareWord) return null;
  const lower = bareWord.toLowerCase();
  if (COMPOUND_PARTS[lower]) return COMPOUND_PARTS[lower];
  if (lower.length < 7) return null;

  for (const [tail, tailLabel] of KNOWN_COMPOUND_TAILS) {
    if (lower.endsWith(tail) && lower.length > tail.length + 2) {
      const prefix = bareWord.slice(0, bareWord.length - tail.length);
      return [
        { part: prefix, gloss: 'modifier' },
        { part: tailLabel, gloss: 'base noun' },
      ];
    }
  }
  return null;
}

export function buildNounGrammar(wordStr, genderInfo) {
  if (!genderInfo) return null;
  const noun = wordStr.replace(/^(der|die|das)\s+/i, '').trim();
  const lower = noun.toLowerCase();
  const { gender } = genderInfo;

  const isNDeclension = gender === 'masculine' && N_DECLENSION_NOUNS.has(lower);
  const isSingularOnly = SINGULAR_ONLY.has(lower);
  const isPluralOnly = PLURAL_ONLY.has(lower);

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
      : isNDeclension
      ? noun.endsWith('e') ? noun + 'n' : noun + 'en'
      : noun + 'e';

  const arts = {
    masculine: { nom: 'der', acc: 'den', dat: 'dem', gen: 'des' },
    feminine: { nom: 'die', acc: 'die', dat: 'der', gen: 'der' },
    neuter: { nom: 'das', acc: 'das', dat: 'dem', gen: 'des' },
  };
  const a = arts[gender];

  let singular = null;
  if (!isPluralOnly) {
    if (isNDeclension) {
      const nForm = noun.endsWith('e') ? noun + 'n' : noun + 'en';
      singular = {
        Nominativ: `der ${noun}`,
        Akkusativ: `den ${nForm}`,
        Dativ: `dem ${nForm}`,
        Genitiv: `des ${nForm}`,
      };
    } else {
      const genSuffix =
        gender === 'masculine' || gender === 'neuter'
          ? noun.endsWith('s') || noun.endsWith('x') || noun.endsWith('z')
            ? 'es'
            : 's'
          : '';
      singular = {
        Nominativ: `${a.nom} ${noun}`,
        Akkusativ: `${a.acc} ${noun}`,
        Dativ: `${a.dat} ${noun}`,
        Genitiv: `${a.gen} ${noun}${genSuffix}`,
      };
    }
  }

  let plural = null;
  if (!isSingularOnly) {
    const pBase = isPluralOnly ? noun : pluralBase;
    const datPlural = pBase.endsWith('n') || pBase.endsWith('s') ? pBase : `${pBase}n`;
    plural = {
      Nominativ: `die ${pBase}`,
      Akkusativ: `die ${pBase}`,
      Dativ: `den ${datPlural}`,
      Genitiv: `der ${pBase}`,
    };
  }

  return {
    genderInfo,
    bareWord: noun,
    singular,
    plural,
    isNDeclension,
    isSingularOnly,
    isPluralOnly,
    compoundParts: splitCompoundNoun(noun),
  };
}

// ─── 3. Adjective Grammar Engine (Comparison + 3-Article 4-Case Matrix) ─────
const NON_COMPARABLE_ADJ = new Set([
  'tot', 'schwanger', 'lebendig', 'einzig', 'fertig', 'blind', 'stumm',
  'rosa', 'lila', 'orange', 'beige', 'prima', 'super', 'klasse', 'extra'
]);

const INDECLINABLE_ADJ = new Set(['rosa', 'lila', 'orange', 'beige', 'prima', 'super', 'klasse', 'extra']);

const IRREGULAR_ADJECTIVES = {
  groß: { comparative: 'größer', superlative: 'am größten', attrSup: 'größte', umlautShift: 'o → ö' },
  gut: { comparative: 'besser', superlative: 'am besten', attrSup: 'beste', umlautShift: 'Irregular stem' },
  viel: { comparative: 'mehr', superlative: 'am meisten', attrSup: 'meiste', umlautShift: 'Irregular stem' },
  hoch: { comparative: 'höher', superlative: 'am höchsten', attrSup: 'höchste', umlautShift: 'o → ö (ch → h)' },
  nah: { comparative: 'näher', superlative: 'am nächsten', attrSup: 'nächste', umlautShift: 'a → ä' },
  gern: { comparative: 'lieber', superlative: 'am liebsten', attrSup: 'liebste', umlautShift: 'Irregular stem' },
  alt: { comparative: 'älter', superlative: 'am ältesten', attrSup: 'älteste', umlautShift: 'a → ä' },
  jung: { comparative: 'jünger', superlative: 'am jüngsten', attrSup: 'jüngste', umlautShift: 'u → ü' },
  klein: { comparative: 'kleiner', superlative: 'am kleinsten', attrSup: 'kleinste' },
  stark: { comparative: 'stärker', superlative: 'am stärksten', attrSup: 'stärkste', umlautShift: 'a → ä' },
  lang: { comparative: 'länger', superlative: 'am längsten', attrSup: 'längste', umlautShift: 'a → ä' },
  kurz: { comparative: 'kürzer', superlative: 'am kürzesten', attrSup: 'kürzeste', umlautShift: 'u → ü' },
  warm: { comparative: 'wärmer', superlative: 'am wärmsten', attrSup: 'wärmste', umlautShift: 'a → ä' },
  kalt: { comparative: 'kälter', superlative: 'am kältesten', attrSup: 'kälteste', umlautShift: 'a → ä' },
};

export function buildAdjectiveGrammar(wordStr) {
  const base = wordStr.replace(/^(der|die|das)\s+/i, '').trim().toLowerCase();
  const isNonComparable = NON_COMPARABLE_ADJ.has(base);
  const isIndeclinable = INDECLINABLE_ADJ.has(base);

  let comparison = null;
  if (!isNonComparable) {
    if (IRREGULAR_ADJECTIVES[base]) {
      comparison = { positive: base, ...IRREGULAR_ADJECTIVES[base] };
    } else {
      const stem = base.endsWith('e') ? base.slice(0, -1) : base;
      const supSuffix =
        base.endsWith('t') || base.endsWith('d') || base.endsWith('s') || base.endsWith('ß') || base.endsWith('z') || base.endsWith('sch')
          ? 'esten'
          : 'sten';
      const attrSupSuffix = supSuffix.slice(0, -1); // -este or -ste
      comparison = {
        positive: base,
        comparative: `${stem}er`,
        superlative: `am ${base}${supSuffix}`,
        attrSup: `${base}${attrSupSuffix}`,
      };
    }
  }

  const adjStem = base === 'hoch' ? 'hoh' : base.endsWith('el') ? base.slice(0, -2) + 'l' : base;
  const f = (end) => (isIndeclinable ? base : `${adjStem}${end}`);

  const matrix = {
    definite: {
      Nominativ: { m: `der ${f('e')}`, f: `die ${f('e')}`, n: `das ${f('e')}`, pl: `die ${f('en')}` },
      Akkusativ: { m: `den ${f('en')}`, f: `die ${f('e')}`, n: `das ${f('e')}`, pl: `die ${f('en')}` },
      Dativ:     { m: `dem ${f('en')}`, f: `der ${f('en')}`, n: `dem ${f('en')}`, pl: `den ${f('en')}` },
      Genitiv:   { m: `des ${f('en')}`, f: `der ${f('en')}`, n: `des ${f('en')}`, pl: `der ${f('en')}` },
    },
    indefinite: {
      Nominativ: { m: `ein ${f('er')}`, f: `eine ${f('e')}`, n: `ein ${f('es')}`, pl: `keine ${f('en')}` },
      Akkusativ: { m: `einen ${f('en')}`, f: `eine ${f('e')}`, n: `ein ${f('es')}`, pl: `keine ${f('en')}` },
      Dativ:     { m: `einem ${f('en')}`, f: `einer ${f('en')}`, n: `einem ${f('en')}`, pl: `keinen ${f('en')}` },
      Genitiv:   { m: `eines ${f('en')}`, f: `einer ${f('en')}`, n: `eines ${f('en')}`, pl: `keiner ${f('en')}` },
    },
    zero: {
      Nominativ: { m: f('er'), f: f('e'), n: f('es'), pl: f('e') },
      Akkusativ: { m: f('en'), f: f('e'), n: f('es'), pl: f('e') },
      Dativ:     { m: f('em'), f: f('er'), n: f('em'), pl: f('en') },
      Genitiv:   { m: f('en'), f: f('er'), n: f('en'), pl: f('er') },
    },
  };

  return {
    base,
    isNonComparable,
    isIndeclinable,
    comparison,
    matrix,
    predicativeExample: `Das Haus ist ${base}.`,
    attributiveExample: `ein ${f('es')} Haus`,
  };
}

// ─── 4. Verb Grammar Engine (Prefixes, Auxiliary, Conjugation, Valency) ──────
const SEPARABLE_PREFIXES = ['ab', 'an', 'auf', 'aus', 'bei', 'ein', 'fern', 'fest', 'her', 'hin', 'los', 'mit', 'nach', 'vor', 'weg', 'weiter', 'wieder', 'zu', 'zurück', 'zusammen'];
const INSEPARABLE_PREFIXES = ['be', 'emp', 'ent', 'er', 'ge', 'miss', 'ver', 'zer'];

const SEIN_VERBS = new Set([
  'sein', 'werden', 'bleiben', 'gehen', 'kommen', 'fahren', 'fliegen', 'laufen',
  'fallen', 'steigen', 'sterben', 'passieren', 'aufstehen', 'einschlafen', 'aufwachen',
  'ankommen', 'abfahren', 'ausgehen', 'einsteigen', 'umsteigen'
]);

const VERB_VALENCY = {
  warten: { prep: 'auf + Akkusativ', example: 'Ich warte auf den Bus.' },
  denken: { prep: 'an + Akkusativ', example: 'Ich denke oft an dich.' },
  helfen: { prep: 'Dativ (Objekt)', example: 'Kannst du mir helfen?' },
  danken: { prep: 'für + Akkusativ (Dativ Person)', example: 'Ich danke dir für deine Hilfe.' },
  sprechen: { prep: 'mit + Dativ / über + Akkusativ', example: 'Wir sprechen über das Projekt.' },
  glauben: { prep: 'an + Akkusativ', example: 'Ich glaube an deinen Erfolg.' },
  abhängen: { prep: 'von + Dativ', example: 'Das hängt vom Wetter ab.' },
  freuen: { prep: 'sich auf (Zukunft) / über (Gegenwart) + Akk.', example: 'Ich freue mich auf das Wochenende.' },
  interessieren: { prep: 'sich für + Akkusativ', example: 'Sie interessiert sich für Musik.' },
  suchen: { prep: 'nach + Dativ / Akkusativ', example: 'Ich suche nach einer Lösung.' },
  lernen: { prep: 'Akkusativ (oder für + Akk.)', example: 'Wir lernen Deutsch für den Beruf.' },
};

const IRREGULAR_VERBS = {
  sein: {
    present: { ich: 'bin', du: 'bist', 'er/sie/es': 'ist', wir: 'sind', ihr: 'seid', 'Sie/sie': 'sind' },
    simple_past: { ich: 'war', du: 'warst', 'er/sie/es': 'war', wir: 'waren', ihr: 'wart', 'Sie/sie': 'waren' },
    partizip2: 'gewesen',
    konjunktiv2: 'wäre',
    imperativ: 'Sei! / Seid! / Seien Sie!',
    auxiliary: 'sein',
  },
  haben: {
    present: { ich: 'habe', du: 'hast', 'er/sie/es': 'hat', wir: 'haben', ihr: 'habt', 'Sie/sie': 'haben' },
    simple_past: { ich: 'hatte', du: 'hattest', 'er/sie/es': 'hatte', wir: 'hatten', ihr: 'hattet', 'Sie/sie': 'hatten' },
    partizip2: 'gehabt',
    konjunktiv2: 'hätte',
    imperativ: 'Hab! / Habt! / Haben Sie!',
    auxiliary: 'haben',
  },
  werden: {
    present: { ich: 'werde', du: 'wirst', 'er/sie/es': 'wird', wir: 'werden', ihr: 'werdet', 'Sie/sie': 'werden' },
    simple_past: { ich: 'wurde', du: 'wurdest', 'er/sie/es': 'wurde', wir: 'wurden', ihr: 'wurdet', 'Sie/sie': 'wurden' },
    partizip2: 'geworden',
    konjunktiv2: 'würde',
    imperativ: 'Werde! / Werdet! / Werden Sie!',
    auxiliary: 'sein',
  },
  gehen: {
    present: { ich: 'gehe', du: 'gehst', 'er/sie/es': 'geht', wir: 'gehen', ihr: 'geht', 'Sie/sie': 'gehen' },
    simple_past: { ich: 'ging', du: 'gingst', 'er/sie/es': 'ging', wir: 'gingen', ihr: 'gingt', 'Sie/sie': 'gingen' },
    partizip2: 'gegangen',
    konjunktiv2: 'ginge',
    imperativ: 'Geh! / Geht! / Gehen Sie!',
    auxiliary: 'sein',
  },
  essen: {
    present: { ich: 'esse', du: 'isst', 'er/sie/es': 'isst', wir: 'essen', ihr: 'esst', 'Sie/sie': 'essen' },
    simple_past: { ich: 'aß', du: 'aßt', 'er/sie/es': 'aß', wir: 'aßen', ihr: 'aßt', 'Sie/sie': 'aßen' },
    partizip2: 'gegessen',
    konjunktiv2: 'äße',
    imperativ: 'Iss! / Esst! / Essen Sie!',
    stemShift: 'e → i',
    auxiliary: 'haben',
  },
  sehen: {
    present: { ich: 'sehe', du: 'siehst', 'er/sie/es': 'sieht', wir: 'sehen', ihr: 'seht', 'Sie/sie': 'sehen' },
    simple_past: { ich: 'sah', du: 'sahst', 'er/sie/es': 'sah', wir: 'sahen', ihr: 'saht', 'Sie/sie': 'sahen' },
    partizip2: 'gesehen',
    konjunktiv2: 'sähe',
    imperativ: 'Sieh! / Seht! / Sehen Sie!',
    stemShift: 'e → ie',
    auxiliary: 'haben',
  },
  geben: {
    present: { ich: 'gebe', du: 'gibst', 'er/sie/es': 'gibt', wir: 'geben', ihr: 'gebt', 'Sie/sie': 'geben' },
    simple_past: { ich: 'gab', du: 'gabst', 'er/sie/es': 'gab', wir: 'gaben', ihr: 'gabt', 'Sie/sie': 'gaben' },
    partizip2: 'gegeben',
    konjunktiv2: 'gäbe',
    imperativ: 'Gib! / Gebt! / Geben Sie!',
    stemShift: 'e → i',
    auxiliary: 'haben',
  },
  fahren: {
    present: { ich: 'fahre', du: 'fährst', 'er/sie/es': 'fährt', wir: 'fahren', ihr: 'fahrt', 'Sie/sie': 'fahren' },
    simple_past: { ich: 'fuhr', du: 'fuhrst', 'er/sie/es': 'fuhr', wir: 'fuhren', ihr: 'fuhrt', 'Sie/sie': 'fuhren' },
    partizip2: 'gefahren',
    konjunktiv2: 'führe',
    imperativ: 'Fahr! / Fahrt! / Fahren Sie!',
    stemShift: 'a → ä',
    auxiliary: 'sein',
  },
};

export function buildVerbGrammar(wordStr) {
  const verb = wordStr.replace(/^(der|die|das)\s+/i, '').trim().toLowerCase();

  let prefixType = null;
  let splitForm = verb;
  let detectedPrefix = null;

  for (const p of SEPARABLE_PREFIXES) {
    if (verb.startsWith(p) && verb.length > p.length + 3) {
      prefixType = 'separable';
      detectedPrefix = p;
      splitForm = `${p}|${verb.slice(p.length)}`;
      break;
    }
  }
  if (!prefixType) {
    for (const p of INSEPARABLE_PREFIXES) {
      if (verb.startsWith(p) && verb.length > p.length + 3) {
        prefixType = 'inseparable';
        detectedPrefix = p;
        break;
      }
    }
  }

  const valency = VERB_VALENCY[verb] || null;

  if (IRREGULAR_VERBS[verb]) {
    const irr = IRREGULAR_VERBS[verb];
    const perfAux = irr.auxiliary === 'sein' ? 'ist' : 'hat';
    return {
      infinitive: verb,
      splitForm,
      prefixType,
      detectedPrefix,
      valency,
      ...irr,
      perfekt: `${perfAux} ${irr.partizip2}`,
    };
  }

  const baseVerb = prefixType === 'separable' ? verb.slice(detectedPrefix.length) : verb;
  const stem = baseVerb.endsWith('ern')
    ? baseVerb.slice(0, -3) + 'er'
    : baseVerb.endsWith('eln')
    ? baseVerb.slice(0, -3) + 'el'
    : baseVerb.endsWith('en')
    ? baseVerb.slice(0, -2)
    : baseVerb.endsWith('n')
    ? baseVerb.slice(0, -1)
    : baseVerb;

  const stemE =
    stem.endsWith('t') || stem.endsWith('d') || stem.endsWith('chn') || stem.endsWith('gn')
      ? stem + 'e'
      : stem;

  const sepTail = prefixType === 'separable' ? ` ${detectedPrefix}` : '';
  const pfx = prefixType === 'separable' ? detectedPrefix : '';
  const fullStem = `${pfx}${stem}`;
  const fullStemE = `${pfx}${stemE}`;

  const partizip2 =
    prefixType === 'separable'
      ? `${detectedPrefix}ge${stem}t`
      : prefixType === 'inseparable' || verb.endsWith('ieren')
      ? `${fullStem}t`
      : `ge${stem}t`;

  const auxiliary = SEIN_VERBS.has(verb) ? 'sein' : 'haben';
  const perfAux = auxiliary === 'sein' ? 'ist' : 'hat';

  return {
    infinitive: verb,
    splitForm,
    prefixType,
    detectedPrefix,
    valency,
    present: {
      ich: `${stem}e${sepTail}`,
      du: `${stemE}st${sepTail}`,
      'er/sie/es': `${stemE}t${sepTail}`,
      wir: prefixType === 'separable' ? `${baseVerb}${sepTail}` : verb,
      ihr: `${stemE}t${sepTail}`,
      'Sie/sie': prefixType === 'separable' ? `${baseVerb}${sepTail}` : verb,
    },
    simple_past: {
      ich: `${stem}te${sepTail}`,
      du: `${stem}test${sepTail}`,
      'er/sie/es': `${stem}te${sepTail}`,
      wir: `${stem}ten${sepTail}`,
      ihr: `${stem}tet${sepTail}`,
      'Sie/sie': `${stem}ten${sepTail}`,
    },
    partizip2,
    perfekt: `${perfAux} ${partizip2}`,
    konjunktiv2: `würde ${verb}`,
    imperativ: `${stem}e${sepTail}! / ${stemE}t${sepTail}!`,
    auxiliary,
  };
}

// ─── 5. Pronoun & Determiner 4x4 Grid ────────────────────────────────────────
const PRONOUN_GRIDS = {
  dieser: {
    title: 'Demonstrativpronomen: dieser / diese / dieses',
    rows: {
      Nominativ: { m: 'dieser', f: 'diese', n: 'dieses', pl: 'diese' },
      Akkusativ: { m: 'diesen', f: 'diese', n: 'dieses', pl: 'diese' },
      Dativ:     { m: 'diesem', f: 'dieser', n: 'diesem', pl: 'diesen' },
      Genitiv:   { m: 'dieses', f: 'dieser', n: 'dieses', pl: 'dieser' },
    },
  },
  jeder: {
    title: 'Indefinitpronomen: jeder / jede / jedes',
    rows: {
      Nominativ: { m: 'jeder', f: 'jede', n: 'jedes', pl: 'alle' },
      Akkusativ: { m: 'jeden', f: 'jede', n: 'jedes', pl: 'alle' },
      Dativ:     { m: 'jedem', f: 'jeder', n: 'jedem', pl: 'allen' },
      Genitiv:   { m: 'jedes', f: 'jeder', n: 'jedes', pl: 'aller' },
    },
  },
  mein: {
    title: 'Possessivartikel: mein / meine',
    rows: {
      Nominativ: { m: 'mein', f: 'meine', n: 'mein', pl: 'meine' },
      Akkusativ: { m: 'meinen', f: 'meine', n: 'mein', pl: 'meine' },
      Dativ:     { m: 'meinem', f: 'meiner', n: 'meinem', pl: 'meinen' },
      Genitiv:   { m: 'meines', f: 'meiner', n: 'meines', pl: 'meiner' },
    },
  },
  kein: {
    title: 'Negationsartikel: kein / keine',
    rows: {
      Nominativ: { m: 'kein', f: 'keine', n: 'kein', pl: 'keine' },
      Akkusativ: { m: 'keinen', f: 'keine', n: 'kein', pl: 'keine' },
      Dativ:     { m: 'keinem', f: 'keiner', n: 'keinem', pl: 'keinen' },
      Genitiv:   { m: 'keines', f: 'keiner', n: 'keines', pl: 'keiner' },
    },
  },
};

export function buildPronounGrammar(wordStr) {
  const lower = (wordStr || '').trim().toLowerCase();
  if (PRONOUN_GRIDS[lower]) return PRONOUN_GRIDS[lower];
  if (['diese', 'dieses', 'diesen', 'diesem'].includes(lower)) return PRONOUN_GRIDS.dieser;
  if (['jede', 'jedes', 'jeden', 'jedem'].includes(lower)) return PRONOUN_GRIDS.jeder;
  if (['meine', 'meinen', 'meinem', 'meiner'].includes(lower)) return PRONOUN_GRIDS.mein;
  if (['keine', 'keinen', 'keinem', 'keiner'].includes(lower)) return PRONOUN_GRIDS.kein;
  return null;
}

// ─── 6. Clause Syntax & Word Order Rules (Adverbs & Conjunctions) ─────────────
const POS_0_CONJUNCTIONS = new Set(['und', 'oder', 'aber', 'denn', 'sondern']);
const SUBORDINATING_CONJUNCTIONS = new Set([
  'weil', 'dass', 'obwohl', 'wenn', 'als', 'ob', 'während', 'bevor',
  'nachdem', 'damit', 'falls', 'seitdem', 'sobald', 'solange', 'da'
]);
const POS_1_ADVERBS = new Set([
  'deshalb', 'trotzdem', 'außerdem', 'danach', 'allerdings', 'jedoch',
  'deswegen', 'darum', 'sonst', 'überhaupt', 'eigentlich', 'übrigens',
  'vielleicht', 'meistens', 'heute', 'morgen', 'gestern', 'oft', 'immer'
]);

export function getClauseSyntaxRule(wordStr, pos) {
  const lower = (wordStr || '').trim().toLowerCase();

  if (POS_0_CONJUNCTIONS.has(lower)) {
    return {
      positionType: 'Position 0 (Hauptsatz)',
      badge: 'ADUSO · Pos. 0',
      color: 'emerald',
      rule: 'Koordinierende Konjunktion: Belegt Position 0 und verändert die Wortstellung nicht. Das konjugierte Verb bleibt auf Position 2.',
      slots: ['Pos. 0: ' + lower, 'Pos. 1: Subjekt', 'Pos. 2: Verb'],
      example: `Ich bleibe zu Hause, ${lower} ich bin müde.`,
    };
  }

  if (SUBORDINATING_CONJUNCTIONS.has(lower)) {
    return {
      positionType: 'Nebensatz (Verb am Ende)',
      badge: 'Subjunktion · Verb-Ende',
      color: 'rose',
      rule: `Subordinierende Konjunktion: Leitet einen Nebensatz ein und schickt das konjugierte Verb ganz ans Ende des Satzes.`,
      slots: [lower, 'Subjekt', '...', 'Verb (Ende)'],
      example: `Ich lerne Deutsch, ${lower} ich in Berlin arbeiten möchte.`,
    };
  }

  if (POS_1_ADVERBS.has(lower) || pos === 'adverb' || pos === 'conjunction') {
    return {
      positionType: 'Position 1 (Inversion)',
      badge: 'Konjunktionaladverb · Pos. 1',
      color: 'blue',
      rule: 'Steht das Adverb auf Position 1, folgt das konjugierte Verb direkt auf Position 2 (Inversion: Verb vor Subjekt).',
      slots: ['Pos. 1: ' + lower, 'Pos. 2: Verb', 'Pos. 3: Subjekt'],
      example: `${lower.charAt(0).toUpperCase() + lower.slice(1)} habe ich heute viel Zeit.`,
    };
  }

  return null;
}
