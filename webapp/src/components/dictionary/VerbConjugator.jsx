import React from 'react';
import { motion } from 'framer-motion';
import { Table, ArrowRightLeft } from 'lucide-react';

const FormTable = ({ rows, data }) => (
  <div className="flex flex-col divide-y divide-black/[0.04] dark:divide-white/[0.04]">
    {rows.map((row) => (
      <div key={row} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
        <span className="text-xs font-semibold text-foreground/50 w-24 sm:w-28 flex-shrink-0">{row}</span>
        <span className="text-sm font-semibold text-foreground text-right">{data[row] || '—'}</span>
      </div>
    ))}
  </div>
);

const VerbConjugator = ({ verbForms, delay = 0.06 }) => {
  if (!verbForms) return null;
  const {
    splitForm,
    prefixType,
    valency,
    present,
    simple_past,
    partizip2,
    perfekt,
    konjunktiv2,
    imperativ,
    auxiliary,
    stemShift,
  } = verbForms;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25, ease: 'easeOut' }}
      className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <Table size={16} className="text-primary" />
          <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">Konjugation</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {prefixType === 'separable' && (
            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
              Trennbar: {splitForm}
            </span>
          )}
          {prefixType === 'inseparable' && (
            <span className="px-2.5 py-0.5 rounded-lg bg-purple-500/15 text-purple-700 dark:text-purple-300 text-[10px] font-bold">
              Untrennbar
            </span>
          )}
          {stemShift && (
            <span className="px-2.5 py-0.5 rounded-lg bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
              Vokalwechsel: {stemShift}
            </span>
          )}
        </div>
      </div>

      <div className="px-6 py-5 flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-foreground/40 mb-3">Präsens</p>
            <FormTable rows={Object.keys(present)} data={present} />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase tracking-widest text-foreground/40 mb-3">Präteritum</p>
            <FormTable rows={Object.keys(simple_past)} data={simple_past} />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl p-3.5 bg-primary/10 border border-primary/20">
            <p className="text-[10px] font-black uppercase tracking-widest text-primary mb-1">Perfekt</p>
            <p className="text-sm sm:text-base font-black text-foreground">{perfekt || partizip2}</p>
          </div>
          <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
            <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">Hilfsverb</p>
            <p className="text-sm sm:text-base font-black text-foreground">{auxiliary}</p>
          </div>
          <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
            <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">Konjunktiv II</p>
            <p className="text-sm sm:text-base font-bold text-foreground">{konjunktiv2 || '—'}</p>
          </div>
          <div className="rounded-2xl p-3.5 bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.04] dark:border-white/[0.05]">
            <p className="text-[10px] font-black uppercase tracking-widest text-foreground/40 mb-1">Imperativ</p>
            <p className="text-xs sm:text-sm font-bold text-foreground leading-snug">{imperativ || '—'}</p>
          </div>
        </div>

        {valency && (
          <div className="rounded-2xl p-4 bg-primary/5 border border-primary/15 flex flex-col gap-1">
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-primary">
              <ArrowRightLeft size={13} /> Valenz &amp; Präposition: {valency.prep}
            </div>
            <p className="text-xs sm:text-sm text-foreground/80 font-medium">{valency.example}</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default VerbConjugator;
