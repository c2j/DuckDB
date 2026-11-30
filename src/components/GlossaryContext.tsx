import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { GLOSSARY_TERMS, GlossaryTerm } from '../data/glossaryData';
import { ArrowDownRight, X } from 'lucide-react';

interface HoverPreviewState {
  triggerId: string;
  term: GlossaryTerm;
  left: number;
  top?: number;
  bottom?: number;
}

interface GlossaryActionsValue {
  jumpToTerm: (termId: string) => void;
  returnToOrigin: () => void;
  clearHighlight: () => void;
  scheduleHoverPreview: (
    term: GlossaryTerm,
    targetEl: HTMLElement,
    triggerId: string
  ) => void;
  cancelHoverPreview: () => void;
  dismissHoverPreviewImmediate: () => void;
}

interface GlossaryStateValue {
  highlightedTermId: string | null;
  returnY: number | null;
  activeTooltipTriggerId: string | null;
}

const GlossaryActionsContext = createContext<GlossaryActionsValue>({
  jumpToTerm: () => {},
  returnToOrigin: () => {},
  clearHighlight: () => {},
  scheduleHoverPreview: () => {},
  cancelHoverPreview: () => {},
  dismissHoverPreviewImmediate: () => {},
});

const GlossaryStateContext = createContext<GlossaryStateValue>({
  highlightedTermId: null,
  returnY: null,
  activeTooltipTriggerId: null,
});

const HOVER_DELAY_MS = 2000;
const CLOSE_GRACE_MS = 180;

const termById = new Map<string, GlossaryTerm>(
  GLOSSARY_TERMS.map((item) => [item.id, item])
);

