import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import DashboardLayout from "@/components/DashboardLayout";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import ProjectManagementPage from "@/pages/ProjectManagementPage";
import ProjectUsersPage from "@/pages/ProjectUsersPage";
import ProjectConversationsPage from "@/pages/ProjectConversationsPage";
import ConversationDetailPage from "@/pages/ConversationDetailPage";
import ProjectMediaPage from "@/pages/ProjectMediaPage";
import ProjectReportsPage from "@/pages/ProjectReportsPage";
import ProjectBlockedUsersPage from "@/pages/ProjectBlockedUsersPage";
import ProjectRealtimePage from "@/pages/ProjectRealtimePage";
import ProjectAnalyticsPage from "@/pages/ProjectAnalyticsPage";
import UsagePage from "@/pages/UsagePage";
import BillingPage from "@/pages/BillingPage";
import LogsPage from "@/pages/LogsPage";
import SettingsPage from "@/pages/SettingsPage";
import NotificationsPage from "@/pages/NotificationsPage";
import AdminSettingsPage from "@/pages/AdminSettingsPage";
import NotFound from "@/pages/NotFound";
import LockScreen from "@/components/LockScreen";
import InactivityWarning from "@/components/InactivityWarning";
import { useInactivityTimer } from "@/hooks/useInactivityTimer";
import PwaInstallBanner from "@/components/PwaInstallBanner";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isBootstrapping } = useAuth();
  if (isBootstrapping) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
        Restoring session...
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, isBootstrapping, isLocked, lockScreen, logout, sessionTimeoutMinutes, lockScreenPreferences } = useAuth();

  const logoutAfter = sessionTimeoutMinutes ?? 0;
  const inactivityEnabled = isAuthenticated && !isLocked && sessionTimeoutMinutes !== null;

  const { showWarning, countdown, keepOnline, logoutNow } = useInactivityTimer({
    lockAfterMinutes: Math.max(1, logoutAfter - 1),
    logoutAfterMinutes: Math.max(2, logoutAfter),
    warningBeforeLogoutSeconds: 60,
    onLock: () => {
      if (lockScreenPreferences.enabled && lockScreenPreferences.auto_lock) {
        lockScreen();
      }
    },
    onLogout: () => {
      void logout();
    },
    enabled: inactivityEnabled,
  });

  return (
    <>
      {isLocked && <LockScreen />}
      {showWarning && !isLocked && (
        <InactivityWarning
          countdown={countdown}
          onKeepOnline={keepOnline}
          onLogout={() => {
            void logoutNow();
          }}
        />
      )}
      <PwaInstallBanner />
      <Routes>
        <Route
          path="/login"
          element={
            isBootstrapping ? (
              <div className="min-h-screen flex items-center justify-center bg-background text-sm text-muted-foreground">
                Restoring session...
              </div>
            ) : isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route index element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/:projectId" element={<ProjectManagementPage />} />
          <Route path="projects/:projectId/users" element={<ProjectUsersPage />} />
          <Route path="projects/:projectId/conversations" element={<ProjectConversationsPage />} />
          <Route path="projects/:projectId/conversations/:conversationId" element={<ConversationDetailPage />} />
          <Route path="projects/:projectId/media" element={<ProjectMediaPage />} />
          <Route path="projects/:projectId/reports" element={<ProjectReportsPage />} />
          <Route path="projects/:projectId/blocked-users" element={<ProjectBlockedUsersPage />} />
          <Route path="projects/:projectId/realtime" element={<ProjectRealtimePage />} />
          <Route path="projects/:projectId/analytics" element={<ProjectAnalyticsPage />} />
          <Route path="usage" element={<UsagePage />} />
          <Route path="billing" element={<BillingPage />} />
          <Route path="logs" element={<LogsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="admin-settings" element={<AdminSettingsPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
