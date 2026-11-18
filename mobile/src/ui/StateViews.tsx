import React from 'react';

import { Button, ButtonText } from '../components/ui/button';
import { Center } from '../components/ui/center';
import { Spinner } from '../components/ui/spinner';
import { Text } from '../components/ui/text';
import { VStack } from '../components/ui/vstack';
import fr from '../i18n/fr';

export function LoadingState({ message = fr.common.loading }: { message?: string }) {
  return (
    <Center className="flex-1 p-8" accessibilityRole="progressbar" accessibilityLabel={message}>
      <VStack space="md" className="items-center">
        <Spinner />
        <Text size="sm" className="text-muted-foreground">
          {message}
        </Text>
      </VStack>
    </Center>
  );
}

export function EmptyState({ message }: { message: string }) {
  return (
    <Center className="p-8">
      <Text className="text-center text-muted-foreground">{message}</Text>
    </Center>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <Center className="flex-1 p-8">
      <VStack space="md" className="items-center">
        <Text className="text-center text-destructive" accessibilityRole="alert">
          {message}
        </Text>
        {onRetry && (
          <Button variant="outline" onPress={onRetry} accessibilityLabel={fr.common.retry}>
            <ButtonText>{fr.common.retry}</ButtonText>
          </Button>
        )}
      </VStack>
    </Center>
  );
}
