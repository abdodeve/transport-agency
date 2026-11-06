import { Redirect, useSegments } from 'expo-router';
import React from 'react';

import { routeFor, useAuth } from './AuthContext';

/** Sends the user to the area matching their state; renders children once there. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments() as string[];
  if (loading) return null;

  const [, group, screen] = routeFor(user).split('/');
  if (segments[0] === group && (group !== '(auth)' || segments[1] === screen)) {
    return <>{children}</>;
  }
  // Signed-out users may also use the register screen.
  if (!user && segments[0] === '(auth)' && segments[1] === 'register') {
    return <>{children}</>;
  }
  return <Redirect href={routeFor(user) as never} />;
}
