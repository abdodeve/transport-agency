import React, { useState } from 'react';

import { ApiError } from '../../src/api/client';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Field, FormError, FormLink, Screen } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
    } catch (e) {
      setError(e instanceof ApiError && e.status === 401 ? fr.auth.wrongCredentials : fr.auth.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title={fr.auth.loginTitle}>
      <Field placeholder={fr.auth.email} value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field placeholder={fr.auth.password} value={password} onChangeText={setPassword} secureTextEntry />
      {error && <FormError>{error}</FormError>}
      <Button label={fr.auth.signIn} onPress={submit} disabled={busy} busy={busy} />
      <FormLink href="/(auth)/register">{fr.auth.noAccount}</FormLink>
    </Screen>
  );
}
