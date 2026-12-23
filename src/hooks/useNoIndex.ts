import { useEffect } from 'react';

/** Keep private routes such as /admin and /secret out of search engines. */
export function useNoIndex(): void {
  useEffect(() => {
    const existing = document.querySelector('meta[name="robots"]');
    const previous = existing?.getAttribute('content') ?? null;
    let meta = existing;
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'robots');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', 'noindex, nofollow');
    return () => {
      if (!existing && meta?.parentNode) meta.parentNode.removeChild(meta);
      else if (existing && previous !== null) existing.setAttribute('content', previous);
    };
  }, []);
}
