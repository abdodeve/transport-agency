import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';

import { apiFetch } from '../api/client';

/** Best effort: a missing permission or network failure must never block the login. */
export async function registerPushToken(): Promise<void> {
  try {
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') {
      ({ status } = await Notifications.requestPermissionsAsync());
    }
    if (status !== 'granted') return;
    const projectId = Constants.expoConfig?.extra?.eas?.projectId as string | undefined;
    const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    await apiFetch('/me/push-token', { method: 'PUT', body: JSON.stringify({ token: data }) });
  } catch {
    // ignored on purpose
  }
}
