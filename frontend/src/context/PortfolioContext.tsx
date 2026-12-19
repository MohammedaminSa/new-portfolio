import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { api } from '../api/client';
import { FALLBACK_SNAPSHOT, type PortfolioSnapshot } from '../data/portfolio';

type DataSource = 'api' | 'fallback';

interface PortfolioContextValue {
  data: PortfolioSnapshot;
  loading: boolean;
  source: DataSource;
  refresh: () => Promise<void>;
  setData: (next: PortfolioSnapshot) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioSnapshot>(FALLBACK_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<DataSource>('fallback');

  const refresh = useCallback(async () => {
    try {
      const snapshot = await api.getPortfolio();
      setData(snapshot);
      setSource('api');
    } catch {
      // Gracefully keep fallback content when backend API is offline or unseeded
      setSource('fallback');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({ data, loading, source, refresh, setData }),
    [data, loading, source, refresh]
  );

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
