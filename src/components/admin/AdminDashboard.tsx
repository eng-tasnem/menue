import { useState } from 'react';
import { AdminLayout, type AdminTab } from './AdminLayout';
import { Analytics } from './Analytics';
import { MenuManager } from './MenuManager';
import { QRGenerator } from './QRGenerator';
import { SettingsPanel } from './Settings';

interface AdminDashboardProps {
  onBack: () => void;
  onLogout: () => void;
}

export function AdminDashboard({ onBack, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');

  return (
    <AdminLayout activeTab={activeTab} onTabChange={setActiveTab} onBack={onBack} onLogout={onLogout}>
      {activeTab === 'analytics' && <Analytics />}
      {activeTab === 'menu' && <MenuManager />}
      {activeTab === 'qr' && <QRGenerator />}
      {activeTab === 'settings' && <SettingsPanel />}
    </AdminLayout>
  );
}
