import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { clearTryOnLooks, listTryOnLooks, removeTryOnLook, type TryOnLook } from '../data/tryOnLibrary';

const copy = {
  en: {
    heading: 'My Fitting Room',
    storage: 'Saved previews stay in this browser on this device.',
    loading: 'Loading saved previews…',
    loadError: 'We couldn’t open your saved previews.',
    retry: 'Try again',
    empty: 'No saved previews yet',
    emptyHint: 'Generate a virtual try-on on a product page to find it here.',
    browse: 'Browse the collection',
    back: 'All previews',
    missing: 'This preview is no longer saved in this browser.',
    viewProduct: 'View product',
    color: 'Selected color',
    colorNotice: 'The preview color may differ from your selection.',
    unavailableImage: 'Image unavailable',
    imageAlt: 'Saved virtual try-on',
    remove: 'Delete preview',
    clear: 'Delete all previews',
    confirmRemove: 'Delete this saved preview from this browser?',
    confirmClear: 'Delete all saved previews from this browser?',
    cancel: 'Cancel',
    deleting: 'Deleting…',
    deleteError: 'We couldn’t delete your saved previews. Try again.',
    removed: 'Preview deleted.',
    cleared: 'All saved previews deleted.',
  },
  ar: {
    heading: 'غرفة القياس',
    storage: 'تظل المعاينات المحفوظة في هذا المتصفح على هذا الجهاز.',
    loading: 'جارٍ تحميل المعاينات المحفوظة…',
    loadError: 'تعذّر فتح المعاينات المحفوظة.',
    retry: 'أعيدي المحاولة',
    empty: 'لا توجد معاينات محفوظة بعد',
    emptyHint: 'أنشئي معاينة من صفحة إحدى القطع لتجديها هنا.',
    browse: 'تسوّقي المجموعة',
    back: 'كل المعاينات',
    missing: 'هذه المعاينة غير محفوظة في هذا المتصفح.',
    viewProduct: 'عرض القطعة',
    color: 'اللون المختار',
    colorNotice: 'قد يختلف لون القطعة في المعاينة عن اللون المختار.',
    unavailableImage: 'الصورة غير متاحة',
    imageAlt: 'معاينة افتراضية محفوظة',
    remove: 'حذف المعاينة',
    clear: 'حذف كل المعاينات',
    confirmRemove: 'هل تريدين حذف هذه المعاينة من هذا المتصفح؟',
    confirmClear: 'هل تريدين حذف كل المعاينات المحفوظة من هذا المتصفح؟',
    cancel: 'إلغاء',
    deleting: 'جارٍ الحذف…',
    deleteError: 'تعذّر حذف المعاينات المحفوظة. أعيدي المحاولة.',
    removed: 'حُذفت المعاينة.',
    cleared: 'حُذفت كل المعاينات المحفوظة.',
  },
};

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A0E12]';
const actionLink = `inline-flex min-h-11 items-center gap-2 underline underline-offset-4 hover:text-[#4A0E12] ${focusRing}`;

