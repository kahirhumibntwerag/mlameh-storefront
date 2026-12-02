import React from 'react';

interface ZaraWordmarkProps {
  /** 'light' renders crisp pure white over dark photography; 'dark' inverts to espresso-obsidian over limestone canvases */
  tone?: 'light' | 'dark';
  showCity?: boolean;
  className?: string;
}

/**
 * Monumental Cairo Modernist Maison Hero Centerpiece:
 * Mlameh's 100% ORIGINAL geometric wordmark (`M L ∧ M ≡ H`) anchored beneath with
 * a bilingual architectural whisper (`C Λ I R O  ·  القاهرة` in Mlameh Geometric + Noto Kufi Arabic).
 */
export const ZaraWordmark: React.FC<ZaraWordmarkProps> = ({
  tone = 'light',
  showCity = true,
  className = '',
}) => {
  const src =
    tone === 'light'
      ? '/images/opt/mlameh-en-white.png'
      : '/images/opt/mlameh-en-dark.png';

  const subColor = tone === 'light' ? 'text-[#F7F4EE]/90' : 'text-[#191613]/75';
  const brassColor = tone === 'light' ? 'text-[#D3BA95]' : 'text-[#4A0E12]';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <img
        src={src}
        alt="MLAMEH"
        draggable={false}
        className={`w-full h-auto object-contain transition-opacity duration-500 ${
          tone === 'light' ? 'drop-shadow-[0_3px_24px_rgba(25,22,19,0.44)]' : ''
        }`}
      />
      {showCity && (
        <div
          className={`mt-3.5 sm:mt-4 w-full flex items-center justify-center gap-3 transition-colors duration-500 ${
            tone === 'light' ? 'drop-shadow-[0_1px_10px_rgba(25,22,19,0.55)]' : ''
          }`}
        >
          <span className={`text-[9.5px] sm:text-[10.5px] font-mlameh font-normal tracking-[0.44em] uppercase ${subColor}`}>
            CAIRO
          </span>
          <span className={`w-1 h-1 rounded-full bg-current opacity-60 ${brassColor}`} />
          <span
            dir="rtl"
            className={`text-[11px] sm:text-[12.5px] leading-none font-normal ${brassColor}`}
            style={{ fontFamily: "'Noto Kufi Arabic', 'Cairo', sans-serif" }}
          >
            القاهرة
          </span>
        </div>
      )}
    </div>
  );
};
