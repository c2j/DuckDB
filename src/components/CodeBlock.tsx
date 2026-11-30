import React from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import { useCopy } from '../hooks/useCopy';

interface CodeBlockProps {
  title: string;
  code: string;
  language?: string;
  copyLabel?: string;
  titleClassName?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  title,
  code,
  language,
  copyLabel = '复制代码',
  titleClassName = 'text-xs font-mono text-stone-300 truncate',
}) => {
  const { copied, copyError, copyText } = useCopy();

  return (
    <div className="bg-[#1C1917] text-stone-100 rounded-md border border-stone-800 overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#262220] border-b border-stone-800">
        <div className="flex items-center gap-2 min-w-0">
          {language && (
            <span className="text-[10px] font-mono uppercase tracking-wide text-amber-400/90 shrink-0">
              {language}
            </span>
          )}
          <span className={titleClassName}>{title}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {copyError && (
            <span
              role="status"
              className="inline-flex items-center gap-1 text-[11px] text-amber-300"
            >
              <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>复制受限，请手动 Ctrl+C</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => copyText(code)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-stone-300 hover:text-white bg-stone-800 hover:bg-stone-700 rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copyLabel}</span>
              </>
            )}
          </button>
        </div>
      </div>
      <pre className="p-4 overflow-x-auto text-xs sm:text-[13px] font-mono leading-relaxed text-stone-200">
        <code>{code}</code>
      </pre>
    </div>
  );
};
