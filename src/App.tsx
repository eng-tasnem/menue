import { useState, useEffect } from 'react';
import { AppProvider } from '@/context/AppContext';
import { MenuPage } from '@/components/customer/MenuPage';
import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { AdminLogin } from '@/components/admin/AdminLogin';

function AppContent() {
  const [route, setRoute] = useState<string>(() => window.location.hash.slice(1) || 'menu');
  const [adminAuthed, setAdminAuthed] = useState<boolean>(
    () => sessionStorage.getItem('admin_authed') === 'true'
  );

  useEffect(() => {
    const onHashChange = () => {
      setRoute(window.location.hash.slice(1) || 'menu');
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const goAdmin = () => {
    window.location.hash = 'admin';
  };

  const goMenu = () => {
    window.location.hash = 'menu';
  };

  const handleLoginSuccess = () => {
    setAdminAuthed(true);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_authed');
    setAdminAuthed(false);
    goMenu();
  };

  if (route === 'admin') {
    if (adminAuthed) {
      return <AdminDashboard onBack={goMenu} onLogout={handleLogout} />;
    }
    return <AdminLogin onSuccess={handleLoginSuccess} onBack={goMenu} />;
  }

  return <MenuPage onAdminClick={goAdmin} />;
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
