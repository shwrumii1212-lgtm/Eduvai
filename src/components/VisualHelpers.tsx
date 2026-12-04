import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { EMPTY_STATE_STUDY_URL } from '../data/visualAssets';

interface SafeIllustrationProps {
  src: string;
  alt: string;
  aspectClass?: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Consistent framed illustration/photo container with strict aspect ratio
 * and graceful CSS/SVG fallback so no broken image icon ever appears.
 */
export const SafeIllustration: React.FC<SafeIllustrationProps> = ({
  src,
  alt,
  aspectClass = 'aspect-[4/3]',
  className = '',
  imgClassName = 'object-cover',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`${aspectClass} w-full rounded-2xl bg-gradient-to-br from-[#DCEAF9] via-[#E8F1FA] to-[#FDF1D0] border border-[#ADCBE9] flex flex-col items-center justify-center p-5 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#142B4A] text-[#F2B84B] flex items-center justify-center mb-2.5 shadow-sm">
          <BookOpen className="w-6 h-6" />
        </div>
        <span className="font-heading text-xs font-bold text-[#142B4A] max-w-[220px] leading-snug">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`${aspectClass} w-full rounded-2xl overflow-hidden bg-[#DCEAF9] border border-[#B9D1EA] shadow-xs ${className}`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full ${imgClassName}`}
      />
    </div>
  );
};

interface EmptyStatePanelProps {
  title: string;
  description: string;
  imageSrc?: string;
  imageAlt?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

/**
 * Reusable empty-state panel with uplifting EDUVAI study illustration and clear CTA.
 */
export const EmptyStatePanel: React.FC<EmptyStatePanelProps> = ({
  title,
  description,
  imageSrc = EMPTY_STATE_STUDY_URL,
  imageAlt = 'Ilustrasi persiapan belajar UTBK EDUVAI',
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`rounded-2xl bg-[#E3EFFB] border border-[#ADCBE9] p-6 sm:p-8 flex flex-col items-center text-center space-y-3.5 ${className}`}
    >
      <div className="w-44 sm:w-52">
        <SafeIllustration
          src={imageSrc}
          alt={imageAlt}
          aspectClass="aspect-[4/3]"
          className="bg-white border-[#9EC3EA] shadow-xs"
        />
      </div>
      <div className="space-y-1 max-w-md">
        <h3 className="font-heading font-bold text-base text-[#142B4A]">{title}</h3>
        <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">{description}</p>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="px-5 py-2.5 rounded-xl bg-[#1674C8] hover:bg-[#125FA4] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
