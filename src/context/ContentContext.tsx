import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { defaultContent } from '../content/site';
import { loadSiteContent } from '../lib/api';
import { applyTheme } from '../lib/utils';
import type { SiteContent } from '../types/content';

interface ContentContextValue {
  content: SiteContent;
  loading: boolean;
  error: string | null;
  source: 'defaults' | 'supabase';
  refresh: () => Promise<void>;
  replaceContent: (next: SiteContent) => void;
}

const ContentContext = createContext<ContentContextValue | null>(null);

function cloneDefaults(): SiteContent {
  return typeof structuredClone === 'function'
    ? structuredClone(defaultContent)
    : (JSON.parse(JSON.stringify(defaultContent)) as SiteContent);
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(() => cloneDefaults());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<'defaults' | 'supabase'>('defaults');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const loaded = await loadSiteContent();
      setContent(loaded.content);
      setSource(loaded.source);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load saved content.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    applyTheme(content.theme);
  }, [content.theme]);

  const value = useMemo<ContentContextValue>(
    () => ({ content, loading, error, source, refresh, replaceContent: setContent }),
    [content, loading, error, source, refresh]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent(): ContentContextValue {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent must be used inside ContentProvider');
  return context;
}
