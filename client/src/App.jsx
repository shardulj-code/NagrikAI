import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext.jsx';
import { CitizenLayout } from './layouts/CitizenLayout.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';
import { FieldVerifyLayout } from './layouts/FieldVerifyLayout.jsx';

import { HomeFeedPage } from './pages/citizen/HomeFeedPage.jsx';
import { ReportIssuePage } from './pages/citizen/ReportIssuePage.jsx';
import { ReportSubmittedPage } from './pages/citizen/ReportSubmittedPage.jsx';
import { ReportTrackingPage } from './pages/citizen/ReportTrackingPage.jsx';
import { MobileMapPage } from './pages/citizen/MobileMapPage.jsx';
import { MyReportsPage } from './pages/citizen/MyReportsPage.jsx';
import { MobileNotificationsPage } from './pages/citizen/MobileNotificationsPage.jsx';
import { ProfileLanguagePage } from './pages/citizen/ProfileLanguagePage.jsx';

import { PublicTransparencyPage } from './pages/PublicTransparencyPage.jsx';
import { FieldVerificationPage } from './pages/FieldVerificationPage.jsx';

import { AdminLoginPage } from './pages/admin/AdminLoginPage.jsx';
import { CityBriefPage } from './pages/admin/CityBriefPage.jsx';
import { ReportQueuePage } from './pages/admin/ReportQueuePage.jsx';
import { ReportDetailPage } from './pages/admin/ReportDetailPage.jsx';
import { CityMapPage } from './pages/admin/CityMapPage.jsx';
import { WardInsightsPage } from './pages/admin/WardInsightsPage.jsx';
import { PreferencesPage } from './pages/admin/PreferencesPage.jsx';
import { IncidentCategoriesPage } from './pages/admin/IncidentCategoriesPage.jsx';
import { SlaMonitorPage } from './pages/admin/SlaMonitorPage.jsx';
import { DataExportPage } from './pages/admin/DataExportPage.jsx';
import { OperationsInboxPage } from './pages/admin/OperationsInboxPage.jsx';
import { NeighborhoodsPage } from './pages/admin/NeighborhoodsPage.jsx';
import { DepartmentWorkloadPage } from './pages/admin/DepartmentWorkloadPage.jsx';
import { VerificationDeskPage } from './pages/admin/VerificationDeskPage.jsx';
import { CommunityPulsePage } from './pages/admin/CommunityPulsePage.jsx';
import { TeamAccessPage } from './pages/admin/TeamAccessPage.jsx';

function RequireAdmin({ children }) {
  const { adminUser, adminLoading } = useApp();
  if (adminLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center text-sm text-muted-foreground">
        Verifying administrator session...
      </div>
    );
  }
  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Citizen mobile-first experience (8 Flowstep screens) */}
          <Route element={<CitizenLayout />}>
            <Route path="/" element={<HomeFeedPage />} />
            <Route path="/report" element={<ReportIssuePage />} />
            <Route path="/report/submitted/:id" element={<ReportSubmittedPage />} />
            <Route path="/reports/:id" element={<ReportTrackingPage />} />
            <Route path="/map" element={<MobileMapPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/notifications" element={<MobileNotificationsPage />} />
            <Route path="/profile" element={<ProfileLanguagePage />} />
          </Route>

          {/* Public transparency portal */}
          <Route path="/transparency" element={<PublicTransparencyPage />} />

          {/* Field reviewer split-pane console (admin protected) */}
          <Route
            element={
              <RequireAdmin>
                <FieldVerifyLayout />
              </RequireAdmin>
            }
          >
            <Route path="/verify" element={<FieldVerificationPage />} />
          </Route>

          {/* Admin Sign-In */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Pune Field Desk Admin Workspace (16 Flowstep screens) */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminLayout />
              </RequireAdmin>
            }
          >
            <Route index element={<CityBriefPage />} />
            <Route path="reports" element={<ReportQueuePage />} />
            <Route path="reports/:id" element={<ReportDetailPage />} />
            <Route path="map" element={<CityMapPage />} />
            <Route path="insights" element={<WardInsightsPage />} />
            <Route path="settings" element={<PreferencesPage />} />
            <Route path="categories" element={<IncidentCategoriesPage />} />
            <Route path="sla" element={<SlaMonitorPage />} />
            <Route path="export" element={<DataExportPage />} />
            <Route path="inbox" element={<OperationsInboxPage />} />
            <Route path="transparency" element={<PublicTransparencyPage embedded />} />
            <Route path="neighborhoods" element={<NeighborhoodsPage />} />
            <Route path="departments" element={<DepartmentWorkloadPage />} />
            <Route path="verification" element={<VerificationDeskPage />} />
            <Route path="community" element={<CommunityPulsePage />} />
            <Route path="team" element={<TeamAccessPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
