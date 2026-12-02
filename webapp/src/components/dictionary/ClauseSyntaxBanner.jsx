import React from 'react';
import { motion } from 'framer-motion';
import { GitBranch } from 'lucide-react';

const COLOR_MAP = {
  emerald: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300',
  rose: 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300',
  blue: 'bg-blue-500/10 border-blue-500/25 text-blue-700 dark:text-blue-300',
};

const ClauseSyntaxBanner = ({ clauseSyntax, delay = 0.06 }) => {
  if (!clauseSyntax) return null;
  const { positionType, badge, color, rule, slots, example } = clauseSyntax;
  const cls = COLOR_MAP[color] || COLOR_MAP.blue;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25, ease: 'easeOut' }}
      className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
        <div className="flex items-center gap-2.5">
          <GitBranch size={16} className="text-primary" />
          <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">
            Satzstellung &amp; Wortfolge
          </h3>
        </div>
        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${cls}`}>
          {badge}
        </span>
      </div>

      <div className="px-6 py-5 flex flex-col gap-4">
        <div>
          <p className="text-sm font-bold text-foreground mb-1">{positionType}</p>
          <p className="text-xs sm:text-sm text-foreground/70 leading-relaxed">{rule}</p>
        </div>

        {slots && slots.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {slots.map((slot, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-foreground/30 text-xs font-bold">→</span>}
                <span className="px-3 py-1.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] text-xs font-bold text-foreground">
                  {slot}
                </span>
              </React.Fragment>
            ))}
          </div>
        )}

        {example && (
          <div className="rounded-2xl p-3.5 bg-black/[0.02] dark:bg-white/[0.025] border border-black/[0.04] dark:border-white/[0.05] text-xs sm:text-sm font-medium text-foreground">
            {example}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ClauseSyntaxBanner;
