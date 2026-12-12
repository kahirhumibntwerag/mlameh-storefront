import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { ImagePlus, LoaderCircle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { isShopifyGarmentImage } from '../data/tryOnCatalog';
import { saveTryOnLook } from '../data/tryOnLibrary';
import type { Language } from '../types/store';
import { ModalPortal } from './ModalPortal';

const endpoint = '/api/try-on';
const primary = 'min-h-12 w-full bg-[#4A0E12] px-4 py-3 text-sm text-[#F7F4EE] cursor-pointer hover:bg-[#191613] disabled:cursor-default disabled:opacity-55';
const secondary = 'min-h-11 cursor-pointer px-2 py-2 text-sm text-[#4A0E12] underline underline-offset-4 disabled:cursor-default disabled:opacity-55';

const copy = {
  en: {
    title: 'Try it on', close: 'Close try-on', photoLabel: 'Your photo', upload: 'Choose a photo', change: 'Change photo',
    guidance: 'Use a clear, head-to-toe photo of yourself in good light.', types: 'JPG, PNG or WebP · up to 15 MB',
    consent: 'FASHN processes the photo you upload. Only the generated preview is saved in My Fitting Room on this device.',
    library: 'My Fitting Room', saved: 'Saved to My Fitting Room.', saveFailed: 'This preview couldn’t be saved to My Fitting Room.',
    checking: 'Checking try-on availability…', reading: 'Preparing your photo…', generating: 'Checking the garment photo and creating your preview…',
    generate: 'Generate preview', result: 'Your virtual try-on', resultAlt: 'AI preview of you wearing the selected garment',
    sizing: 'AI preview. Check the size guide for fit.', chooseSize: 'Choose size',
    demoTitle: 'See an example', demo: 'Live generation is unavailable in this local demo. View a catalog photo to see how the preview is presented.',
    example: 'Catalog example', exampleAlt: 'Catalog photo of the selected garment', back: 'Back to try-on',
    colorNotice: 'We’ll check for a complete garment photo in this color before generating.',
    fallbackColor: 'This preview uses a shared catalog photo. The color may differ from your selection.',
    modeledReference: 'On-model reference', garmentReference: 'Garment-only reference',
    referenceUnavailable: 'No complete garment photo is available for this color. Try another color or product.',
    rateLimited: 'Too many try-ons right now. Wait a few minutes and try again.',
    invalid: 'Choose a JPG, PNG or WebP photo under 15 MB.', unreadable: 'We couldn’t open that photo. Try a different one.',
    failed: 'We couldn’t create your preview. Retry or choose a different photo.', retry: 'Try again',
    unavailable: 'Try-on is temporarily unavailable.',
  },
  ar: {
    title: 'جرّبيها عليكِ', close: 'إغلاق التجربة', photoLabel: 'صورتكِ', upload: 'اختاري صورة', change: 'غيّري الصورة',
    guidance: 'استخدمي صورة واضحة لكِ من الرأس إلى القدمين بإضاءة جيدة.', types: 'JPG أو PNG أو WebP · حتى ١٥ ميغابايت',
    consent: 'تعالج FASHN الصورة التي ترفعينها. تُحفظ المعاينة الناتجة فقط في تجاربكِ الافتراضية على هذا الجهاز.',
    library: 'غرفة القياس', saved: 'تم الحفظ في تجاربكِ الافتراضية.', saveFailed: 'تعذّر حفظ المعاينة في تجاربكِ الافتراضية.',
    checking: 'جارٍ التحقق من توفر التجربة…', reading: 'جارٍ تجهيز صورتكِ…', generating: 'جارٍ التحقق من صورة القطعة وإنشاء المعاينة…',
    generate: 'إنشاء المعاينة', result: 'تجربتكِ الافتراضية', resultAlt: 'معاينة بالذكاء الاصطناعي لكِ بالقطعة المختارة',
    sizing: 'معاينة بالذكاء الاصطناعي. راجعي دليل المقاسات لمعرفة المقاس المناسب.', chooseSize: 'اختاري المقاس',
    demoTitle: 'شاهدي مثالاً', demo: 'الإنشاء المباشر غير متاح في هذه النسخة المحلية. شاهدي صورة من الكتالوج لتتعرفي على طريقة عرض المعاينة.',
    example: 'مثال من الكتالوج', exampleAlt: 'صورة للقطعة المختارة من الكتالوج', back: 'العودة للتجربة',
    colorNotice: 'سنتحقق من وجود صورة تُظهر القطعة كاملة بهذا اللون قبل إنشاء المعاينة.',
    fallbackColor: 'تستخدم هذه المعاينة صورة مشتركة من الكتالوج. قد يختلف اللون عن اللون الذي اخترتِه.',
    modeledReference: 'صورة القطعة على عارضة', garmentReference: 'صورة القطعة وحدها',
    referenceUnavailable: 'لا تتوفر صورة تُظهر القطعة كاملة بهذا اللون. جرّبي لونًا أو قطعة أخرى.',
    rateLimited: 'تم طلب عدد كبير من المعاينات. انتظري بضع دقائق ثم حاولي مرة أخرى.',
    invalid: 'اختاري صورة JPG أو PNG أو WebP بحجم أقل من ١٥ ميغابايت.', unreadable: 'تعذّر فتح الصورة. جرّبي صورة أخرى.',
    failed: 'تعذّر إنشاء المعاينة. حاولي مرة أخرى أو اختاري صورة مختلفة.', retry: 'إعادة المحاولة',
    unavailable: 'التجربة الافتراضية غير متاحة مؤقتًا.',
  },
};

async function preparePhoto(file: File) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1440 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Photo canvas unavailable');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const preview = canvas.toDataURL('image/jpeg', 0.88);
    return preview.length < 4_000_000 ? preview : canvas.toDataURL('image/jpeg', 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}

type Mode = 'checking' | 'demo' | 'live' | 'unavailable';

interface TryOnDrawerProps {
  productId: string;
  productSlug: string;
  colorId: string;
  title: string;
  titleAr?: string;
  color: string;
  colorAr?: string;
  exampleImage: string;
  referenceColorMatched: boolean;
  language: Language;
  onClose: () => void;
  onChooseSize: () => void;
}

// Only retained with opt-in, in this tab's memory. Reloading clears it.
let fittingPhoto = '';

export function TryOnDrawer({ productId, productSlug, colorId, title, titleAr, color, colorAr, exampleImage, referenceColorMatched, language, onClose, onChooseSize }: TryOnDrawerProps) {
  const t = copy[language];
  const [mode, setMode] = useState<Mode>('checking');
  const [photo, setPhoto] = useState(fittingPhoto);
  const [reuse, setReuse] = useState(Boolean(fittingPhoto));
  const [result, setResult] = useState('');
  const [resultColorMatched, setResultColorMatched] = useState(referenceColorMatched);
  const [resultReference, setResultReference] = useState<{ image: string; type: 'modeled' | 'garment-only' } | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'failed' | null>(null);
  const [example, setExample] = useState(false);
  const [reading, setReading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<'' | 'invalid' | 'unreadable' | 'failed' | 'referenceUnavailable' | 'rateLimited'>('');
  const fileInput = useRef<HTMLInputElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const request = useRef<AbortController | null>(null);
  const photoSelection = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    fetch(endpoint, { signal: controller.signal, cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Try-on unavailable');
        const status = await response.json();
        if (!controller.signal.aborted) setMode(status.mode === 'live' || status.mode === 'demo' ? status.mode : 'unavailable');
      })
      .catch(() => {
        if (!controller.signal.aborted) setMode('unavailable');
      });
    closeButton.current?.focus();
    return () => {
      controller.abort();
      request.current?.abort();
      photoSelection.current += 1;
    };
  }, []);

  useEffect(() => {
    if (result || example) resultHeading.current?.focus();
  }, [result, example]);

  async function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;
    fittingPhoto = '';
    setReuse(false);
    const selection = ++photoSelection.current;
    setPhoto('');
    setError('');
    if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 15 * 1024 * 1024) {
      setReading(false);
      setError('invalid');
      return;
    }
    setReading(true);
    try {
      const prepared = await preparePhoto(file);
      if (selection === photoSelection.current) setPhoto(prepared);
    } catch {
      if (selection === photoSelection.current) setError('unreadable');
    } finally {
      if (selection === photoSelection.current) setReading(false);
    }
  }

  async function generate() {
    if (!photo || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setGenerating(true);
    setError('');
    setSaveState(null);
    setResultReference(null);
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, colorId, photo }),
        signal: controller.signal,
      });
      if (!response.ok) {
        if (response.status === 429) {
          if (!controller.signal.aborted) setError('rateLimited');
          return;
        }
        const detail = response.status === 422 ? await response.json().catch(() => null) : null;
        if (detail?.code === 'reference_unavailable') {
          if (!controller.signal.aborted) setError('referenceUnavailable');
          return;
        }
        throw new Error('Try-on request failed');
      }
      const { image, colorMatched, reference, referenceType } = await response.json();
      if (typeof image !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(image)) throw new Error('Invalid try-on image');
      if (controller.signal.aborted) return;

      const matched = typeof colorMatched === 'boolean' ? colorMatched : referenceColorMatched;
      const saved = await saveTryOnLook({ image, productSlug, colorId, title, titleAr, color, colorAr, colorMatched: matched })
        .then(() => true, () => false);
      if (controller.signal.aborted) return;

      setSaveState(saved ? 'saved' : 'failed');
      setResultColorMatched(matched);
      const localReference = typeof reference === 'string' && /^\/images\/(?:[a-z\d-]+\/)*[a-z\d._-]+\.(?:jpe?g|png|webp)$/i.test(reference);
      if ((isShopifyGarmentImage(reference) || localReference) && (referenceType === 'modeled' || referenceType === 'garment-only')) {
        setResultReference({ image: reference, type: referenceType });
      }
      setResult(image);
    } catch {
      if (!controller.signal.aborted) setError('failed');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setGenerating(false);
    }
  }

  function keepFocusInDrawer(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href]:not([aria-disabled="true"])');
    const first = controls[0];
    const last = controls[controls.length - 1];
    const focused = document.activeElement;
    if (event.shiftKey && focused === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && focused === last) {
      event.preventDefault();
      first.focus();
    }
  }

  const preview = example ? exampleImage : result;

  return (
    <ModalPortal isOpen onClose={onClose}>
      <div className="fixed inset-0 z-[120] bg-[#191613]/45" onClick={onClose}>
        <section
          role="dialog"
          aria-modal="true"
          aria-labelledby="try-on-title"
          lang={language}
          dir={language === 'ar' ? 'rtl' : 'ltr'}
          className="absolute inset-y-0 end-0 flex h-dvh w-full flex-col overflow-y-auto overscroll-contain bg-[#F7F4EE] text-[#191613] shadow-2xl sm:max-w-[480px]"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={keepFocusInDrawer}
        >
          <div className="flex shrink-0 items-center justify-between border-b border-[#191613]/15 px-5 pt-[env(safe-area-inset-top)] sm:px-7">
            <h2 id="try-on-title" className={`text-2xl leading-tight ${language === 'ar' ? 'font-arabic-serif' : 'font-serif-luxury'}`}>{t.title}</h2>
            <div className="flex items-center gap-1">
              <Link
                to="/try-ons"
                aria-disabled={generating || undefined}
                tabIndex={generating ? -1 : undefined}
                onClick={(event) => { if (generating) event.preventDefault(); }}
                className="inline-flex min-h-11 items-center px-2 text-sm text-[#4A0E12] underline underline-offset-4 aria-disabled:cursor-default aria-disabled:opacity-55"
              >
                {t.library}
              </Link>
              <button type="button" ref={closeButton} aria-label={t.close} onClick={onClose} className="-me-2 grid size-11 cursor-pointer place-items-center text-[#4A0E12]">
                <X size={20} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7">
            <div className="flex items-center gap-3">
              <img src={(result && resultReference?.image) || exampleImage} alt="" className="h-14 w-11 shrink-0 bg-[#EFECE4] object-cover object-[50%_25%]" />
              <div className="min-w-0">
                <p className="text-[15px] leading-snug">{language === 'ar' ? titleAr || title : title}</p>
                <p className="mt-0.5 text-xs text-[#6A6258]">{language === 'ar' ? colorAr || color : color}</p>
                {result && resultReference && (
                  <a href={resultReference.image} target="_blank" rel="noreferrer" className="mt-0.5 inline-flex min-h-8 items-center text-xs text-[#4A0E12] underline underline-offset-2">
                    {resultReference.type === 'modeled' ? t.modeledReference : t.garmentReference}
                  </a>
                )}
              </div>
            </div>

            {preview ? (
              <div className="flex flex-col gap-3">
                <h3 ref={resultHeading} tabIndex={-1} className="text-sm font-medium">{example ? t.example : t.result}</h3>
                <img src={preview} alt={example ? t.exampleAlt : t.resultAlt} className="h-[46dvh] min-h-52 max-h-[520px] w-full bg-[#EFECE4] object-contain" />
                {!(example ? referenceColorMatched : resultColorMatched) && <p className="text-sm leading-relaxed text-[#6A6258]">{t.fallbackColor}</p>}
                {!example && <p className="text-sm text-[#6A6258]">{t.sizing}</p>}
                {!example && saveState === 'saved' && <p role="status" className="text-xs text-[#6A6258]">{t.saved}</p>}
                {!example && saveState === 'failed' && <p role="alert" className="text-sm text-[#4A0E12]">{t.saveFailed}</p>}
                <button type="button" onClick={onChooseSize} className={primary}>{t.chooseSize}</button>
                <button type="button" onClick={() => { setExample(false); setResult(''); closeButton.current?.focus(); }} className={secondary}>{t.back}</button>
              </div>
            ) : mode === 'live' ? (
              <div className="flex flex-col gap-3">
                <p id="try-on-photo-guide" className="text-sm leading-relaxed text-[#6A6258]">{t.guidance}</p>
                {!referenceColorMatched && <p className="text-xs leading-relaxed text-[#6A6258]">{t.colorNotice}</p>}
                <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" aria-label={t.photoLabel} hidden onChange={onFileChange} />
                {photo && <img src={photo} alt={t.photoLabel} className="h-[30dvh] min-h-36 w-full bg-[#EFECE4] object-contain" />}
                <button type="button" onClick={() => fileInput.current?.click()} disabled={generating} aria-describedby="try-on-photo-guide try-on-photo-types" className="flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 border border-[#4A0E12]/40 px-4 py-3 text-sm text-[#4A0E12] disabled:cursor-default disabled:opacity-55">
                  <ImagePlus size={17} strokeWidth={1.5} aria-hidden="true" /> {photo ? t.change : t.upload}
                </button>
                {photo && <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="size-4 accent-[#4A0E12]" checked={reuse} onChange={event => {
                    setReuse(event.target.checked);
                    fittingPhoto = event.target.checked ? photo : '';
                  }} />
                  {language === 'ar' ? 'استخدمي صورتي في هذه الصفحة حتى إعادة تحميلها' : 'Reuse my photo in this tab until I reload'}
                </label>}
                <p id="try-on-photo-types" className="text-xs text-[#6A6258]">{t.types}</p>
                {error && <p role="alert" className="text-sm text-[#4A0E12]">{t[error]}</p>}
                <p className="text-xs leading-relaxed text-[#6A6258]">{t.consent}</p>
                <button type="button" className={primary} onClick={generate} disabled={!photo || reading || generating || error === 'referenceUnavailable'}>{error === 'failed' ? t.retry : t.generate}</button>
                <p role="status" className="flex min-h-5 items-center gap-2 text-sm text-[#6A6258]">
                  {(reading || generating) && <LoaderCircle size={16} className="motion-safe:animate-spin" aria-hidden="true" />}
                  {reading ? t.reading : generating ? t.generating : ''}
                </p>
              </div>
            ) : mode === 'demo' ? (
              <div className="space-y-4 border-t border-[#191613]/15 pt-4">
                <p className="text-sm leading-relaxed text-[#6A6258]">{t.demo}</p>
                <button type="button" className={primary} onClick={() => setExample(true)}>{t.demoTitle}</button>
              </div>
            ) : (
              <p role="status" className="text-sm text-[#6A6258]">{mode === 'checking' ? t.checking : t.unavailable}</p>
            )}
          </div>
        </section>
      </div>
    </ModalPortal>
  );
}
