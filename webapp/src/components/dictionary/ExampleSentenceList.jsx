import React from 'react';
import { motion } from 'framer-motion';
import { MessageSquareText } from 'lucide-react';
import InteractiveSentence from '../InteractiveSentence';

const ExampleCard = ({ german, english, mainWord, onSelectWord, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-black/[0.02] dark:bg-white/[0.025] rounded-2xl p-4 sm:p-5 border border-black/[0.04] dark:border-white/[0.05] relative"
  >
    <p className="text-sm sm:text-base font-medium text-foreground leading-relaxed">
      <InteractiveSentence text={german} mainWord={mainWord} onSelectWord={onSelectWord} />
    </p>
    {english && (
      <p className="text-xs sm:text-sm text-foreground/50 italic mt-2 leading-relaxed">{english}</p>
    )}
  </motion.div>
);

const ExampleSentenceList = ({ example, exampleTranslation, additionalExamples, mainWord, onSelectWord, delay = 0.04 }) => {
  const hasExamples = example || (additionalExamples && additionalExamples.length > 0);
  if (!hasExamples) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.25, ease: 'easeOut' }}
      className="glass rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center gap-2.5 px-6 py-4 border-b border-black/[0.04] dark:border-white/[0.05]">
        <MessageSquareText size={16} className="text-primary" />
        <h3 className="text-xs font-black uppercase tracking-widest text-foreground/55">Beispielsätze</h3>
      </div>
      <div className="px-6 py-5 flex flex-col gap-3">
        {example && (
          <ExampleCard
            german={example}
            english={exampleTranslation}
            mainWord={mainWord}
            onSelectWord={onSelectWord}
            delay={0}
          />
        )}
        {additionalExamples && additionalExamples.map((ex, i) => {
          const germanText = typeof ex === 'string' ? ex : ex.german;
          const englishText = typeof ex === 'string' ? null : ex.english;
          return (
            <ExampleCard
              key={i}
              german={germanText}
              english={englishText}
              mainWord={mainWord}
              onSelectWord={onSelectWord}
              delay={(i + 1) * 0.04}
            />
          );
        })}
      </div>
    </motion.div>
  );
};

export default ExampleSentenceList;
