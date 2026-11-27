import React, { useId, useMemo } from 'react';
import { GLOSSARY_TERMS, GlossaryTerm } from '../data/glossaryData';
import { useGlossary } from './GlossaryContext';

interface TermTextProps {
  text: string;
}

// Build a single longest-match-first lookup map and regex
const aliasToTerm = new Map<string, GlossaryTerm>();
const allAliases: string[] = [];

for (const term of GLOSSARY_TERMS) {
  for (const alias of term.aliases) {
    const key = alias.toLowerCase();
    if (!aliasToTerm.has(key)) {
      aliasToTerm.set(key, term);
      allAliases.push(alias);
    }
  }
}

// Sort longest first so e.g. "Apache Iceberg" matches before "Iceberg"
allAliases.sort((a, b) => b.length - a.length);

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Use word boundary protection for ASCII acronyms while allowing Chinese inline matches
const patternParts = allAliases.map((alias) => {
  const escaped = escapeRegex(alias);
  const isAscii = /^[A-Za-z0-9\- ]+$/.test(alias);
  return isAscii ? `(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])` : escaped;
});

const TERM_REGEX = new RegExp(`(${patternParts.join('|')})`, 'gi');

export const TermText: React.FC<TermTextProps> = React.memo(({ text }) => {
  const baseId = useId();
  const {
    activeTooltipTriggerId,
    jumpToTerm,
    scheduleHoverPreview,
    cancelHoverPreview,
  } = useGlossary();

  const parts = useMemo(() => (text ? text.split(TERM_REGEX) : []), [text]);

  if (!text) return null;

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const matchedTerm = aliasToTerm.get(part.toLowerCase());
        if (!matchedTerm) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }
        const triggerId = `${baseId}-${matchedTerm.id}-${idx}`;
        const isDescribed = activeTooltipTriggerId === triggerId;

        return (
          <a
            key={triggerId}
            href={`#term-${matchedTerm.id}`}
            aria-label={`查看术语解释：${matchedTerm.term}（悬停或聚焦 2 秒预览，点击跳转）`}
            aria-describedby={isDescribed ? 'glossary-hover-tooltip' : undefined}
            onMouseEnter={(e) =>
              scheduleHoverPreview(matchedTerm, e.currentTarget, triggerId)
            }
            onMouseLeave={cancelHoverPreview}
            onFocus={(e) =>
              scheduleHoverPreview(matchedTerm, e.currentTarget, triggerId)
            }
            onBlur={cancelHoverPreview}
            onClick={(e) => {
              e.preventDefault();
              jumpToTerm(matchedTerm.id);
            }}
            className="border-b border-dotted border-amber-700/70 text-stone-900 hover:text-amber-800 hover:border-amber-800 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-amber-700 rounded-xs transition-colors cursor-pointer"
          >
            {part}
          </a>
        );
      })}
    </>
  );
});

TermText.displayName = 'TermText';
