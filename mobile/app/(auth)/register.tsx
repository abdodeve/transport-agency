import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Text } from 'react-native';

import { ApiError } from '../../src/api/client';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Field, formStyles, Screen } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await register(email.trim(), password, name.trim());
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) setError(fr.auth.emailTaken);
      else if (e instanceof ApiError && e.status === 422) setError(fr.auth.invalidInput);
      else setError(fr.auth.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title={fr.auth.registerTitle}>
      <Field placeholder={fr.auth.name} value={name} onChangeText={setName} autoCapitalize="words" />
      <Field placeholder={fr.auth.email} value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Field placeholder={fr.auth.password} value={password} onChangeText={setPassword} secureTextEntry />
      {error && <Text style={formStyles.error}>{error}</Text>}
      <Button label={fr.auth.register} onPress={submit} disabled={busy} />
      <Link href="/(auth)/login" style={formStyles.link}>
        <Text>{fr.auth.haveAccount}</Text>
      </Link>
    </Screen>
  );
}
