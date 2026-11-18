import { Link, type Href } from 'expo-router';
import React from 'react';
import { TextInput } from 'react-native';

import { Button as UIButton, ButtonSpinner, ButtonText } from '../components/ui/button';
import { Input, InputField } from '../components/ui/input';
import { Pressable } from '../components/ui/pressable';
import { Text } from '../components/ui/text';
import { VStack } from '../components/ui/vstack';
import fr from '../i18n/fr';
import { Screen as Shell } from '../ui/Screen';

/** Text field: the placeholder doubles as the accessible label (existing behaviour). */
export function Field(props: React.ComponentProps<typeof TextInput>) {
  return (
    <Input className="mb-3 min-h-12 bg-card">
      <InputField
        autoCapitalize="none"
        accessibilityLabel={props.placeholder}
        {...(props as object)}
      />
    </Input>
  );
}

export function Button({
  label,
  onPress,
  disabled,
  variant = 'default',
  busy,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: 'default' | 'outline' | 'secondary' | 'destructive' | 'ghost';
  busy?: boolean;
}) {
  return (
    <UIButton
      onPress={onPress}
      isDisabled={disabled}
      variant={variant}
      size="lg"
      className="min-h-12 w-full"
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
    >
      {busy ? <ButtonSpinner className="mr-2" /> : null}
      <ButtonText className="text-base font-semibold">{label}</ButtonText>
    </UIButton>
  );
}

export function Screen({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Shell edges={['top', 'bottom']}>
      <VStack className="justify-center">
        <Text className="mb-1 text-sm font-semibold uppercase tracking-widest text-primary">{fr.appName}</Text>
        <Text size="3xl" bold className="mb-6" accessibilityRole="header">
          {title}
        </Text>
        {children}
      </VStack>
    </Shell>
  );
}

export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <Text accessibilityRole="alert" className="mb-3 text-destructive">
      {children}
    </Text>
  );
}

export function FormLink({ href, children }: { href: Href; children: string }) {
  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityRole="link"
        className="mt-4 min-h-11 w-full items-center justify-center data-[active=true]:opacity-60"
      >
        <Text className="text-center font-medium text-primary">{children}</Text>
      </Pressable>
    </Link>
  );
}

export function FormHint({ children }: { children: React.ReactNode }) {
  return <Text className="mb-4 text-muted-foreground">{children}</Text>;
}
