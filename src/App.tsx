import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import {
  PotteryFlyerCanvas,
  THEME_OPTIONS,
  type FlyerContentData,
} from './components/PotteryFlyerCanvas';
import type { HostContext, HostTier, PaperSize, ThemeId, ToastNotice } from './types/print';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const TOOL_TITLE = 'Creative Pottery Class Flyer Maker';
const TOOL_SUBTITLE = 'Customize headline, schedule, address, fee, RSVP & print styles';
const TOOL_SLUG = 'creative-pottery-class-flyer-maker';

interface PotteryFlyerFormState extends FlyerContentData, Record<string, unknown> {
  paperSize: PaperSize;
  themeId: ThemeId;
}

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);
const SHEET_PAGE_COUNT = 1;

const FIELD_LIMITS = {
  introLine: 50,
  headlineLine1: 20,
  headlineLine2: 20,
  scheduleDays: 48,
  scheduleTime: 36,
  addressLine1: 48,
  addressLine2: 48,
  feeNote: 56,
  rsvpContact: 64,
  ctaText: 32,
} as const;

const DEFAULT_FORM_STATE: PotteryFlyerFormState = {
  introLine: 'Come and join us in our',
  headlineLine1: 'POTTERY',
  headlineLine2: 'CLASS',
  scheduleDays: 'Every Tuesday and Thursday',
  scheduleTime: '6 p.m. - 8 p.m.',
  addressLine1: '123 Anywhere St.,',
  addressLine2: 'Any City, ST 12345',
  feeNote: '$45 / session · Clay & kiln firing included',
  rsvpContact: 'RSVP: hello@claystudio.com · (555) 234-5678',
  ctaText: 'SEE YOU THERE!',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((option) => option.id));

function sanitizeText(value: unknown, fallback: string, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : fallback;
}

function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: PotteryFlyerFormState
): PotteryFlyerFormState {
  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;
  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    introLine: sanitizeText(raw.introLine, defaults.introLine, FIELD_LIMITS.introLine),
    headlineLine1: sanitizeText(
      raw.headlineLine1,
      defaults.headlineLine1,
      FIELD_LIMITS.headlineLine1
    ),
    headlineLine2: sanitizeText(
      raw.headlineLine2,
      defaults.headlineLine2,
      FIELD_LIMITS.headlineLine2
    ),
    scheduleDays: sanitizeText(
      raw.scheduleDays,
      defaults.scheduleDays,
      FIELD_LIMITS.scheduleDays
    ),
    scheduleTime: sanitizeText(
      raw.scheduleTime,
      defaults.scheduleTime,
      FIELD_LIMITS.scheduleTime
    ),
    addressLine1: sanitizeText(
      raw.addressLine1,
      defaults.addressLine1,
      FIELD_LIMITS.addressLine1
    ),
    addressLine2: sanitizeText(
      raw.addressLine2,
      defaults.addressLine2,
      FIELD_LIMITS.addressLine2
    ),
    feeNote: sanitizeText(raw.feeNote, defaults.feeNote, FIELD_LIMITS.feeNote),
    rsvpContact: sanitizeText(
      raw.rsvpContact,
      defaults.rsvpContact,
      FIELD_LIMITS.rsvpContact
    ),
    ctaText: sanitizeText(raw.ctaText, defaults.ctaText, FIELD_LIMITS.ctaText),
    paperSize,
    themeId,
  };
}

