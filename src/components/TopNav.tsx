import React, { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';

export type ReportViewMode = 'full' | 'finance';

interface TopNavProps {
  activeView: ReportViewMode;
  onSelectView: (view: ReportViewMode, anchorId?: string) => void;
  onOpenExport: () => void;
}

const NAV_ITEMS: { id: string; label: string; view: ReportViewMode }[] = [
  { id: 'summary', label: '研究摘要', view: 'full' },
  { id: 'architecture', label: '架构内核', view: 'full' },
  { id: 'benchmarks', label: '性能基准', view: 'full' },
  { id: 'finance-cases', label: '金融案例', view: 'finance' },
  { id: 'governance', label: '选型治理', view: 'full' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onSelectView,
  onOpenExport,
}) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0) {
        setProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeView]);

  return (
    <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-stone-200/90">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#summary"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('full', 'summary');
          }}
          className="font-editorial text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm"
        >
          DuckDB 企业级研究报告
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="报告章节导航"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          {NAV_ITEMS.map((item) => {
            const isFinanceActive = item.view === 'finance' && activeView === 'finance';
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectView(item.view, item.view === 'full' ? item.id : undefined);
                }}
                className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 rounded-sm ${
                  isFinanceActive
                    ? 'text-amber-900 border-amber-700 font-semibold'
                    : 'border-transparent hover:text-stone-900 hover:border-amber-700'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-stone-900 hover:bg-stone-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 focus-visible:ring-offset-2"
          >
            <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>导出简报</span>
          </button>
        </div>
      </div>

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
