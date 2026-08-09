import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import AppLayout from './layouts/AppLayout';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

import Dashboard from './pages/user/Dashboard';
import TicketList from './pages/user/TicketList';
import TicketCreate from './pages/user/TicketCreate';
import TicketDetail from './pages/user/TicketDetail';

import UserManagement from './pages/admin/UserManagement';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Auth */}
          <Route path="/giris" element={<Login />} />
          <Route path="/kayit" element={<Register />} />
          <Route path="/eposta-dogrula" element={<VerifyEmail />} />
          <Route path="/sifremi-unuttum" element={<ForgotPassword />} />
          <Route path="/sifre-sifirla" element={<ResetPassword />} />

          {/* User */}
          <Route
            element={
              <ProtectedRoute roles={['User']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/panel" element={<Dashboard />} />
            <Route path="/talepler" element={<TicketList />} />
            <Route path="/talepler/yeni" element={<TicketCreate />} />
            <Route path="/talepler/:id" element={<TicketDetail />} />
          </Route>

          {/* Admin */}
          <Route
            element={
              <ProtectedRoute roles={['Admin']}>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/panel" element={<Dashboard />} />
            <Route path="/admin/talepler" element={<TicketList adminMode />} />
            <Route path="/admin/talepler/:id" element={<TicketDetail adminMode />} />
            <Route path="/admin/kullanicilar" element={<UserManagement />} />
          </Route>

          <Route path="/" element={<Navigate to="/giris" replace />} />
          <Route path="*" element={<Navigate to="/giris" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
