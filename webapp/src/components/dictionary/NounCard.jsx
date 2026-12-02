import React from 'react';
import { motion } from 'framer-motion';
import { Table, Layers } from 'lucide-react';

const FormTable = ({ rows, data }) => (
  <div className="flex flex-col divide-y divide-black/[0.04] dark:divide-white/[0.04]">
    {rows.map((row) => (
      <div key={row} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0 gap-2">
        <span className="text-xs font-semibold text-foreground/50 w-24 sm:w-28 flex-shrink-0">{row}</span>
        <span className="text-sm font-semibold text-foreground text-right">{data[row]}</span>
      </div>
    ))}
  </div>
);

const NounCard = ({ nounForms, delay = 0.06 }) => {
  if (!nounForms) return null;
  const { singular, plural, isNDeclension, isSingularOnly, isPluralOnly, compoundParts } = nounForms;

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
            Deklination (Alle 4 Fälle)
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {isNDeclension && (
            <span className="px-2 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              N-Deklination
            </span>
          )}
          {isSingularOnly && (
            <span className="px-2 py-0.5 rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider">
              Nur Singular
            </span>
          )}
          {isPluralOnly && (
            <span className="px-2 py-0.5 rounded-lg bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[10px] font-bold uppercase tracking-wider">
              Nur Plural
            </span>
          )}
        </div>
      </div>

      <div className="px-6 py-5 flex flex-col gap-5">
        {compoundParts && compoundParts.length > 0 && (
          <div className="rounded-2xl p-3.5 bg-primary/5 border border-primary/15 flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-primary mr-1">
              <Layers size={13} /> Kompositum:
            </span>
            {compoundParts.map((c, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-foreground/30 font-bold">+</span>}
                <span className="px-2.5 py-1 rounded-xl glass text-xs font-bold text-foreground">
                  {c.part} <span className="text-foreground/50 font-medium">({c.gloss})</span>
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        <div className={`grid grid-cols-1 ${singular && plural ? 'md:grid-cols-2' : ''} gap-6`}>
          {singular && (
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-foreground/40 mb-3">Singular</p>
              <FormTable rows={Object.keys(singular)} data={singular} />
            </div>
          )}
          {plural && (
            <div>
              <p className="text-[11px] font-black uppercase tracking-widest text-foreground/40 mb-3">Plural</p>
              <FormTable rows={Object.keys(plural)} data={plural} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default NounCard;
