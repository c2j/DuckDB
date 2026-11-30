import { useEffect, useRef, useState } from 'react';
import { TopNav, ReportViewMode } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { ExecutiveSummarySection } from './components/ExecutiveSummarySection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { BenchmarkAndTcoSection } from './components/BenchmarkAndTcoSection';
import { EnterpriseScenariosSection } from './components/EnterpriseScenariosSection';
import { FinanceCasesSection } from './components/FinanceCasesSection';
import { AppendixDeepDiveSection } from './components/AppendixDeepDiveSection';
import { GovernanceDecisionSection } from './components/GovernanceDecisionSection';
import { VersionEvolutionSection } from './components/VersionEvolutionSection';
import { GlossarySection } from './components/GlossarySection';
import { GlossaryProvider } from './components/GlossaryContext';
import { ExportBriefModal } from './components/ExportBriefModal';

function getInitialViewFromUrl(): ReportViewMode {
  if (typeof window === 'undefined') return 'full';
  const params = new URLSearchParams(window.location.search);
  return params.get('view') === 'finance' ? 'finance' : 'full';
}

export default function App() {
  const [activeView, setActiveView] = useState<ReportViewMode>(getInitialViewFromUrl);
  const [exportOpen, setExportOpen] = useState(false);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(getInitialViewFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleSelectView = (view: ReportViewMode, anchorId?: string) => {
    setActiveView(view);
    if (typeof window !== 'undefined') {
      try {
        const url = new URL(window.location.href);
        if (view === 'finance') {
          url.searchParams.set('view', 'finance');
        } else {
          url.searchParams.delete('view');
        }
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      } catch {
        // Ignore history mutation errors when opened from restricted file:// or sandboxed origins
      }
    }
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
    if (anchorId) {
      scrollTimerRef.current = window.setTimeout(() => {
        scrollTimerRef.current = null;
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <GlossaryProvider>
      <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
        <TopNav
          activeView={activeView}
          onSelectView={handleSelectView}
          onOpenExport={() => setExportOpen(true)}
        />

        <main className="flex-1">
          <div
            id={`workspace-panel-${activeView}`}
            role="tabpanel"
            aria-labelledby={`workspace-tab-${activeView}`}
            tabIndex={0}
            className="focus-visible:outline-none"
          >
            {activeView === 'finance' ? (
              <>
                <FinanceCasesSection
                  standaloneMode
                  onBackToFullReport={() => handleSelectView('full', 'summary')}
                />
                <AppendixDeepDiveSection />
              </>
            ) : (
              <>
                <HeroSection />
                <ExecutiveSummarySection />
                <ArchitectureSection />
                <BenchmarkAndTcoSection />
                <EnterpriseScenariosSection />
                <FinanceCasesSection />
                <AppendixDeepDiveSection />
                <GovernanceDecisionSection />
              </>
            )}
          </div>

          {/* Version evolution (1.2 -> 1.5.5 & v2.0 LTS / v2.1) & Plain-Language Glossary at end of report */}
          <VersionEvolutionSection />
          <GlossarySection />
        </main>

        <footer className="border-t border-stone-200 bg-[#F3EFE7] py-8">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-stone-500">
            <div>
              <span className="font-editorial font-medium text-stone-800">
                DuckDB 企业级应用研究报告
              </span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>面向现代湖仓与金融数据工程团队的架构参考</span>
            </div>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => scrollToSection('version-evolution')}
                className="hover:text-stone-900 transition-colors cursor-pointer"
              >
                后续版本简介
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('glossary')}
                className="hover:text-stone-900 transition-colors cursor-pointer"
              >
                术语词典
              </button>
              <button
                type="button"
                onClick={() => handleSelectView('finance')}
                className="hover:text-stone-900 transition-colors cursor-pointer"
              >
                金融案例专页
              </button>
              <button
                type="button"
                onClick={() => handleSelectView('full', 'summary')}
                className="hover:text-stone-900 transition-colors cursor-pointer"
              >
                回到报告顶部
              </button>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="hover:text-stone-900 transition-colors cursor-pointer"
              >
                导出报告简报
              </button>
            </div>
          </div>
        </footer>

        <ExportBriefModal isOpen={exportOpen} onClose={() => setExportOpen(false)} />
      </div>
    </GlossaryProvider>
  );
}
