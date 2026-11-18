import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Heading } from '../components/ui/heading';
import { Text } from '../components/ui/text';

/**
 * Page shell: safe areas, keyboard avoidance and a readable max width on tablets / web.
 * `scroll={false}` for screens that host their own FlatList.
 */
export function Screen({
  title,
  subtitle,
  scroll = true,
  children,
  edges = ['bottom'],
}: {
  title?: string;
  subtitle?: string;
  scroll?: boolean;
  children: React.ReactNode;
  edges?: ('top' | 'bottom' | 'left' | 'right')[];
}) {
  const header = title ? (
    <View className="mb-5">
      <Heading size="2xl" accessibilityRole="header" className="text-foreground">
        {title}
      </Heading>
      {subtitle ? <Text className="mt-1 text-muted-foreground">{subtitle}</Text> : null}
    </View>
  ) : null;

  const body = scroll ? (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="flex-grow items-center"
    >
      <View className="w-full max-w-xl px-5 py-6">
        {header}
        {children}
      </View>
    </ScrollView>
  ) : (
    <View className="w-full max-w-xl flex-1 self-center px-5 pt-6">
      {header}
      {children}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-background" edges={edges}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
