import React, { useState } from 'react';
import { Text } from 'react-native';

import { ApiError } from '../../src/api/client';
import { useAuth } from '../../src/auth/AuthContext';
import { Button, Field, formStyles, Screen } from '../../src/auth/AuthForm';
import fr from '../../src/i18n/fr';

export default function Phone() {
  const { savePhone } = useAuth();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await savePhone(phone.trim());
    } catch (e) {
      setError(e instanceof ApiError && e.status === 422 ? fr.auth.invalidPhone : fr.auth.genericError);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen title={fr.auth.phoneTitle}>
      <Text style={formStyles.hint}>{fr.auth.phoneHint}</Text>
      <Field placeholder={fr.auth.phone} value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      {error && <Text style={formStyles.error}>{error}</Text>}
      <Button label={fr.auth.savePhone} onPress={submit} disabled={busy} />
    </Screen>
  );
}
