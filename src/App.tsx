import React, { useRef, useState } from 'react';
import { TopNav, ReportViewMode } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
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

const WORKSPACE_VIEWS: ReportViewMode[] = ['full', 'finance'];

export default function App() {
  const [activeView, setActiveView] = useState<ReportViewMode>('full');
  const [exportOpen, setExportOpen] = useState(false);
  const workspaceTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleWorkspaceKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const count = WORKSPACE_VIEWS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      handleSelectView(WORKSPACE_VIEWS[nextIdx]);
      workspaceTabRefs.current[nextIdx]?.focus();
    }
  };

  const handleSelectView = (view: ReportViewMode, anchorId?: string) => {
    setActiveView(view);
    if (view === 'finance') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (anchorId) {
      setTimeout(() => {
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

        {/* Editorial Workspace Tab Switcher below Top Bar */}
        <div className="border-b border-stone-200 bg-[#F3EFE7]/70">
          <div className="max-w-[1200px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="报告阅读视图切换"
              className="flex items-center gap-1 p-1 bg-[#EBE6DF] rounded-md border border-stone-200/80"
            >
              <button
                ref={(el) => {
                  workspaceTabRefs.current[0] = el;
                }}
                id="workspace-tab-full"
                type="button"
                role="tab"
                aria-selected={activeView === 'full'}
                aria-controls="workspace-panel-full"
                tabIndex={activeView === 'full' ? 0 : -1}
                onClick={() => handleSelectView('full')}
                onKeyDown={(e) => handleWorkspaceKeyDown(e, 0)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  activeView === 'full'
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                完整研究报告
              </button>
              <button
                ref={(el) => {
                  workspaceTabRefs.current[1] = el;
                }}
                id="workspace-tab-finance"
                type="button"
                role="tab"
                aria-selected={activeView === 'finance'}
                aria-controls="workspace-panel-finance"
                tabIndex={activeView === 'finance' ? 0 : -1}
                onClick={() => handleSelectView('finance')}
                onKeyDown={(e) => handleWorkspaceKeyDown(e, 1)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                  activeView === 'finance'
                    ? 'bg-amber-800 text-[#FBF9F5] shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                金融案例专页（Arcesium · 银行 · 量化）
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-stone-500">
              <span className="hidden lg:inline">
                {activeView === 'full'
                  ? '基于 DuckDB 1.5.5 基准研究 · 术语悬停 2 秒预览或点击跳转'
                  : '当前视图：金融行业实证案例专页（术语悬停 2 秒预览或点击跳转）'}
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('version-evolution')}
                className="text-stone-700 hover:text-amber-800 font-medium underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                后续版本前瞻
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('glossary')}
                className="text-amber-900 hover:text-amber-700 font-medium underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
              >
                文末术语词典
              </button>
            </div>
          </div>
        </div>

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
