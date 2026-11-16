import { useRouter, useSegments } from 'expo-router';
import React, { useEffect } from 'react';

import { routeFor, useAuth } from './AuthContext';

/** Sends the user to the area matching their state; renders children once there. */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments() as string[];
  const router = useRouter();
  const target = routeFor(user);

  useEffect(() => {
    if (loading) return;
    const [, group, screen] = target.split('/');
    const onTarget = segments[0] === group && (group !== '(auth)' || segments[1] === screen);
    // Signed-out users may also use the register screen.
    const onRegister = !user && segments[0] === '(auth)' && segments[1] === 'register';
    if (!onTarget && !onRegister) {
      router.replace(target as never);
    }
  }, [loading, user, segments, target, router]);

  if (loading) return null;
  return <>{children}</>;
}
