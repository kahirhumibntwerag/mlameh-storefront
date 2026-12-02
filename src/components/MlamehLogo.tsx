import React from 'react';

export type LogoTone = 'dark' | 'white' | 'muted' | 'subtle' | 'gold' | 'oxblood';

interface MlamehLogoProps {
  className?: string;
  inverted?: boolean;
  tone?: LogoTone;
}

/**
 * 100% Official Original English MLAMEH Geometric Wordmark (`M L ∧ M ≡ H`)
 * extracted cleanly from Mlameh_Logo_Final.png in 6 exact UI ink tones.
 */
export const MlamehLogo: React.FC<MlamehLogoProps> = ({
  className = 'h-[16px] w-auto',
  inverted = false,
  tone,
}) => {
  const resolvedTone: LogoTone = tone || (inverted ? 'white' : 'dark');
  const src = `/images/opt/mlameh-en-${resolvedTone}.png`;

  return (
    <img
      src={src}
      alt="MLAMEH"
      draggable={false}
      className={`object-contain select-none ${className}`}
    />
  );
};

interface BrandTextProps {
  text: string;
  tone?: LogoTone;
  logoClassName?: string;
}

/**
 * Automatically replaces any standalone "MLAMEH", "Mlameh", or "ملامح" word in visible copy
 * with Mlameh's exact original English geometric wordmark image (leaving promo codes like
 * MLAMEH10 intact so users can read and type them).
 */
export const BrandText: React.FC<BrandTextProps> = ({
  text,
  tone = 'dark',
  logoClassName = 'inline-block h-[0.86em] w-auto align-[-0.06em] mx-[0.3em]',
}) => {
  // Match standalone "mlameh" (not followed by digits like MLAMEH10) or Arabic "ملامح"
  const parts = text.split(/(\bmlameh\b(?!\d)|ملامح)/gi);
  return (
    <>
      {parts.map((part, idx) => {
        if (/^mlameh$/i.test(part) || part === 'ملامح') {
          return <MlamehLogo key={idx} tone={tone} className={logoClassName} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};
