import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import './lib/i18n';
import { loadTranslations } from './lib/i18n';

// Pages - Public
import LandingPage from './pages/public/LandingPage';
import AuthPage from './pages/public/AuthPage';

// Pages - Transporter
import PendingPage from './pages/transporter/PendingPage';
import DashboardPage from './pages/transporter/DashboardPage';
import SlotsPage from './pages/transporter/SlotsPage';
import DocumentsPage from './pages/transporter/DocumentsPage';
import InvoicesPage from './pages/transporter/InvoicesPage';
import ScanPage from './pages/transporter/ScanPage';

// Pages - Admin
import AdminDashboard from './pages/admin/AdminDashboard';
import TruckSlotsPage from './pages/admin/TruckSlotsPage';
import AIAutomationPage from './pages/admin/AIAutomationPage';
import ModerationPage from './pages/admin/ModerationPage';
import MaintenancePage from './pages/admin/MaintenancePage';
import RagAssistant from './pages/admin/RagAssistant';
import GateCheckin from './pages/admin/GateCheckin';
import CmsPage from './pages/admin/CmsPage';
import SupportMessagesPage from './pages/admin/SupportMessagesPage';
import UsersPage from './pages/admin/UsersPage';
import AuditLogPage from './pages/admin/AuditLogPage';
import NoShowScoring from './pages/admin/NoShowScoring';

// Stores
import { useUIStore } from './stores/ui.store';
import { useAuthStore } from './stores/auth.store';

// Route Guards
import PrivateRoute from './components/layout/PrivateRoute';
import AdminRoute from './components/layout/AdminRoute';

function App() {
  const { theme } = useUIStore();
  const { initAuth } = useAuthStore();

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
    // Load translations
    loadTranslations();
    // Initialize auth from local storage
    initAuth();
  }, [theme, initAuth]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--bg-elevated)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-default)',
            borderRadius: '12px',
            fontFamily: "'Outfit', sans-serif",
          },
          success: { iconTheme: { primary: '#22C55E', secondary: '#fff' } },
          error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
        }}
      />
      
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/auth" element={<AuthPage />} />
        
        {/* Transporter Routes */}
        <Route path="/pending" element={<PendingPage />} />
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/dashboard/slots" element={<PrivateRoute><SlotsPage /></PrivateRoute>} />
        <Route path="/dashboard/documents" element={<PrivateRoute><DocumentsPage /></PrivateRoute>} />
        <Route path="/dashboard/invoices" element={<PrivateRoute><InvoicesPage /></PrivateRoute>} />
        <Route path="/dashboard/scan" element={<PrivateRoute><ScanPage /></PrivateRoute>} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
        <Route path="/admin/truck-slots" element={<AdminRoute><TruckSlotsPage /></AdminRoute>} />
        <Route path="/admin/ai-automation" element={<AdminRoute><AIAutomationPage /></AdminRoute>} />
        <Route path="/admin/moderation" element={<AdminRoute><ModerationPage /></AdminRoute>} />
        <Route path="/admin/maintenance" element={<AdminRoute><MaintenancePage /></AdminRoute>} />
        <Route path="/admin/rag-assistant" element={<AdminRoute><RagAssistant /></AdminRoute>} />
        <Route path="/admin/gate-checkin" element={<AdminRoute><GateCheckin /></AdminRoute>} />
        <Route path="/admin/cms" element={<AdminRoute><CmsPage /></AdminRoute>} />
        <Route path="/admin/support-messages" element={<AdminRoute><SupportMessagesPage /></AdminRoute>} />
        <Route path="/admin/users" element={<AdminRoute><UsersPage /></AdminRoute>} />
        <Route path="/admin/audit-log" element={<AdminRoute><AuditLogPage /></AdminRoute>} />
        <Route path="/admin/no-show-scoring" element={<AdminRoute><NoShowScoring /></AdminRoute>} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
