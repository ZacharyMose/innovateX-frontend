import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '../../shared/lib/authStore';
import { LoginPage } from '../../modules/auth/pages/LoginPage';
import { RegisterPage } from '../../modules/auth/pages/RegisterPage';
import { VerifyOtpPage } from '../../modules/auth/pages/VerifyOtpPage';
import { DashboardLayout } from '../../shared/components/layout/DashboardLayout';

import { PipelinePage } from '../../modules/pipeline/pages/PipelinePage';
import { DashboardPage } from '../../modules/impact/pages/DashboardPage';
import { IPPage } from '../../modules/ip/pages/IPPage';
import { ImpactPage } from '../../modules/impact/pages/ImpactPage';
import { CommercializationPage } from '../../modules/commercialization/pages/CommercializationPage';
import { UserManagementPage } from '../../modules/auth/pages/UserManagementPage';
import { InvestorMarketplacePage } from '../../modules/pipeline/pages/InvestorMarketplacePage';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const token = useAuthStore((state) => state.token);
  if (!token) return <Navigate to="/login" replace />;
  return <DashboardLayout>{children}</DashboardLayout>;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/verify-otp" element={<VerifyOtpPage />} />
      
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/pipeline" element={<ProtectedRoute><PipelinePage /></ProtectedRoute>} />
      <Route path="/ip" element={<ProtectedRoute><IPPage /></ProtectedRoute>} />
      <Route path="/commercialization" element={<ProtectedRoute><CommercializationPage /></ProtectedRoute>} />
      <Route path="/impact" element={<ProtectedRoute><ImpactPage /></ProtectedRoute>} />
      <Route path="/marketplace" element={<ProtectedRoute><InvestorMarketplacePage /></ProtectedRoute>} />
      <Route path="/users" element={<ProtectedRoute><UserManagementPage /></ProtectedRoute>} />
      
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