function toSafeFilename(headlineLine1: string, headlineLine2: string): string {
  const combined = `${headlineLine1} ${headlineLine2}`.trim();
  const slug = combined
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug ? `${slug}-flyer` : TOOL_SLUG}.pdf`;
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

export default function App() {
  const [formState, setFormState] = usePersistedFormState(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );
  const {
    introLine,
    headlineLine1,
    headlineLine2,
    scheduleDays,
    scheduleTime,
    addressLine1,
    addressLine2,
    feeNote,
    rsvpContact,
    ctaText,
    paperSize,
    themeId,
  } = formState;
  const pageCount = SHEET_PAGE_COUNT;

  const updateFormField = useCallback(
    <K extends keyof PotteryFlyerFormState>(field: K, value: PotteryFlyerFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Flyer reset',
      detail: 'Restored default pottery class details, US Letter size, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const paper = PAPER_CONFIGS[paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const flyerContent: FlyerContentData = useMemo(
    () => ({
      introLine,
      headlineLine1,
      headlineLine2,
      scheduleDays,
      scheduleTime,
      addressLine1,
      addressLine2,
      feeNote,
      rsvpContact,
      ctaText,
    }),
    [
      introLine,
      headlineLine1,
      headlineLine2,
      scheduleDays,
      scheduleTime,
      addressLine1,
      addressLine2,
      feeNote,
      rsvpContact,
      ctaText,
    ]
  );

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(headlineLine1, headlineLine2);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector flyer for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        {/* Paper Size Selector (top bar across desktop & mobile) */}
        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const controls = (
    <>
      {/* 1. Headline & Intro */}
      <section aria-labelledby="section-headline" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-headline" className="text-xs font-semibold text-slate-900">
            1. Headline &amp; Intro
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-intro" className="text-xs font-medium text-slate-700">
              Intro Line
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {introLine.length}/{FIELD_LIMITS.introLine}
            </span>
          </div>
          <input
            id="flyer-intro"
            type="text"
            value={introLine}
            maxLength={FIELD_LIMITS.introLine}
            onChange={(e) => updateFormField('introLine', e.target.value)}
            placeholder="Come and join us in our"
            className={INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="flyer-h1" className="text-xs font-medium text-slate-700">
                Headline Line 1
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headlineLine1.length}/{FIELD_LIMITS.headlineLine1}
              </span>
            </div>
            <input
              id="flyer-h1"
              type="text"
              value={headlineLine1}
              maxLength={FIELD_LIMITS.headlineLine1}
              onChange={(e) => updateFormField('headlineLine1', e.target.value)}
              placeholder="POTTERY"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="flyer-h2" className="text-xs font-medium text-slate-700">
                Headline Line 2
              </label>
              <span className="text-[11px] text-slate-400 font-mono font-tabular">
                {headlineLine2.length}/{FIELD_LIMITS.headlineLine2}
              </span>
            </div>
            <input
              id="flyer-h2"
              type="text"
              value={headlineLine2}
              maxLength={FIELD_LIMITS.headlineLine2}
              onChange={(e) => updateFormField('headlineLine2', e.target.value)}
              placeholder="CLASS"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-cta" className="text-xs font-medium text-slate-700">
              Closing Call-to-Action
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {ctaText.length}/{FIELD_LIMITS.ctaText}
            </span>
          </div>
          <input
            id="flyer-cta"
            type="text"
            value={ctaText}
            maxLength={FIELD_LIMITS.ctaText}
            onChange={(e) => updateFormField('ctaText', e.target.value)}
            placeholder="SEE YOU THERE!"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Schedule & Location */}
      <section aria-labelledby="section-schedule" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-schedule" className="text-xs font-semibold text-slate-900">
            2. Schedule &amp; Location
          </h2>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-days" className="text-xs font-medium text-slate-700">
              Class Days
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {scheduleDays.length}/{FIELD_LIMITS.scheduleDays}
            </span>
          </div>
          <input
            id="flyer-days"
            type="text"
            value={scheduleDays}
            maxLength={FIELD_LIMITS.scheduleDays}
            onChange={(e) => updateFormField('scheduleDays', e.target.value)}
            placeholder="Every Tuesday and Thursday"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-time" className="text-xs font-medium text-slate-700">
              Class Time
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {scheduleTime.length}/{FIELD_LIMITS.scheduleTime}
            </span>
          </div>
          <input
            id="flyer-time"
            type="text"
            value={scheduleTime}
            maxLength={FIELD_LIMITS.scheduleTime}
            onChange={(e) => updateFormField('scheduleTime', e.target.value)}
            placeholder="6 p.m. - 8 p.m."
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-addr1" className="text-xs font-medium text-slate-700">
              Address Line 1
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {addressLine1.length}/{FIELD_LIMITS.addressLine1}
            </span>
          </div>
          <input
            id="flyer-addr1"
            type="text"
            value={addressLine1}
            maxLength={FIELD_LIMITS.addressLine1}
            onChange={(e) => updateFormField('addressLine1', e.target.value)}
            placeholder="123 Anywhere St.,"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-addr2" className="text-xs font-medium text-slate-700">
              Address Line 2
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {addressLine2.length}/{FIELD_LIMITS.addressLine2}
            </span>
          </div>
          <input
            id="flyer-addr2"
            type="text"
            value={addressLine2}
            maxLength={FIELD_LIMITS.addressLine2}
            onChange={(e) => updateFormField('addressLine2', e.target.value)}
            placeholder="Any City, ST 12345"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Optional Fee & Registration */}
      <section aria-labelledby="section-registration" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-registration" className="text-xs font-semibold text-slate-900">
            3. Fee &amp; Registration
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Optional · leave blank to hide
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-fee" className="text-xs font-medium text-slate-700">
              Class Fee &amp; Materials
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {feeNote.length}/{FIELD_LIMITS.feeNote}
            </span>
          </div>
          <input
            id="flyer-fee"
            type="text"
            value={feeNote}
            maxLength={FIELD_LIMITS.feeNote}
            onChange={(e) => updateFormField('feeNote', e.target.value)}
            placeholder="$45 / session · Clay & kiln firing included"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="flyer-rsvp" className="text-xs font-medium text-slate-700">
              RSVP / Contact Info
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {rsvpContact.length}/{FIELD_LIMITS.rsvpContact}
            </span>
          </div>
          <input
            id="flyer-rsvp"
            type="text"
            value={rsvpContact}
            maxLength={FIELD_LIMITS.rsvpContact}
            onChange={(e) => updateFormField('rsvpContact', e.target.value)}
            placeholder="RSVP: hello@claystudio.com · (555) 234-5678"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            4. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                {/* Left Swatch Preview Tile */}
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Paper Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 32–80 lb (120–220 gsm) matte paper or cardstock
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; in your PDF viewer so
          all 14 ceramic border illustrations keep exact margins and balance.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Match Paper to Your Theme
          </strong>
          Use matte cardstock for full-bleed color themes (Terracotta Clay, Sage Kiln, Cobalt
          Ceramic), or standard copy paper for Ink Saver bulletin handouts.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp 36 pt Safe Margins
          </strong>
          All pottery artwork and typography stay inside a 0.5 in (12.7 mm) safe margin so nothing
          clips on standard home or print-shop printers.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <PotteryFlyerCanvas
          content={flyerContent}
          paper={paper}
          themeId={themeId}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
