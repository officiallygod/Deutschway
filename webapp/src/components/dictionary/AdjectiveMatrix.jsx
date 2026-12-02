import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Table, Sparkles } from 'lucide-react';

const ARTICLE_TABS = [
  { id: 'definite', label: 'Bestimmt (der/die/das)' },
  { id: 'indefinite', label: 'Unbestimmt (ein/eine)' },
  { id: 'zero', label: 'Ohne Artikel' },
];

const CASES = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'];

const AdjectiveMatrix = ({ adjectiveForms, delay = 0.06 }) => {
  const [articleType, setArticleType] = useState('definite');

  if (!adjectiveForms) return null;
  const {
    comparison,
    isNonComparable,
    isIndeclinable,
    matrix,
    predicativeExample,
    attributiveExample,
  } = adjectiveForms;

  const activeGrid = matrix[articleType];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25, ease: 'easeOut' }}
      className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <Table size={16} className="text-primary" />
          <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">
            Steigerung &amp; Deklination
          </h3>
        </div>
        {isIndeclinable && (
          <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase">
            Unveränderlich
          </span>
        )}
      </div>

      <div className="px-6 py-5 flex flex-col gap-6">
        {/* 1. Comparison Forms */}
        {comparison ? (
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">Positiv</p>
              <p className="text-sm sm:text-base font-bold text-foreground">{comparison.positive}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-primary/10 border border-primary/20">
              <div className="flex items-center justify-between gap-1 mb-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-primary">Komparativ</p>
                {comparison.umlautShift && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-primary/15 text-primary">
                    {comparison.umlautShift}
                  </span>
                )}
              </div>
              <p className="text-sm sm:text-base font-black text-foreground">{comparison.comparative}</p>
            </div>
            <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
              <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">Superlativ</p>
              <p className="text-sm sm:text-base font-bold text-foreground">{comparison.superlative}</p>
            </div>
          </div>
        ) : isNonComparable ? (
          <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] text-xs font-medium text-foreground/65">
            Dieses Adjektiv ist absolut und hat keine Steigerungsformen (kein Komparativ/Superlativ).
          </div>
        ) : null}

        {/* 2. Predicative vs. Attributive Usage Note */}
        <div className="rounded-2xl p-3.5 bg-primary/5 border border-primary/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-foreground/80">
            <Sparkles size={14} className="text-primary flex-shrink-0" />
            <span>Nach <em>sein</em> (prädikativ): <strong className="text-foreground">{predicativeExample}</strong></span>
          </div>
          <span className="text-foreground/65 font-medium">
            Vor Nomen (attributiv): <strong className="text-foreground">{attributiveExample}</strong>
          </span>
        </div>

        {/* 3. Interactive 3-Article Declension Matrix */}
        <div>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {ARTICLE_TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setArticleType(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  articleType === t.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-black/[0.03] dark:bg-white/[0.05] text-foreground/65 hover:text-foreground'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-black/[0.06] dark:border-white/[0.08] text-[10px] font-black uppercase tracking-wider text-foreground/45">
                  <th className="py-2 pr-3">Fall</th>
                  <th className="py-2 px-2 text-blue-600 dark:text-blue-400">Maskulin</th>
                  <th className="py-2 px-2 text-pink-600 dark:text-pink-400">Feminin</th>
                  <th className="py-2 px-2 text-emerald-600 dark:text-emerald-400">Neutrum</th>
                  <th className="py-2 pl-2 text-purple-600 dark:text-purple-400">Plural</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.04] dark:divide-white/[0.04]">
                {CASES.map((c) => (
                  <tr key={c}>
                    <td className="py-2.5 pr-3 font-semibold text-foreground/55 text-xs">{c}</td>
                    <td className="py-2.5 px-2 font-bold text-foreground whitespace-nowrap">{activeGrid[c].m}</td>
                    <td className="py-2.5 px-2 font-bold text-foreground whitespace-nowrap">{activeGrid[c].f}</td>
                    <td className="py-2.5 px-2 font-bold text-foreground whitespace-nowrap">{activeGrid[c].n}</td>
                    <td className="py-2.5 pl-2 font-bold text-foreground whitespace-nowrap">{activeGrid[c].pl}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AdjectiveMatrix;
