import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronDown, FileDown, Landmark, List } from 'lucide-react';

export type ReportViewMode = 'full' | 'finance';

interface TopNavProps {
  activeView: ReportViewMode;
  onSelectView: (view: ReportViewMode, anchorId?: string) => void;
  onOpenExport: () => void;
}

interface TocItem {
  id: string;
  num: string;
  label: string;
  fullTitle: string;
}

const FULL_TOC_ITEMS: TocItem[] = [
  { id: 'summary', num: '01', label: '摘要', fullTitle: '01. 研究摘要与核心基线' },
  { id: 'architecture', num: '02', label: '架构', fullTitle: '02. 技术内核与架构解析' },
  { id: 'benchmarks', num: '03', label: '性能', fullTitle: '03. 示意性负载模型与连续 TCO 实验室' },
  { id: 'scenarios', num: '04', label: '场景', fullTitle: '04. 企业级落地场景与证据分级' },
  { id: 'finance-cases', num: '05', label: '金融', fullTitle: '05. 金融行业架构与案例专题' },
  { id: 'appendix-deep-dive', num: '06', label: '专题', fullTitle: '06. 对账 · 特征 · RDS/PolarDB · 连通性' },
  { id: 'governance', num: '07', label: '治理', fullTitle: '07. 适用场景、运行规格与生产治理' },
  { id: 'version-evolution', num: '08', label: '版本', fullTitle: '08. 基准升级脉络与后续版本特性' },
  { id: 'glossary', num: '09', label: '词典', fullTitle: '09. 专业术语与通俗词典' },
];

const FINANCE_TOC_ITEMS: TocItem[] = [
  { id: 'finance-cases', num: '专题', label: '金融案例', fullTitle: '金融行业架构与案例分级专题' },
  { id: 'appendix-deep-dive', num: '06', label: '附加专题', fullTitle: '06. 对账 · 特征 · RDS/PolarDB · 连通性' },
  { id: 'version-evolution', num: '08', label: '版本演进', fullTitle: '08. 基准升级脉络与后续版本特性' },
  { id: 'glossary', num: '09', label: '术语词典', fullTitle: '09. 专业术语与通俗词典' },
];

