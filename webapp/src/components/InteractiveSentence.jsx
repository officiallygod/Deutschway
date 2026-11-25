import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { stripHtml, getWordMeaning } from '../services/dictionaryService';

const WordTooltip = ({ word, meaning }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 4, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.95 }}
      transition={{ duration: 0.12, ease: 'easeOut' }}
      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 px-2.5 py-1 rounded-xl glass shadow-xl border border-white/20 dark:border-white/10 text-xs font-semibold text-foreground whitespace-nowrap pointer-events-none backdrop-blur-xl"
    >
      <span className="font-extrabold text-primary mr-1.5">{word}:</span>
      <span className="text-foreground/90 font-medium">{meaning}</span>
      {/* Downward subtle pointer */}
      <div className="absolute top-full left-1/2 -translate-x-1/2 border-[4px] border-solid border-transparent border-t-white/80 dark:border-t-black/60 pointer-events-none" />
    </motion.div>
  );
};

const HoverWord = ({ text, meaning }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span
      className="relative inline-block cursor-help font-medium px-1 py-0.5 my-0.5 rounded-md bg-primary/10 hover:bg-primary/20 text-foreground transition-colors"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => setIsHovered((prev) => !prev)}
    >
      {text}
      <AnimatePresence>
        {isHovered && <WordTooltip word={text} meaning={meaning} />}
      </AnimatePresence>
    </span>
  );
};

/**
 * InteractiveSentence
 * Renders German sentences with:
 * - Clear highlight on the target word being learned
 * - Subtle interactive highlight on any word that has a known translation in our comprehensive word-bank
 * - Instant, lightweight meaning tooltip on hover (no links, no clutter, no API calls)
 */
const InteractiveSentence = ({ text, mainWord }) => {
  const clean = useMemo(() => stripHtml(text || ''), [text]);
  const mainBare = useMemo(
    () => mainWord?.replace(/^(der|die|das)\s+/i, '').trim().toLowerCase() || '',
    [mainWord]
  );

  // Tokenize words and non-words
  const tokens = useMemo(() => {
    const result = [];
    const re = /([A-ZÄÖÜa-zäöüß]+(?:-[A-ZÄÖÜa-zäöüß]+)*)|([^A-ZÄÖÜa-zäöüß]+)/g;
    let m;
    while ((m = re.exec(clean)) !== null) {
      result.push({ text: m[0], isWord: Boolean(m[1]) });
    }
    return result;
  }, [clean]);

  return (
    <span className="leading-relaxed">
      {tokens.map((tok, i) => {
        if (!tok.isWord) return <span key={i}>{tok.text}</span>;

        const lower = tok.text.toLowerCase();

        // Target main word: distinct gold/amber badge
        if (mainBare && lower === mainBare) {
          return (
            <mark
              key={i}
              className="bg-amber-300/40 dark:bg-amber-400/30 text-inherit font-bold rounded-md px-1.5 py-0.5 mx-0.5 not-italic"
            >
              {tok.text}
            </mark>
          );
        }

        // Look up meaning in the comprehensive fast word bank
        const meaning = getWordMeaning(tok.text);
        if (meaning) {
          return <HoverWord key={i} text={tok.text} meaning={meaning} />;
        }

        return <span key={i}>{tok.text}</span>;
      })}
    </span>
  );
};

export default React.memo(InteractiveSentence);
