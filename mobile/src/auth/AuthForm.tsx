import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export function Field(props: React.ComponentProps<typeof TextInput>) {
  return <TextInput autoCapitalize="none" style={styles.input} {...props} />;
}

export function Button({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.button, disabled && styles.disabled]}>
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

export function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
}

export const formStyles = StyleSheet.create({
  error: { color: '#b00020', marginBottom: 8 },
  link: { marginTop: 16, textAlign: 'center', color: '#1a56db' },
  hint: { marginBottom: 12 },
});

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: '#1a56db', borderRadius: 8, padding: 14, alignItems: 'center' },
  disabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
