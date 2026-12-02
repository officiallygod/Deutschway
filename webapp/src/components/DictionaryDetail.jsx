import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ChevronRight, BookOpen, Lightbulb, CheckCircle2, Info
} from 'lucide-react';
import AudioButtonWithSlider from './AudioButtonWithSlider';
import { getWordMastery, setWordMastery } from '../services/dictionaryService';
import NounCard from './dictionary/NounCard';
import AdjectiveMatrix from './dictionary/AdjectiveMatrix';
import VerbConjugator from './dictionary/VerbConjugator';
import PronounGrid from './dictionary/PronounGrid';
import ClauseSyntaxBanner from './dictionary/ClauseSyntaxBanner';
import ExampleSentenceList from './dictionary/ExampleSentenceList';

// ─── Shimmer Loading Skeleton ────────────────────────────────────────────────
const Shimmer = ({ className = '' }) => (
  <div className={`animate-pulse rounded-2xl bg-black/5 dark:bg-white/5 ${className}`} />
);

const LoadingSkeleton = ({ onBack }) => (
  <div className="flex flex-col gap-5 w-full">
    <div className="flex items-center gap-3">
      <button onClick={onBack} className="icon-btn w-10 h-10 shadow-sm" aria-label="Zurück">
        <ArrowLeft size={18} />
      </button>
      <Shimmer className="h-4 w-40 rounded-lg" />
    </div>
    <div className="glass rounded-3xl p-6 sm:p-8 flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <Shimmer className="h-7 w-24 rounded-xl" />
        <Shimmer className="h-10 w-10 rounded-full" />
      </div>
      <div className="flex flex-col items-center gap-3 py-6">
        <Shimmer className="h-12 sm:h-16 w-3/4 max-w-xs rounded-2xl" />
        <Shimmer className="h-5 w-40 rounded-lg" />
      </div>
      <div className="border-t border-black/5 dark:border-white/5 pt-5 flex flex-col gap-3">
        <Shimmer className="h-4 w-full rounded-lg" />
        <Shimmer className="h-4 w-5/6 rounded-lg" />
      </div>
    </div>
    <Shimmer className="h-48 w-full rounded-3xl" />
  </div>
);

// ─── Gender Badge ─────────────────────────────────────────────────────────────
const GENDER_BADGE = {
  masculine: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700/30',
  feminine:  'bg-pink-100 dark:bg-pink-900/40 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-700/30',
  neuter:    'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700/30',
};

const GenderTag = ({ genderInfo }) => {
  if (!genderInfo) return null;
  const cls = GENDER_BADGE[genderInfo.gender] || 'bg-black/5 dark:bg-white/5 text-foreground/50';
  return (
    <span className={`inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold tracking-wider uppercase border ${cls}`}>
      {genderInfo.label}
    </span>
  );
};

// ─── Section Card Wrapper ─────────────────────────────────────────────────────
const Section = ({ icon: Icon, title, children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.25, ease: 'easeOut' }}
    className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
  >
    <div className="flex items-center gap-2.5 px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
      {Icon && <Icon size={16} className="text-primary" />}
      <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">{title}</h3>
    </div>
    <div className="px-6 py-5">{children}</div>
  </motion.div>
);

// ─── Adjective Agreement Helper for Nouns ─────────────────────────────────────
function getAdjectiveExamples(gender, bareWord) {
  if (!gender || !bareWord) return null;
  if (gender === 'masculine') {
    return [
      { label: 'Bestimmt (der)', phrase: `der große ${bareWord}` },
      { label: 'Unbestimmt (ein)', phrase: `ein großer ${bareWord}`, note: 'nicht „ein großes“' },
      { label: 'Ohne Artikel', phrase: `großer ${bareWord}` },
    ];
  }
  if (gender === 'feminine') {
    return [
      { label: 'Bestimmt (die)', phrase: `die große ${bareWord}` },
      { label: 'Unbestimmt (eine)', phrase: `eine große ${bareWord}` },
      { label: 'Ohne Artikel', phrase: `große ${bareWord}` },
    ];
  }
  if (gender === 'neuter') {
    return [
      { label: 'Bestimmt (das)', phrase: `das große ${bareWord}` },
      { label: 'Unbestimmt (ein)', phrase: `ein großes ${bareWord}`, note: 'nicht „ein großer“' },
      { label: 'Ohne Artikel', phrase: `großes ${bareWord}` },
    ];
  }
  return null;
}

