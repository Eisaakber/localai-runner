import React from 'react';

interface Props {
  level: string;
}

export const CompatibilityBadge: React.FC<Props> = ({ level }) => {
  let badgeStyle = 'bg-slate-800 text-slate-300 border-slate-700';

  if (level.includes('Recommended')) {
    badgeStyle = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
  } else if (level.includes('Possible')) {
    badgeStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/30';
  } else if (level.includes('Experimental')) {
    badgeStyle = 'bg-orange-500/10 text-orange-400 border-orange-500/30';
  } else if (level.includes('Not Recommended')) {
    badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  }

  return (
    <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${badgeStyle}`}>
      {level}
    </span>
  );
};
