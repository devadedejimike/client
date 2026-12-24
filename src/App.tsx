import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { RequireAuth } from './components/Guards';
import { DashboardLayout } from './components/DashboardLayout';
import { PublicLayout } from './components/public/PublicLayout';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { SecurityPage } from './pages/public/SecurityPage';
import { ContactPage } from './pages/public/ContactPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminFilesPage } from './pages/admin/AdminFilesPage';
import { AdminBlockchainPage } from './pages/admin/AdminBlockchainPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminDownloadsPage } from './pages/admin/AdminDownloadsPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { UserDashboardPage } from './pages/user/UserDashboardPage';
import { UserUploadPage } from './pages/user/UserUploadPage';
import { UserSentFilesPage } from './pages/user/UserSentFilesPage';
import { UserReceivedFilesPage } from './pages/user/UserReceivedFilesPage';
import { ProfilePage } from './pages/user/ProfilePage';

function DashboardRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/dashboard'} replace />;
}

export default function App() {
  return (
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<DashboardRedirect />} />

      <Route
        element={
          <RequireAuth>
            <DashboardLayout />
          </RequireAuth>
        }
      >
        {/* Admin routes */}
        <Route path="/admin/dashboard" element={<RequireAuth roles={['admin']}><AdminDashboardPage /></RequireAuth>} />
        <Route path="/admin/users" element={<RequireAuth roles={['admin']}><AdminUsersPage /></RequireAuth>} />
        <Route path="/admin/files" element={<RequireAuth roles={['admin']}><AdminFilesPage /></RequireAuth>} />
        <Route path="/admin/blockchain" element={<RequireAuth roles={['admin']}><AdminBlockchainPage /></RequireAuth>} />
        <Route path="/admin/audit-logs" element={<RequireAuth roles={['admin']}><AdminAuditLogsPage /></RequireAuth>} />
        <Route path="/admin/downloads" element={<RequireAuth roles={['admin']}><AdminDownloadsPage /></RequireAuth>} />
        <Route path="/admin/reports" element={<RequireAuth roles={['admin']}><AdminReportsPage /></RequireAuth>} />

        {/* User routes */}
        <Route path="/dashboard" element={<RequireAuth><UserDashboardPage /></RequireAuth>} />
        <Route path="/upload" element={<RequireAuth><UserUploadPage /></RequireAuth>} />
        <Route path="/sent" element={<RequireAuth><UserSentFilesPage /></RequireAuth>} />
        <Route path="/received" element={<RequireAuth><UserReceivedFilesPage /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