const WORKSPACE_VIEWS: ReportViewMode[] = ['full', 'finance'];

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onSelectView,
  onOpenExport,
}) => {
  const [progress, setProgress] = useState(0);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    activeView === 'finance' ? 'finance-cases' : 'summary'
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const viewTabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tocStripRef = useRef<HTMLDivElement | null>(null);
  const tocItemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const tocItems = useMemo(
    () => (activeView === 'finance' ? FINANCE_TOC_ITEMS : FULL_TOC_ITEMS),
    [activeView]
  );

  useEffect(() => {
    setActiveSectionId(activeView === 'finance' ? 'finance-cases' : 'summary');
    setMobileMenuOpen(false);
  }, [activeView]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, [mobileMenuOpen]);

  // Deterministic scroll-spy & reading progress
  useEffect(() => {
    let rafId: number | null = null;

    const updateScrollState = () => {
      rafId = null;
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      } else {
        setProgress(0);
      }

      if (docHeight > 0 && window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 40) {
        setActiveSectionId(tocItems[tocItems.length - 1].id);
        return;
      }

      let currentId = tocItems[0].id;
      for (const item of tocItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 104) {
          currentId = item.id;
        }
      }
      setActiveSectionId(currentId);
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateScrollState);
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [tocItems]);

  // Keep active chapter visible horizontally when scrolling on narrow desktop viewports
  useEffect(() => {
    const strip = tocStripRef.current;
    const activeLink = tocItemRefs.current[activeSectionId];
    if (!strip || !activeLink) return;

    const stripRect = strip.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();
    if (linkRect.left < stripRect.left + 8 || linkRect.right > stripRect.right - 8) {
      const targetLeft =
        activeLink.offsetLeft - strip.clientWidth / 2 + activeLink.clientWidth / 2;
      strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeSectionId]);

  const handleViewKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = WORKSPACE_VIEWS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      onSelectView(WORKSPACE_VIEWS[nextIdx]);
      viewTabRefs.current[nextIdx]?.focus();
    }
  };

  const handleJumpSection = (anchorId: string) => {
    setMobileMenuOpen(false);
    onSelectView(activeView, anchorId);
  };

  const currentItem = tocItems.find((t) => t.id === activeSectionId) ?? tocItems[0];

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200/90"
    >
      {/* Single-Row Merged Title Bar + Full Chapter Navigation + Icon View Switch + Export */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-3">
        {/* Left: Compact Wordmark */}
        <a
          href="#summary"
          title="DuckDB 企业级应用研究报告（回到顶部）"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('full', 'summary');
          }}
          className="font-editorial text-sm sm:text-base font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm"
        >
          DuckDB 企业级研究
        </a>

        {/* Center (Desktop lg+): Inline Scrollable Chapter Directory with Scroll-Spy */}
        <nav
          ref={tocStripRef}
          aria-label="报告全章节目录导航"
          className="hidden lg:flex items-center gap-0.5 flex-1 min-w-0 justify-center overflow-x-auto no-scrollbar py-1"
        >
          {tocItems.map((item) => {
            const isActive = item.id === activeSectionId;
            return (
              <a
                key={item.id}
                ref={(el) => {
                  tocItemRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                aria-current={isActive ? 'location' : undefined}
                title={item.fullTitle}
                onClick={(e) => {
                  e.preventDefault();
                  handleJumpSection(item.id);
                }}
                className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  isActive
                    ? 'bg-[#F3EFE7] text-amber-900 font-semibold border border-stone-300'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100 border border-transparent'
                }`}
              >
                <span
                  className={`font-mono text-[10px] ${
                    isActive ? 'text-amber-800 font-semibold' : 'text-stone-400'
                  }`}
                >
                  {item.num}
                </span>
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: Mobile TOC Trigger + Icon View Switch + Export CTA */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Mobile / Tablet (<lg) Current Chapter & Directory Dropdown Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls={mobileMenuOpen ? 'mobile-toc-drawer' : undefined}
            aria-label="展开章节目录"
            className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-stone-800 bg-[#F3EFE7] hover:bg-stone-200/80 border border-stone-300 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700"
          >
            <List className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
            <span className="font-mono text-[11px] text-amber-900">{currentItem.num}</span>
            <span className="max-w-[72px] truncate">{currentItem.label}</span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-stone-500 transition-transform shrink-0 ${
                mobileMenuOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {/* Icon Toggle Switch: Full Report vs Finance Cases View */}
          <div
            role="tablist"
            aria-label="切换阅读视图（完整研究报告 / 金融案例专页）"
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#EFEAE2] border border-stone-200 rounded-md shrink-0"
          >
            <button
              ref={(el) => {
                viewTabRefs.current[0] = el;
              }}
              id="workspace-tab-full"
              type="button"
              role="tab"
              aria-selected={activeView === 'full'}
              aria-controls={activeView === 'full' ? 'workspace-panel-full' : undefined}
              aria-label="完整研究报告（01–09）"
              title="完整研究报告（01–09）"
              tabIndex={activeView === 'full' ? 0 : -1}
              onClick={() => onSelectView('full')}
              onKeyDown={(e) => handleViewKeyDown(e, 0)}
              className={`p-1.5 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                activeView === 'full'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              ref={(el) => {
                viewTabRefs.current[1] = el;
              }}
              id="workspace-tab-finance"
              type="button"
              role="tab"
              aria-selected={activeView === 'finance'}
              aria-controls={activeView === 'finance' ? 'workspace-panel-finance' : undefined}
              aria-label="金融案例专页（Arcesium · 银行 · 量化）"
              title="金融案例专页（Arcesium · 银行 · 量化）"
              tabIndex={activeView === 'finance' ? 0 : -1}
              onClick={() => onSelectView('finance')}
              onKeyDown={(e) => handleViewKeyDown(e, 1)}
              className={`p-1.5 rounded transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                activeView === 'finance'
                  ? 'bg-amber-800 text-[#FBF9F5] shadow-2xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
            >
              <Landmark className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Primary Export CTA */}
          <button
            type="button"
            onClick={onOpenExport}
            title="导出研究报告执行简报"
            aria-label="导出简报"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-medium text-[#FBF9F5] bg-stone-900 hover:bg-stone-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">导出简报</span>
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Directory Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-toc-drawer"
          aria-label="移动端与平板端报告章节目录"
          className="lg:hidden border-t border-stone-200 bg-[#FBF9F5] px-4 py-3 shadow-md max-h-[65vh] overflow-y-auto"
        >
          <div className="text-[11px] font-medium text-stone-500 mb-2">
            {activeView === 'full' ? '完整研究报告章节（01–09）' : '金融案例专页目录'}
          </div>
          <div className="grid grid-cols-1 gap-1">
            {tocItems.map((item) => {
              const isActive = item.id === activeSectionId;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleJumpSection(item.id);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-xs transition-colors ${
                    isActive
                      ? 'bg-[#F3EFE7] text-amber-900 font-semibold border border-stone-300'
                      : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span className="font-mono text-amber-800 w-7 shrink-0">{item.num}</span>
                  <span>{item.fullTitle.replace(/^\d+\.\s*/, '')}</span>
                </a>
              );
            })}
          </div>
        </nav>
      )}

      {/* Subtle reading progress hairline */}
      <div className="w-full h-[2px] bg-stone-200/60 overflow-hidden" aria-hidden="true">
        <div
          className="h-full bg-amber-700 transition-transform duration-150 origin-left"
          style={{ transform: `scaleX(${progress / 100})` }}
        />
      </div>
    </header>
  );
};
