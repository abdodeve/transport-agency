import { render, screen, fireEvent } from '@testing-library/react-native';
import React from 'react';

import { GluestackUIProvider } from '@/src/components/ui/gluestack-ui-provider';
import { Button, ButtonText } from '@/src/components/ui/button';

test('renders a Gluestack button under the provider and handles press', async () => {
  const onPress = jest.fn();
  await render(
    <GluestackUIProvider mode="light">
      <Button onPress={onPress}>
        <ButtonText>Valider</ButtonText>
      </Button>
    </GluestackUIProvider>,
  );
  await fireEvent.press(screen.getByText('Valider'));
  expect(onPress).toHaveBeenCalledTimes(1);
});
