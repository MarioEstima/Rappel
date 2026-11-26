import React from 'react';
import { Button } from './button';

export function FAB({ onPress, disabled = false }: { onPress: () => void; disabled?: boolean }) {
  return <Button label="" accessibilityLabel="Novo lembrete" onPress={onPress} icon="plus" size="fab" disabled={disabled} />;
}
