import React from 'react';
import { EDUVAI_LOGO_URL } from '../data/eduvaiData';

interface EduvaiLogoProps {
  variant?: 'default' | 'on-dark';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const EduvaiLogo: React.FC<EduvaiLogoProps> = ({
  variant = 'default',
  size = 'md',
  className = '',
}) => {
  const heightClass =
    size === 'sm' ? 'h-8' : size === 'lg' ? 'h-12' : 'h-10';

  if (variant === 'on-dark') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-xl bg-white px-3 py-1.5 shadow-sm shrink-0 ${className}`}
      >
        <img
          src={EDUVAI_LOGO_URL}
          alt="EDUVAI - Learn Smarter. Prepare Better. Reach Your PTN."
          className={`${heightClass} w-auto object-contain select-none`}
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center shrink-0 ${className}`}>
      <img
        src={EDUVAI_LOGO_URL}
        alt="EDUVAI - Learn Smarter. Prepare Better. Reach Your PTN."
        className={`${heightClass} w-auto object-contain select-none`}
        referrerPolicy="no-referrer"
      />
    </div>
  );
};
