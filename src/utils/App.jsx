import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import { AuthProvider } from '@/lib/AuthContext';
import ScrollToTop from '@/components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import PageNotFound from '@/lib/PageNotFound';

// Pages
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
import Dashboard from '@/pages/Dashboard';
import DepositPage from '@/pages/DepositPage';
import WithdrawPage from '@/pages/WithdrawPage';
import TradersPage from '@/pages/TradersPage';
import TraderDetail from '@/pages/TraderDetail';
import Terminal from '@/pages/Terminal';
import SupportPage from '@/pages/SupportPage';
import NotificationsPage from '@/pages/NotificationsPage';
import SettingsPage from '@/pages/SettingsPage';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminDeposits from '@/pages/admin/AdminDeposits';
import AdminWithdrawals from '@/pages/admin/AdminWithdrawals';
import AdminTraders from '@/pages/admin/AdminTraders';
import AdminSupport from '@/pages/admin/AdminSupport';
import AdminNotifications from '@/pages/admin/AdminNotifications';
import AdminUsers from '@/pages/admin/AdminUsers';

export default function App() {
  return (
    <QueryClientProvider client={queryClientInstance}>
      <AuthProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected user dashboard */}
            <Route
              element={
                <ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />
              }
            >
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/dashboard/deposit" element={<DepositPage />} />
                <Route path="/dashboard/withdraw" element={<WithdrawPage />} />
                <Route path="/dashboard/traders" element={<TradersPage />} />
                <Route path="/dashboard/traders/:id" element={<TraderDetail />} />
                <Route path="/dashboard/terminal" element={<Terminal />} />
                <Route path="/dashboard/support" element={<SupportPage />} />
                <Route path="/dashboard/notifications" element={<NotificationsPage />} />
                <Route path="/dashboard/settings" element={<SettingsPage />} />
              </Route>
            </Route>

            {/* Protected admin routes */}
            <Route
              element={
                <ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} adminOnly={true} />
              }
            >
              <Route element={<DashboardLayout />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/deposits" element={<AdminDeposits />} />
                <Route path="/admin/withdrawals" element={<AdminWithdrawals />} />
                <Route path="/admin/traders" element={<AdminTraders />} />
                <Route path="/admin/support" element={<AdminSupport />} />
                <Route path="/admin/notifications" element={<AdminNotifications />} />
              </Route>
            </Route>

            {/* 404 */}
            <Route path="*" element={<PageNotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
