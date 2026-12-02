import React from 'react';
import { motion } from 'framer-motion';
import { Table } from 'lucide-react';

const CASES = ['Nominativ', 'Akkusativ', 'Dativ', 'Genitiv'];

const PronounGrid = ({ pronounGrid, delay = 0.06 }) => {
  if (!pronounGrid) return null;
  const { title, rows } = pronounGrid;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25, ease: 'easeOut' }}
      className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
        <Table size={16} className="text-primary" />
        <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">
          {title || 'Deklination (Pronomen)'}
        </h3>
      </div>

      <div className="px-6 py-5 overflow-x-auto">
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
                <td className="py-2.5 px-2 font-bold text-foreground">{rows[c].m}</td>
                <td className="py-2.5 px-2 font-bold text-foreground">{rows[c].f}</td>
                <td className="py-2.5 px-2 font-bold text-foreground">{rows[c].n}</td>
                <td className="py-2.5 pl-2 font-bold text-foreground">{rows[c].pl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
};

export default PronounGrid;
