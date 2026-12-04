import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { StructuredExplanation } from '../types/eduvai';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Renders inline ($...$) and block ($$...$$) LaTeX segments cleanly via KaTeX.
 */
export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  const segments = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.startsWith('$$') && seg.endsWith('$$')) {
          const expr = seg.slice(2, -2).trim();
          try {
            const html = katex.renderToString(expr, {
              displayMode: true,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="block my-2 overflow-x-auto"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={idx}>{expr}</code>;
          }
        }
        if (seg.startsWith('$') && seg.endsWith('$')) {
          const expr = seg.slice(1, -1).trim();
          try {
            const html = katex.renderToString(expr, {
              displayMode: false,
              throwOnError: false,
            });
            return (
              <span
                key={idx}
                className="inline-block align-middle mx-0.5"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            );
          } catch {
            return <code key={idx}>{expr}</code>;
          }
        }
        return <React.Fragment key={idx}>{seg}</React.Fragment>;
      })}
    </span>
  );
};

interface StructuredExplanationCardProps {
  correctAnswer: string;
  explanation: StructuredExplanation;
  quickTip?: string;
}

/**
 * Strictly renders Diketahui -> Ditanyakan -> Alasan Rumus -> Penyelesaian Vertikal -> Kesimpulan
 */
export const StructuredExplanationCard: React.FC<StructuredExplanationCardProps> = ({
  correctAnswer,
  explanation,
  quickTip,
}) => {
  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-[#DCEAF9] border border-[#9EC3EA] text-xs sm:text-sm text-[#142B4A] space-y-3.5 shadow-2xs">
      <div className="flex items-center justify-between border-b border-[#B7D3F1] pb-2.5">
        <span className="font-heading font-bold text-[#142B4A]">
          Pembahasan Terstruktur
        </span>
        <span className="font-heading font-bold text-[#065F46] bg-[#DCFCE7] border border-[#86EFAC] px-2.5 py-0.5 rounded-lg text-xs">
          Kunci Jawaban: {correctAnswer}
        </span>
      </div>

      {/* Diketahui */}
      <div className="space-y-1">
        <div className="font-heading font-bold text-xs text-[#1674C8] uppercase tracking-wide">
          1. Diketahui
        </div>
        <ul className="space-y-1 pl-4 list-disc text-[#1E293B]">
          {explanation.diketahui.map((item, i) => (
            <li key={i}>
              <MathText text={item} />
            </li>
          ))}
        </ul>
      </div>

      {/* Ditanyakan */}
      <div className="space-y-1">
        <div className="font-heading font-bold text-xs text-[#1674C8] uppercase tracking-wide">
          2. Ditanyakan
        </div>
        <div className="text-[#142B4A] font-medium pl-1">
          <MathText text={explanation.ditanyakan} />
        </div>
      </div>

      {/* Alasan Rumus */}
      <div className="space-y-1 bg-white rounded-xl p-3.5 border border-[#ADCBE9] shadow-2xs">
        <div className="font-heading font-bold text-xs text-[#142B4A]">
          3. Alasan Penggunaan Rumus / Metode
        </div>
        <p className="text-[#334155] leading-relaxed">
          <MathText text={explanation.alasanRumus} />
        </p>
        {explanation.rumusLatex && (
          <div className="mt-2 pt-2 border-t border-[#E2ECF7] text-center">
            <MathText text={`$$${explanation.rumusLatex}$$`} />
          </div>
        )}
      </div>

      {/* Penyelesaian Vertikal */}
      <div className="space-y-1.5">
        <div className="font-heading font-bold text-xs text-[#1674C8] uppercase tracking-wide">
          4. Penyelesaian (Langkah Vertikal)
        </div>
        <div className="bg-white rounded-xl p-3.5 border border-[#ADCBE9] shadow-2xs space-y-2">
          {explanation.langkahVertikal.map((step, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 leading-relaxed border-b border-slate-100 last:border-b-0 pb-2 last:pb-0"
            >
              <span className="font-mono-num text-[11px] font-bold text-[#142B4A] bg-[#DCEAF9] border border-[#B7D3F1] px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1 overflow-x-auto">
                <MathText text={step} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kesimpulan */}
      <div className="p-3.5 rounded-xl bg-[#142B4A] text-white space-y-1 shadow-xs">
        <div className="font-heading font-bold text-xs text-[#F2B84B]">
          5. Kesimpulan
        </div>
        <div className="text-xs sm:text-sm font-medium leading-relaxed">
          <MathText text={explanation.kesimpulan} />
        </div>
      </div>

      {quickTip && (
        <div className="p-2.5 rounded-xl bg-[#FDF1D0] border border-[#E5B852] text-xs text-[#7A4E0B] font-semibold">
          Tips Cepat: <MathText text={quickTip} />
        </div>
      )}
    </div>
  );
};
