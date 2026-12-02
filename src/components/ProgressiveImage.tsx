import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MlamehLogo } from './MlamehLogo';

interface ProgressiveImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  wrapperClassName?: string;
  placeholderTone?: 'light' | 'dark' | 'white';
  fallbackSrc?: string;
  showBrandMark?: boolean;
  /** Set true ONLY for above-the-fold LCP images (Hero Slide 1, Lead PDP). Everything else lazy-loads via IntersectionObserver. */
  priority?: boolean;
  /** Target width in px for Shopify CDN resizing (slashing bytes by 60-85% for cards & thumbnails). */
  targetWidth?: number;
  /** Responsive sizes hint for Shopify srcSet. */
  sizes?: string;
}

function buildShopifyUrl(url: string, width: number): string {
  if (!url || !url.includes('cdn.shopify.com')) return url;
  if (/[?&]width=\d+/.test(url)) {
    return url.replace(/([?&]width=)\d+/, `$1${width}`);
  }
  return url.includes('?') ? `${url}&width=${width}` : `${url}?width=${width}`;
}

function buildShopifySrcSet(url: string, maxWidth: number): string | undefined {
  if (!url || !url.includes('cdn.shopify.com')) return undefined;
  const widths = [240, 360, 540, 720, 960, 1280].filter((w) => w <= maxWidth);
  if (!widths.includes(maxWidth)) widths.push(maxWidth);
  return widths.map((w) => `${buildShopifyUrl(url, w)} ${w}w`).join(', ');
}

/**
 * Bershka-grade progressive lazy image:
 * - True IntersectionObserver lazy-loading (rootMargin 280px) so offscreen images consume ZERO bytes until scrolled near
 * - Automatic Shopify CDN responsive srcSet & width sizing
 * - Crisp animated shimmer placeholder + subtle MLAMEH micro-mark until decoded
 * - Smooth opacity fade-in with zero layout shift
 */
export const ProgressiveImage: React.FC<ProgressiveImageProps> = ({
  src,
  alt,
  className = '',
  wrapperClassName = 'w-full h-full',
  placeholderTone = 'light',
  fallbackSrc,
  showBrandMark = true,
  priority = false,
  targetWidth,
  sizes,
  onLoad,
  onError,
  ...rest
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [inView, setInView] = useState(priority);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  const effectiveSrc = useMemo(() => {
    const raw = failed && fallbackSrc ? fallbackSrc : src;
    return targetWidth ? buildShopifyUrl(raw, targetWidth) : raw;
  }, [src, failed, fallbackSrc, targetWidth]);

  const responsiveSrcSet = useMemo(() => {
    if (failed) return undefined;
    return buildShopifySrcSet(src, targetWidth || 800);
  }, [src, failed, targetWidth]);

  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0 && el.getAttribute('src') === effectiveSrc) {
      setLoaded(true);
    } else if (!inView) {
      setLoaded(false);
    }
  }, [effectiveSrc, inView]);

  useEffect(() => {
    if (!inView) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [inView, effectiveSrc]);

  useEffect(() => {
    if (priority || inView) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1200px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [priority, inView]);

  const bgClass =
    placeholderTone === 'dark'
      ? 'bg-[#161616]'
      : placeholderTone === 'white'
      ? 'bg-white'
      : 'bg-[#F2F2F2]';

  const shimmerClass =
    placeholderTone === 'dark' ? 'bsk-shimmer-dark' : 'bsk-shimmer-light';

  return (
    <div ref={containerRef} className={`relative overflow-hidden ${bgClass} ${wrapperClassName}`}>
      {!loaded && (
        <div
          className={`absolute inset-0 z-10 flex items-center justify-center ${shimmerClass}`}
          aria-hidden="true"
        >
          {showBrandMark && (
            <span className="opacity-20 pointer-events-none select-none">
              <MlamehLogo tone={placeholderTone === 'dark' ? 'white' : 'dark'} className="h-[10px] w-auto" />
            </span>
          )}
        </div>
      )}

      {inView && (
        <img
          ref={imgRef}
          src={effectiveSrc}
          srcSet={responsiveSrcSet}
          sizes={sizes || (responsiveSrcSet ? '(max-width: 640px) 50vw, 25vw' : undefined)}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          fetchPriority={priority ? 'high' : 'auto'}
          onLoad={(e) => {
            setLoaded(true);
            onLoad?.(e);
          }}
          onError={(e) => {
            if (fallbackSrc && !failed) {
              setFailed(true);
            } else {
              setLoaded(true);
            }
            onError?.(e);
          }}
          className={`transition-opacity duration-500 ease-out ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${className}`}
          {...rest}
        />
      )}
    </div>
  );
};
