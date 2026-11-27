
import React from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, loading, error } = useAuth();

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0f172a',
      color: '#fff'
    }}>
      <div style={{
        background: '#1e293b',
        padding: 45,
        borderRadius: 16,
        textAlign: 'center',
        width: 400
      }}>
        <h1 style={{ color: '#3b82f6' }}>SICM</h1>

        <h2>Secure Infrastructure</h2>

        <p>Change Management System</p>

        {error && (
          <p style={{ color: '#f87171' }}>
            {error.message}
          </p>
        )}

        <button
          onClick={login}
          disabled={loading}
          style={{
            width: '100%',
            padding: 14,
            background: '#2563eb',
            color: '#fff',
            border: 'none',
            borderRadius: 8,
            cursor: 'pointer',
            fontWeight: 'bold'
          }}
        >
          {loading ? 'Loading...' : 'Sign in with AWS Cognito'}
        </button>

      </div>
    </div>
  );
}
