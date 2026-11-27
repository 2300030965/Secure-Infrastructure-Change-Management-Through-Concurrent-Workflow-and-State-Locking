
import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from 'react-router-dom';

import {
  AuthProvider,
  useAuth
} from './context/AuthContext';

import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SubmitChange from './pages/SubmitChange';
import ChangeDetail from './pages/ChangeDetail';
import ApprovalQueue from './pages/ApprovalQueue';
import ActiveUsers from './pages/ActiveUsers';
import AuditLog from './pages/AuditLog';

function ProtectedRoute({
  children,
  requireApprover = false
}) {
  const { user, isApprover } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireApprover && !isApprover()) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AuthCallback() {
  const { user, loading, error } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0f172a',
        color: '#fff'
      }}>
        Completing Cognito authentication...
      </div>
    );
  }

  if (error || !user) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/" replace />;
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#0f172a'
      }}>
        <div className="spinner" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/callback" element={<AuthCallback />} />

      <Route
        path="/login"
        element={
          user
            ? <Navigate to="/" replace />
            : <Login />
        }
      />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout><Dashboard /></Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/submit"
        element={
          <ProtectedRoute>
            <Layout><SubmitChange /></Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/changes/:changeId"
        element={
          <ProtectedRoute>
            <Layout><ChangeDetail /></Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/approve"
        element={
          <ProtectedRoute requireApprover>
            <Layout><ApprovalQueue /></Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <Layout><ActiveUsers /></Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/audit"
        element={
          <ProtectedRoute>
            <Layout><AuditLog /></Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
