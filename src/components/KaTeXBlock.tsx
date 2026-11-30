import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    katex?: {
      render: (
        tex: string,
        element: HTMLElement,
        options?: { throwOnError?: boolean; displayMode?: boolean }
      ) => void;
    };
  }
}

interface KaTeXBlockProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const KaTeXBlock: React.FC<KaTeXBlockProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const renderMath = () => {
      if (!containerRef.current) return;
      if (window.katex) {
        try {
          window.katex.render(latex, containerRef.current, {
            throwOnError: false,
            displayMode,
          });
        } catch {
          containerRef.current.textContent = latex;
        }
      } else {
        containerRef.current.textContent = latex;
      }
    };

    renderMath();
    // Retry once if KaTeX script finishes loading shortly after mount
    const timer = window.setTimeout(renderMath, 350);
    return () => window.clearTimeout(timer);
  }, [latex, displayMode]);

  return (
    <div
      ref={containerRef}
      className={`overflow-x-auto py-1 font-mono text-[#333333] ${className}`}
    />
  );
};
