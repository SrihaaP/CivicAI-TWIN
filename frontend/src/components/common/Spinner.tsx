import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', label }) => {
  const sizeMap = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-3">
      <div className={`animate-spin rounded-full border-2 border-slate-700 border-t-civic-400 ${sizeMap[size]}`} />
      {label && <p className="text-xs text-slate-400 animate-pulse">{label}</p>}
    </div>
  );
};
