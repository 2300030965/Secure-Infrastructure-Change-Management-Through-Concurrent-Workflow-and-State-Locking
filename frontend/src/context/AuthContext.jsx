
import React, { createContext, useContext, useEffect } from 'react';
import {
  AuthProvider as OIDCAuthProvider,
  useAuth as useOIDCAuth
} from 'react-oidc-context';

import { setAccessTokenProvider } from '../services/api';

const AuthContext = createContext(null);

const region = import.meta.env.VITE_AWS_REGION;
const userPoolId = import.meta.env.VITE_COGNITO_USER_POOL_ID;
const clientId = import.meta.env.VITE_COGNITO_CLIENT_ID;
const cognitoDomain = import.meta.env.VITE_COGNITO_DOMAIN;
const redirectUri = import.meta.env.VITE_COGNITO_REDIRECT_URI;
const logoutUri = import.meta.env.VITE_COGNITO_LOGOUT_URI;

if (!region || !userPoolId || !clientId ||
    !cognitoDomain || !redirectUri || !logoutUri) {
  throw new Error(
    'Missing AWS Cognito environment variables. Check frontend/.env'
  );
}

const cognitoAuthConfig = {
  authority: `https://cognito-idp.${region}.amazonaws.com/${userPoolId}`,
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: 'code',
  scope: 'openid email phone',
  onSigninCallback: () => {
    window.history.replaceState({}, document.title, '/');
  }
};

function AuthContextBridge({ children }) {
  const oidc = useOIDCAuth();

  useEffect(() => {
    setAccessTokenProvider(
      () => oidc.user?.access_token || null
    );

    return () => setAccessTokenProvider(null);
  }, [oidc.user?.access_token]);

  const profile = oidc.user?.profile;
  const rawGroups = profile?.['cognito:groups'];

  const groups = Array.isArray(rawGroups)
    ? rawGroups
    : typeof rawGroups === 'string'
      ? rawGroups.split(',').map(group => group.trim())
      : [];

  const role = groups.includes('Admins')
    ? 'Admins'
    : groups.includes('Approvers')
      ? 'Approvers'
      : groups.includes('Developers')
        ? 'Developers'
        : 'Unassigned';

  const user = oidc.isAuthenticated
    ? {
        id: profile.sub,
        email: profile.email,
        name: profile.name || profile.email,
        role,
        groups,
        avatar: (profile.email || 'U')
          .substring(0, 2)
          .toUpperCase()
      }
    : null;

  const login = () => oidc.signinRedirect();

  const logout = async () => {
    const params = new URLSearchParams({
      client_id: clientId,
      logout_uri: logoutUri
    });

    await oidc.removeUser();

    const domain = cognitoDomain.replace(/\/$/, '');
    window.location.assign(`${domain}/logout?${params.toString()}`);
  };

  const getAccessToken = () =>
    oidc.user?.access_token || null;

  const isAdmin = () => groups.includes('Admins');

  const isApprover = () =>
    groups.includes('Approvers') || groups.includes('Admins');

  const isDeveloper = () => groups.includes('Developers');

  const value = {
    user,
    loading: oidc.isLoading,
    error: oidc.error,
    login,
    logout,
    getAccessToken,
    isAdmin,
    isApprover,
    isDeveloper
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }) {
  return (
    <OIDCAuthProvider {...cognitoAuthConfig}>
      <AuthContextBridge>
        {children}
      </AuthContextBridge>
    </OIDCAuthProvider>
  );
}

export const useAuth = () => useContext(AuthContext);