function LookImage({ image, alt, fallback, full = false }: { image: Blob; alt: string; fallback: string; full?: boolean }) {
  const [url, setUrl] = useState<string | null>();

  useEffect(() => {
    const objectUrl = URL.createObjectURL(image);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [image]);

  return (
    <div className={`relative grid place-items-center overflow-hidden bg-[#EFECE4] ${full ? 'h-[min(65vh,36rem)] min-h-64' : 'aspect-[2/3]'}`}>
      {url && (
        <img
          src={url}
          alt={alt}
          loading={full ? 'eager' : 'lazy'}
          onError={() => setUrl(null)}
          className="absolute inset-0 h-full w-full object-contain"
        />
      )}
      {url === null && <span className="p-3 text-center text-sm text-[#6A6258]">{fallback}</span>}
    </div>
  );
}

export function TryOnLibraryPage() {
  const { lang, savedIds, getProductById, ensureFullCatalog, formatPrice } = useStore();
  useEffect(() => { ensureFullCatalog(); }, [ensureFullCatalog]);
  const [pair, setPair] = useState<string[]>([]);
  const isArabic = lang === 'ar';
  const t = copy[lang];
  const [search, setSearch] = useSearchParams();
  const id = search.get('look');
  const [looks, setLooks] = useState<TryOnLook[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [confirmation, setConfirmation] = useState<'one' | 'all' | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(false);
  const [status, setStatus] = useState<'removed' | 'cleared' | null>(null);
  const libraryHeading = useRef<HTMLHeadingElement>(null);
  const previewHeading = useRef<HTMLHeadingElement>(null);
  const deleteTrigger = useRef<HTMLButtonElement>(null);
  const cancelTrigger = useRef<HTMLButtonElement>(null);
  const previousLookId = useRef<string | undefined>(undefined);
  const compared = looks?.filter(item => pair.includes(item.id)) ?? [];
  const look = looks?.find((item) => item.id === id);
  const selectedId = look?.id;
  const date = new Intl.DateTimeFormat(isArabic ? 'ar-EG' : 'en-EG', { dateStyle: 'medium' });

  useEffect(() => {
    libraryHeading.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    let active = true;
    listTryOnLooks()
      .then((savedLooks) => {
        if (active) setLooks(savedLooks);
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => { active = false; };
  }, [loadAttempt]);

  useEffect(() => {
    if (previousLookId.current === selectedId) return;
    previousLookId.current = selectedId;
    setConfirmation(null);
    setDeleteError(false);
    (selectedId ? previewHeading : libraryHeading).current?.focus();
  }, [selectedId]);

  useEffect(() => {
    if (confirmation) cancelTrigger.current?.focus();
  }, [confirmation]);

  function displayTitle(item: TryOnLook) {
    return (isArabic && item.titleAr) || item.title;
  }

  function cancelDelete() {
    setConfirmation(null);
    setDeleteError(false);
    deleteTrigger.current?.focus();
  }

  async function deleteSaved() {
    if (!confirmation || deleting) return;
    setPair([]);
    setDeleting(true);
    setDeleteError(false);
    setStatus(null);
    try {
      if (confirmation === 'all') {
        await clearTryOnLooks();
        setLooks([]);
        setStatus('cleared');
        libraryHeading.current?.focus();
      } else if (look) {
        await removeTryOnLook(look.id);
        setLooks((current) => current?.filter((item) => item.id !== look.id) ?? []);
        setStatus('removed');
        setSearch({}, { replace: true });
      }
      setConfirmation(null);
    } catch {
      setDeleteError(true);
    } finally {
      setDeleting(false);
    }
  }

  const confirmDelete = confirmation && (
    <div
      id="try-on-delete-confirmation"
      aria-busy={deleting}
      className="mt-3 border-s-2 border-[#4A0E12]/40 ps-4 text-sm"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !deleting) cancelDelete();
      }}
    >
      <p>{confirmation === 'all' ? t.confirmClear : t.confirmRemove}</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <button ref={cancelTrigger} type="button" className={`min-h-11 px-2 underline underline-offset-4 disabled:opacity-50 ${focusRing}`} disabled={deleting} onClick={cancelDelete}>
          {t.cancel}
        </button>
        <button type="button" className={`min-h-11 bg-[#4A0E12] px-4 text-[#F7F4EE] disabled:opacity-50 ${focusRing}`} disabled={deleting} onClick={deleteSaved}>
          {deleting ? t.deleting : confirmation === 'all' ? t.clear : t.remove}
        </button>
      </div>
      {deleteError && <p role="alert" className="mt-2 text-[#4A0E12]">{t.deleteError}</p>}
    </div>
  );

  return (
    <main dir={isArabic ? 'rtl' : 'ltr'} className="mx-auto min-h-[65vh] max-w-[88rem] px-4 pb-16 pt-9 text-[#191613] sm:px-8 sm:pt-12 lg:pe-[168px] lg:ps-14">
      <header className="border-b border-[#4A0E12]/20 pb-5 sm:pb-7">
        <h1 ref={libraryHeading} tabIndex={-1} className="scroll-mt-20 font-serif-luxury text-4xl font-light leading-none sm:text-6xl rtl:font-arabic-serif">
          {t.heading}
        </h1>
        <p className="mt-3 text-sm text-[#6A6258]">{t.storage}</p>
      </header>

      <p role="status" className="sr-only">{status ? t[status] : ''}</p>

      {loadError ? (
        <div className="py-10">
          <p role="alert">{t.loadError}</p>
          <button type="button" className={`mt-2 ${actionLink}`} onClick={() => { setLoadError(false); setLoadAttempt((attempt) => attempt + 1); }}>
            {t.retry}
          </button>
        </div>
      ) : looks === null ? (
        <p role="status" className="py-10 text-sm text-[#6A6258]">{t.loading}</p>
      ) : look ? (
        <div className="pt-4">
          <Link to="/try-ons" className={actionLink}>
            <ArrowLeft aria-hidden="true" className="size-4 rtl:rotate-180" />{t.back}
          </Link>
          <h2 ref={previewHeading} tabIndex={-1} className="mt-3 scroll-mt-20 font-serif-luxury text-3xl leading-tight sm:text-4xl rtl:font-arabic-serif">
            <bdi>{displayTitle(look)}</bdi>
          </h2>
          <div className="mt-4 grid max-w-5xl gap-5 sm:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] sm:items-start sm:gap-9">
            <LookImage key={look.id} image={look.image} alt={`${t.imageAlt} – ${displayTitle(look)}`} fallback={t.unavailableImage} full />
            <div className="min-w-0 pt-1 sm:pt-5">
              <p className="text-sm text-[#6A6258]">{t.color}</p>
              <p className="mt-1 text-base"><bdi>{(isArabic && look.colorAr) || look.color}</bdi></p>
              <time dateTime={new Date(look.createdAt).toISOString()} className="mt-3 block text-sm text-[#6A6258]">{date.format(look.createdAt)}</time>
              {!look.colorMatched && <p className="mt-4 border-s-2 border-[#4A0E12]/40 ps-3 text-sm text-[#4A0E12]">{t.colorNotice}</p>}
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Link to={`/product/${encodeURIComponent(look.productSlug)}?color=${encodeURIComponent(look.colorId)}`} className={actionLink}>
                  {t.viewProduct}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
                </Link>
                <button ref={deleteTrigger} type="button" className={actionLink} aria-expanded={confirmation === 'one'} aria-controls={confirmation === 'one' ? 'try-on-delete-confirmation' : undefined} disabled={deleting} onClick={() => confirmation === 'one' ? cancelDelete() : setConfirmation('one')}>
                  {t.remove}
                </button>
              </div>
              {confirmDelete}
            </div>
          </div>
        </div>
      ) : (
        <div className="pt-5">
          {compared.length === 2 && (
            <section className="mb-8 max-w-4xl">
              <div className="flex justify-between items-center mb-3">
                <h2 className="font-serif-luxury text-2xl">{isArabic ? 'مقارنة الإطلالات' : 'Compare looks'}</h2>
                <button className={actionLink} onClick={() => setPair([])}>{isArabic ? 'إغلاق' : 'Close'}</button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {compared.map(item => (
                  <Link key={item.id} to={`/product/${encodeURIComponent(item.productSlug)}?color=${encodeURIComponent(item.colorId)}`}>
                    <LookImage image={item.image} alt={displayTitle(item)} fallback={t.unavailableImage} />
                    <span className="block text-sm mt-2">{displayTitle(item)} · {isArabic && item.colorAr || item.color}</span>
                    <span className={actionLink}>{t.viewProduct}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}
          {id && <p className="mb-5 text-sm text-[#6A6258]">{t.missing}</p>}
          {looks.length === 0 ? (
            <div className="py-10 sm:py-14">
              <h2 className="font-serif-luxury text-3xl leading-tight sm:text-4xl rtl:font-arabic-serif">{t.empty}</h2>
              <p className="mt-3 text-sm text-[#6A6258]">{t.emptyHint}</p>
              <Link to="/collection/all" className={`mt-3 ${actionLink}`}>
                {t.browse}<ArrowRight aria-hidden="true" className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          ) : (
            <>
              <ul className="grid list-none grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-4">
                {looks.map((item) => (
                  <li key={item.id} className="min-w-0">
                    <Link to={{ search: `?look=${encodeURIComponent(item.id)}` }} className={`group block ${focusRing}`}>
                      <LookImage image={item.image} alt="" fallback={t.unavailableImage} />
                      <span dir="auto" className="mt-2 block w-fit text-sm leading-snug underline-offset-4 group-hover:underline sm:text-base">{displayTitle(item)}</span>
                      <time dateTime={new Date(item.createdAt).toISOString()} className="mt-1 block text-xs text-[#6A6258]">{date.format(item.createdAt)}</time>
                    </Link>
                    {looks.length > 1 && <label className="flex items-center gap-2 text-xs min-h-11 cursor-pointer">
                      <input type="checkbox" checked={pair.includes(item.id)} className="size-4 accent-[#4A0E12]"
                        onChange={event => {
                          const next = event.target.checked ? [...pair.slice(-1), item.id] : pair.filter(v => v !== item.id);
                          setPair(next);
                          if (next.length === 2) window.scrollTo(0,0);
                        }} />
                      {isArabic ? 'مقارنة' : 'Compare'} {pair.includes(item.id) && `(${pair.length}/2)`}
                    </label>}
                  </li>
                ))}
              </ul>
              {looks.length > 1 && (
                <div className="mt-7 border-t border-[#4A0E12]/20 pt-3">
                  <button ref={deleteTrigger} type="button" className={`text-sm ${actionLink}`} aria-expanded={confirmation === 'all'} aria-controls={confirmation === 'all' ? 'try-on-delete-confirmation' : undefined} disabled={deleting} onClick={() => confirmation === 'all' ? cancelDelete() : setConfirmation('all')}>
                    {t.clear}
                  </button>
                  {confirmDelete}
                </div>
              )}
            </>
          )}
        </div>
      )}
      {!look && savedIds.length > 0 && <section className="border-t border-black/15 mt-8 pt-6">
        <h2 className="font-serif-luxury text-3xl mb-5">{isArabic ? 'القطع المحفوظة' : 'Saved pieces'}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {savedIds.map(id => {
            const p = getProductById(id);
            return p && <Link key={id} className="text-sm" to={`/product/${p.slug}`}>
              <img src={p.colors[0].images[0]} loading="lazy" alt="" className="w-full aspect-[3/4] object-cover object-top mb-2" />
              {isArabic && p.titleAr || p.title}<span className="block text-xs">{formatPrice(p.price)}</span>
            </Link>;
          })}
        </div>
      </section>}
    </main>
  );
}