export const GlossaryProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [highlightedTermId, setHighlightedTermId] = useState<string | null>(
    null
  );
  const [returnY, setReturnY] = useState<number | null>(null);
  const [preview, setPreview] = useState<HoverPreviewState | null>(null);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const jumpTimerRef = useRef<number | null>(null);
  const activeTargetElRef = useRef<HTMLElement | null>(null);

  const clearDescribedBy = useCallback(() => {
    if (activeTargetElRef.current) {
      activeTargetElRef.current.removeAttribute('aria-describedby');
      activeTargetElRef.current = null;
    }
  }, []);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const dismissHoverPreviewImmediate = useCallback(() => {
    clearTimers();
    clearDescribedBy();
    setPreview(null);
  }, [clearTimers, clearDescribedBy]);

  const scheduleHoverPreview = useCallback(
    (term: GlossaryTerm, targetEl: HTMLElement, triggerId: string) => {
      clearTimers();

      openTimerRef.current = window.setTimeout(() => {
        if (!document.body.contains(targetEl)) return;
        const rect = targetEl.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;

        const popoverWidth = Math.min(380, window.innerWidth - 24);
        const desiredLeft = rect.left + rect.width / 2 - popoverWidth / 2;
        const clampedLeft = Math.max(
          12,
          Math.min(desiredLeft, window.innerWidth - popoverWidth - 12)
        );

        const spaceAbove = rect.top;
        const spaceBelow = window.innerHeight - rect.bottom;
        const placeAbove = spaceAbove >= 300 || spaceAbove > spaceBelow;

        clearDescribedBy();
        targetEl.setAttribute('aria-describedby', 'glossary-hover-tooltip');
        activeTargetElRef.current = targetEl;

        setPreview({
          triggerId,
          term: termById.get(term.id) ?? term,
          left: clampedLeft,
          ...(placeAbove
            ? { bottom: window.innerHeight - rect.top + 8 }
            : { top: rect.bottom + 8 }),
        });
      }, HOVER_DELAY_MS);
    },
    [clearTimers, clearDescribedBy]
  );

  const cancelHoverPreview = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      clearDescribedBy();
      setPreview(null);
      closeTimerRef.current = null;
    }, CLOSE_GRACE_MS);
  }, [clearDescribedBy]);

  const keepPreviewOpen = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const jumpToTerm = useCallback(
    (termId: string) => {
      dismissHoverPreviewImmediate();
      setReturnY(window.scrollY);
      setHighlightedTermId(termId);

      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
      }
      jumpTimerRef.current = window.setTimeout(() => {
        jumpTimerRef.current = null;
        const target = document.getElementById(`term-${termId}`);
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'center' });
          target.focus({ preventScroll: true });
        } else {
          const glossary = document.getElementById('glossary');
          glossary?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 30);
    },
    [dismissHoverPreviewImmediate]
  );

  const returnToOrigin = useCallback(() => {
    setReturnY((prevY) => {
      if (prevY !== null) {
        window.scrollTo({ top: prevY, behavior: 'smooth' });
      }
      return null;
    });
  }, []);

  const clearHighlight = useCallback(() => {
    setHighlightedTermId(null);
    setReturnY(null);
  }, []);

  useEffect(() => {
    const handleScrollOrResize = () => {
      dismissHoverPreviewImmediate();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissHoverPreviewImmediate();
      }
    };

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimers();
      if (jumpTimerRef.current !== null) {
        window.clearTimeout(jumpTimerRef.current);
        jumpTimerRef.current = null;
      }
      clearDescribedBy();
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [clearTimers, clearDescribedBy, dismissHoverPreviewImmediate]);

  const activeTooltipTriggerId = preview ? preview.triggerId : null;

  const actionsValue = useMemo<GlossaryActionsValue>(
    () => ({
      jumpToTerm,
      returnToOrigin,
      clearHighlight,
      scheduleHoverPreview,
      cancelHoverPreview,
      dismissHoverPreviewImmediate,
    }),
    [
      jumpToTerm,
      returnToOrigin,
      clearHighlight,
      scheduleHoverPreview,
      cancelHoverPreview,
      dismissHoverPreviewImmediate,
    ]
  );

  const stateValue = useMemo<GlossaryStateValue>(
    () => ({
      highlightedTermId,
      returnY,
      activeTooltipTriggerId,
    }),
    [highlightedTermId, returnY, activeTooltipTriggerId]
  );

  return (
    <GlossaryActionsContext.Provider value={actionsValue}>
      <GlossaryStateContext.Provider value={stateValue}>
        {children}

        {preview && (
          <div
            id="glossary-hover-tooltip"
            role="tooltip"
            onMouseEnter={keepPreviewOpen}
            onMouseLeave={cancelHoverPreview}
            style={{
              left: `${preview.left}px`,
              top: preview.top !== undefined ? `${preview.top}px` : undefined,
              bottom:
                preview.bottom !== undefined ? `${preview.bottom}px` : undefined,
              width: `${Math.min(380, window.innerWidth - 24)}px`,
            }}
            className="fixed z-50 bg-[#FBF9F5] border border-stone-300 rounded-lg shadow-xl p-4 text-left"
          >
            <div className="flex items-start justify-between gap-3 pb-2.5 border-b border-stone-200">
              <div className="min-w-0">
                <div className="text-[11px] text-amber-800 font-medium">
                  {preview.term.categoryLabel}
                </div>
                <div className="font-editorial text-base font-semibold text-stone-900 leading-snug">
                  {preview.term.term}
                </div>
                <div className="text-[11px] font-mono text-stone-500 truncate">
                  {preview.term.fullName}
                </div>
              </div>
              <button
                type="button"
                onClick={dismissHoverPreviewImmediate}
                aria-label="关闭术语预览"
                className="p-1 text-stone-400 hover:text-stone-700 rounded transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-3 space-y-2 text-xs leading-relaxed max-h-[45vh] overflow-y-auto pr-0.5">
              <div>
                <span className="font-semibold text-amber-900">通俗理解：</span>
                <span className="text-stone-700">{preview.term.plainAnalogy}</span>
              </div>
              <div className="pt-1.5 border-t border-stone-200/70">
                <span className="font-semibold text-stone-900">专业解释：</span>
                <span className="text-stone-700">
                  {preview.term.technicalDefinition}
                </span>
              </div>
              <div className="pt-1.5 border-t border-stone-200/70">
                <span className="font-semibold text-stone-800">业务意义：</span>
                <span className="text-stone-600">
                  {preview.term.businessValue}
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-stone-200 flex items-center justify-between gap-2">
              <span className="text-[11px] text-stone-400">
                点击词条可直接跳转
              </span>
              <button
                type="button"
                onClick={() => jumpToTerm(preview.term.id)}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-900 hover:text-amber-700 transition-colors cursor-pointer"
              >
                <span>定位文末完整词典</span>
                <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </GlossaryStateContext.Provider>
    </GlossaryActionsContext.Provider>
  );
};

export const useGlossaryActions = () => useContext(GlossaryActionsContext);

export const useGlossary = () => {
  const actions = useContext(GlossaryActionsContext);
  const state = useContext(GlossaryStateContext);
  return { ...actions, ...state };
};
