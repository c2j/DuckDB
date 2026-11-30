import React, { useMemo, useState } from 'react';
import { GLOSSARY_TERMS, GlossaryCategory } from '../data/glossaryData';
import { useGlossary } from './GlossaryContext';
import { ArrowUp, BookMarked, Search } from 'lucide-react';

const CATEGORY_FILTERS: { key: 'all' | GlossaryCategory; label: string }[] = [
  { key: 'all', label: '全部术语' },
  { key: 'core', label: '基础架构' },
  { key: 'storage', label: '存储与湖仓' },
  { key: 'finance', label: '金融与算法' },
  { key: 'ops', label: '云与运维' },
];

export const GlossarySection: React.FC = () => {
  const { highlightedTermId, returnY, returnToOrigin, clearHighlight } = useGlossary();
  const [category, setCategory] = useState<'all' | GlossaryCategory>('all');
  const [query, setQuery] = useState('');

  const filteredTerms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      // When user jumped directly to a term, make sure it stays visible even if filter was active
      if (highlightedTermId === item.id) return true;
      const matchesCategory = category === 'all' || item.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.aliases.some((alias) => alias.toLowerCase().includes(q)) ||
        item.plainAnalogy.toLowerCase().includes(q) ||
        item.technicalDefinition.toLowerCase().includes(q) ||
        item.businessValue.toLowerCase().includes(q)
      );
    });
  }, [category, query, highlightedTermId]);

  return (
    <section
      id="glossary"
      className="py-16 border-t border-stone-200 bg-[#F7F4EE]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-medium tracking-wider text-amber-800">
              <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
              <span>09. 专业术语与通俗词典</span>
            </div>
            <h2 className="mt-2 font-editorial text-2xl sm:text-3xl font-semibold text-stone-900 text-balance">
              专业术语双视角对照词典（通俗类比与工程定义）
            </h2>
            <p className="mt-3 text-[15px] text-stone-600 leading-relaxed">
              正文中带有虚线下划线的技术词汇支持点击直接跳转至此处，鼠标悬浮停留 2 秒也可直接浮现解释卡片。每项术语均提供“通俗理解 + 专业解释 + 业务意义”三层对照，兼顾业务决策团队快速读懂与研发架构团队精确对齐技术口径。
            </p>
          </div>

          {returnY !== null && (
            <button
              type="button"
              onClick={returnToOrigin}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#FBF9F5] bg-stone-900 hover:bg-stone-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>返回刚才阅读位置</span>
            </button>
          )}
        </div>

        {/* Category Filter & Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div
            role="group"
            aria-label="术语分类筛选"
            className="flex flex-wrap gap-1.5 p-1 bg-[#EBE6DF] border border-stone-200 rounded-md w-fit max-w-full"
          >
            {CATEGORY_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                aria-pressed={category === f.key}
                onClick={() => {
                  clearHighlight();
                  setCategory(f.key);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === f.key
                    ? 'bg-white text-stone-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                clearHighlight();
                setQuery(e.target.value);
              }}
              placeholder="检索术语（如 HTAP、Parquet...）"
              aria-label="检索专业术语"
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-800 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700"
            />
          </div>
        </div>

        {/* Terms Grid */}
        {filteredTerms.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-lg p-10 text-center">
            <p className="text-sm text-stone-600">未找到匹配的术语词条。</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
              className="mt-3 px-4 py-1.5 text-xs font-medium text-amber-900 border border-stone-300 rounded-md hover:bg-stone-50 cursor-pointer"
            >
              重置筛选条件
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredTerms.map((item) => {
              const isHighlighted = highlightedTermId === item.id;
              return (
                <article
                  key={item.id}
                  id={`term-${item.id}`}
                  tabIndex={-1}
                  className={`scroll-mt-24 rounded-lg border p-5 sm:p-6 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-700 ${
                    isHighlighted
                      ? 'bg-amber-50/70 border-amber-700 shadow-sm'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4 pb-3 border-b border-stone-200/80">
                    <div>
                      <div className="text-[11px] text-stone-500">
                        {item.categoryLabel}
                      </div>
                      <h3 className="mt-0.5 font-editorial text-lg font-semibold text-stone-900">
                        {item.term}
                      </h3>
                      <div className="mt-0.5 text-xs font-mono text-stone-500">
                        {item.fullName}
                      </div>
                    </div>

                    {isHighlighted && returnY !== null && (
                      <button
                        type="button"
                        onClick={returnToOrigin}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-amber-900 bg-white border border-amber-300 hover:bg-amber-50 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ArrowUp className="w-3 h-3" aria-hidden="true" />
                        <span>返回原文</span>
                      </button>
                    )}
                  </div>

                  <div className="mt-4 space-y-2.5 text-xs sm:text-[13px] leading-relaxed">
                    <div>
                      <span className="font-semibold text-amber-900">通俗理解：</span>
                      <span className="text-stone-700">{item.plainAnalogy}</span>
                    </div>
                    <div className="pt-2 border-t border-stone-100">
                      <span className="font-semibold text-stone-900">专业解释：</span>
                      <span className="text-stone-700">{item.technicalDefinition}</span>
                    </div>
                    <div className="pt-2 border-t border-stone-100">
                      <span className="font-semibold text-stone-800">业务意义：</span>
                      <span className="text-stone-600">{item.businessValue}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
