import { useCallback, useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { PortfolioProvider } from './context/PortfolioContext';
import { HomePage } from './pages/HomePage';
import { AdminPage } from './pages/AdminPage';

function isAdminPath(pathname: string) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [adminView, setAdminView] = useState(() => isAdminPath(window.location.pathname));

  useEffect(() => {
    const handlePopState = () => {
      setAdminView(isAdminPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setAdminView(isAdminPath(path));
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <PortfolioProvider>
      <AuthProvider>
        {adminView ? (
          <AdminPage onBack={() => navigate('/')} />
        ) : (
          <HomePage onOpenAdmin={() => navigate('/admin')} />
        )}
      </AuthProvider>
    </PortfolioProvider>
  );
}