// ─── Left-Column Grammar & Morphology Card ────────────────────────────────────
const GrammarSection = ({ grammarNote, smartExplainer, genderInfo, bareWord, delay = 0.08 }) => {
  const cleanNote =
    grammarNote && !grammarNote.toLowerCase().includes('memorize the article along with the noun')
      ? grammarNote
      : null;
  const adjRows = genderInfo ? getAdjectiveExamples(genderInfo.gender, bareWord) : null;

  if (!cleanNote && !smartExplainer && !adjRows) return null;

  return (
    <Section icon={Lightbulb} title={adjRows ? 'Adjektiv-Endungen & Wortbildung' : 'Wortbildung & Tipps'} delay={delay}>
      <div className="flex flex-col gap-3.5">
        {adjRows && (
          <div className="flex flex-col divide-y divide-black/[0.04] dark:divide-white/[0.04]">
            {adjRows.map((r) => (
              <div key={r.label} className="flex items-center justify-between py-2 first:pt-0 last:pb-0 gap-2">
                <span className="text-xs font-semibold text-foreground/50">{r.label}</span>
                <div className="text-right">
                  <span className="text-sm font-bold text-foreground">{r.phrase}</span>
                  {r.note && (
                    <span className="block text-[10px] font-medium text-foreground/45">{r.note}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        {cleanNote && (
          <p className="text-sm text-foreground/80 leading-relaxed font-medium">
            {cleanNote}
          </p>
        )}
        {smartExplainer && (
          <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
            <span className="px-2.5 py-1 rounded-xl bg-primary/10 text-primary font-extrabold text-xs flex-shrink-0">
              {smartExplainer.badge}
            </span>
            <p className="text-xs sm:text-sm text-foreground/75 leading-relaxed font-medium">
              {smartExplainer.note}
            </p>
          </div>
        )}
      </div>
    </Section>
  );
};

// ─── Main DictionaryDetail Component ──────────────────────────────────────────
const DictionaryDetail = ({ wordData, onBack, onHome, onSelectWord }) => {
  const [mastery, setMastery] = useState(null);
  const [activeRoleIdx, setActiveRoleIdx] = useState(0);

  useEffect(() => {
    setActiveRoleIdx(0);
    if (wordData && !wordData.loading && wordData.bareWord) {
      setMastery(getWordMastery(wordData.bareWord)?.level || null);
    } else {
      setMastery(null);
    }
  }, [wordData]);

  if (!wordData || wordData.loading) {
    return <LoadingSkeleton onBack={onBack} />;
  }

  const {
    word,
    bareWord,
    translation,
    example,
    exampleTranslation,
    grammarNote,
    synonyms,
    definitions,
    additionalExamples,
    smartExplainer,
    posRoles,
    lemmaBanner,
  } = wordData;

  const roles = posRoles && posRoles.length > 0 ? posRoles : null;
  const activeRole = roles ? roles[activeRoleIdx] || roles[0] : null;

  const displayWord = activeRole ? activeRole.displayWord : word;
  const activeGender = activeRole ? activeRole.genderInfo : wordData.genderInfo;
  const activePosLabel = activeRole ? activeRole.badgeLabel : wordData.posLabel;
  const activeNounForms = activeRole ? activeRole.nounForms : wordData.nounForms;
  const activeVerbForms = activeRole ? activeRole.verbForms : wordData.verbForms;
  const activeAdjForms = activeRole ? activeRole.adjectiveForms : wordData.adjectiveForms;
  const activePronounGrid = activeRole ? activeRole.pronounGrid : null;
  const activeClauseSyntax = activeRole ? activeRole.clauseSyntax : null;
  const activeDefinitions = activeRole && activeRole.definitions?.length ? activeRole.definitions : definitions;

  const hasAnyGrammar =
    activeNounForms || activeVerbForms || activeAdjForms || activePronounGrid || activeClauseSyntax;
  const hasExamples = example || (additionalExamples && additionalExamples.length > 0);

  return (
    <div className="flex flex-col gap-5 w-full pb-10">
      {/* ── Breadcrumb Navigation ── */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            className="icon-btn flex-shrink-0 w-10 h-10 shadow-sm cursor-pointer"
            aria-label="Zurück"
            title="Zurück"
          >
            <ArrowLeft size={18} />
          </motion.button>

          <button
            onClick={onHome || onBack}
            className="text-sm font-semibold text-foreground/60 hover:text-foreground transition-colors cursor-pointer"
          >
            Wörterbuch
          </button>

          <ChevronRight size={14} className="text-foreground/30 flex-shrink-0" />
          <span className="text-sm font-bold text-foreground truncate">{bareWord || word}</span>
        </div>

        {/* Multi-POS Interactive Role Tabs */}
        {roles && roles.length > 1 && (
          <div className="flex items-center gap-1.5 p-1 rounded-2xl glass border border-white/20 dark:border-white/10">
            {roles.map((r, idx) => (
              <button
                key={`${r.id}-${idx}`}
                onClick={() => setActiveRoleIdx(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeRoleIdx === idx
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-foreground/60 hover:text-foreground'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Inflected Lemma Resolution Banner ── */}
      {lemmaBanner && (
        <div className="glass rounded-2xl px-4 py-3 border border-primary/20 bg-primary/5 flex items-center gap-2.5 text-xs sm:text-sm font-medium text-foreground/80">
          <Info size={16} className="text-primary flex-shrink-0" />
          <span>
            Ergebnisse für Grundform <strong className="text-foreground">{lemmaBanner.lemma}</strong> ({lemmaBanner.formLabel} von <em>{lemmaBanner.matchedForm}</em>)
          </span>
        </div>
      )}

      {/* ── Responsive 2-Column Desktop Grid / 1-Column Mobile Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start w-full">
        {/* Left Column (Desktop): Main Word Hero Card + Grammar & Morphology */}
        <div className="lg:col-span-5 flex flex-col gap-6 lg:sticky lg:top-24">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
            className="glass rounded-3xl overflow-hidden shadow-sm"
          >
            <div className="flex items-center justify-between px-6 sm:px-7 pt-6 pb-2">
              {activeGender ? (
                <GenderTag genderInfo={activeGender} />
              ) : (
                <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-bold tracking-wider uppercase bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-700/30">
                  {activePosLabel || 'Wort'}
                </span>
              )}

              <AudioButtonWithSlider text={`${displayWord}. ${example || ''}`} />
            </div>

            <div className="flex flex-col items-center text-center px-5 sm:px-7 py-5 gap-2">
              <h2
                className="font-black tracking-tight text-foreground leading-tight outline-none border-none select-text break-words max-w-full"
                style={{ fontSize: 'clamp(1.75rem, 3.5vw, 2.75rem)' }}
              >
                {displayWord}
              </h2>
              {translation && (
                <p className="text-foreground/60 font-medium" style={{ fontSize: 'clamp(0.95rem, 1.8vw, 1.15rem)' }}>
                  {translation}
                </p>
              )}
            </div>

            {synonyms && synonyms.length > 0 && (
              <div className="border-t border-black/[0.04] dark:border-white/[0.05] px-6 sm:px-7 py-4 flex flex-wrap gap-2 items-center justify-center">
                <span className="text-xs font-bold text-foreground/40 uppercase tracking-wider">Synonyme:</span>
                {synonyms.map((s) => (
                  <button
                    key={s}
                    onClick={() => onSelectWord && onSelectWord({ word: s, translation: '' })}
                    className="text-xs font-medium px-3 py-1 glass rounded-xl text-foreground/80 hover:text-primary transition-colors cursor-pointer"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Spaced-Repetition Confidence Bar */}
            <div className="border-t border-black/[0.04] dark:border-white/[0.05] px-6 py-3 flex items-center justify-between gap-2 bg-black/[0.015] dark:bg-white/[0.015]">
              <span className="text-[11px] font-bold uppercase tracking-wider text-foreground/40 flex items-center gap-1.5">
                <CheckCircle2 size={13} className={mastery === 'sicher' ? 'text-emerald-500' : 'text-foreground/35'} />
                Lernstatus
              </span>
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'schwer', label: 'Schwer', active: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30' },
                  { id: 'gut', label: 'Gut', active: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
                  { id: 'sicher', label: 'Sicher', active: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setWordMastery(bareWord || word, opt.id);
                      setMastery(opt.id);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                      mastery === opt.id
                        ? opt.active
                        : 'border-transparent text-foreground/50 hover:text-foreground hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Left-Column Grammar & Morphology on Desktop */}
          <div className="hidden lg:block">
            <GrammarSection
              grammarNote={grammarNote}
              smartExplainer={smartExplainer}
              genderInfo={activeGender}
              bareWord={bareWord || word}
              delay={0.06}
            />
          </div>
        </div>

        {/* Right Column: POS-Specific Grammar Cards, Example Sentences, Definitions */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <ExampleSentenceList
            example={example}
            exampleTranslation={exampleTranslation}
            additionalExamples={additionalExamples}
            mainWord={bareWord || word}
            onSelectWord={onSelectWord}
            delay={0.04}
          />

          {/* POS-Specific Interactive Cards */}
          {activeNounForms && <NounCard nounForms={activeNounForms} delay={0.06} />}
          {activeAdjForms && <AdjectiveMatrix adjectiveForms={activeAdjForms} delay={0.06} />}
          {activeVerbForms && <VerbConjugator verbForms={activeVerbForms} delay={0.06} />}
          {activePronounGrid && <PronounGrid pronounGrid={activePronounGrid} delay={0.06} />}
          {activeClauseSyntax && <ClauseSyntaxBanner clauseSyntax={activeClauseSyntax} delay={0.07} />}

          {/* Definitions */}
          {activeDefinitions && activeDefinitions.length > 0 && (
            <Section icon={BookOpen} title="Bedeutungen & Definitionen" delay={0.08}>
              <div className="flex flex-col gap-4">
                {activeDefinitions.map((group, gi) => (
                  <div key={gi} className="flex flex-col gap-2">
                    {group.pos && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-black/[0.04] dark:bg-white/[0.06] text-foreground/60 self-start">
                        {group.pos}
                      </span>
                    )}
                    <ol className="list-decimal list-inside flex flex-col gap-2 pl-0.5">
                      {group.defs.map((def, di) => (
                        <li key={di} className="text-sm sm:text-base text-foreground/85 leading-relaxed font-normal">
                          {def.definition}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
                <p className="text-[11px] text-foreground/35 text-right pt-2 border-t border-black/[0.03] dark:border-white/[0.03]">
                  Quellen: <a href="https://en.wiktionary.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground/50 transition-colors">Wiktionary</a> · <a href="https://tatoeba.org" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-foreground/50 transition-colors">Tatoeba</a>
                </p>
              </div>
            </Section>
          )}

          {/* Fallback when no definitions or examples were found */}
          {(!activeDefinitions || activeDefinitions.length === 0) && !hasExamples && !hasAnyGrammar && (
            <Section icon={BookOpen} title="Wörterbuch-Hinweis" delay={0.08}>
              <p className="text-sm text-foreground/65 leading-relaxed">
                Für „{bareWord || word}“ wurden aktuell keine detaillierten Einträge gefunden. Überprüfe die Schreibweise oder versuche die Grundform des Wortes.
              </p>
            </Section>
          )}

          {/* Grammar & Morphology on Mobile */}
          <div className="block lg:hidden">
            <GrammarSection
              grammarNote={grammarNote}
              smartExplainer={smartExplainer}
              genderInfo={activeGender}
              bareWord={bareWord || word}
              delay={0.1}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DictionaryDetail;
