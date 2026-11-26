import React from 'react';
import { Clipboard, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import appConfig from '../app.json';
import { Icon } from '@/components/ui/icon';
import { Text } from '@/components/ui/text';
import { Colors } from '@/constants/theme';
import { DEVELOPER_EXPRESS_NUMBER, DEVELOPER_IBAN, DEVELOPER_NAME } from '@/constants/app-settings';

export default function SettingsScreen() {
  const version = appConfig.expo.version;
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const copyValue = (label: string, value: string) => {
    try {
      Clipboard.setString(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background px-5">
      <View className="flex-row items-center justify-between py-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => router.back()}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Icon name="arrow-back" />
        </Pressable>
        <Text className="text-lg font-semibold">Definições</Text>
        <View className="h-10 w-10" />
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 36 }}>
        <View className="mt-5 rounded-3xl bg-surface px-4">
          <Text className="mb-2 mt-4 text-xs font-semibold uppercase tracking-wider text-text-muted">Aplicação</Text>
          <View className="min-h-16 flex-row items-center border-b border-surface-elevated">
            <Icon name="event-note" size={19} color={Colors.textMuted} />
            <Text className="ml-3 flex-1 text-sm">Rappel</Text>
            <Text className="text-sm text-text-muted">Versão {version}</Text>
          </View>
          <View className="min-h-16 flex-row items-center border-b border-surface-elevated">
            <Icon name="storage" size={19} color={Colors.textMuted} />
            <Text className="ml-3 flex-1 text-sm">Armazenamento</Text>
            <Text className="text-right text-xs text-text-muted">Dados guardados neste dispositivo</Text>
          </View>

          <Text className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Desenvolvedor</Text>
          <View className="min-h-16 flex-row items-center border-b border-surface-elevated">
            <Icon name="person-outline" size={19} color={Colors.textMuted} />
            <Text className="ml-3 flex-1 text-sm">Nome</Text>
            <Text className="text-sm text-text-muted">{DEVELOPER_NAME || 'Por configurar'}</Text>
          </View>

          <Text className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider text-text-muted">Apoiar o desenvolvedor</Text>
          <View className="border-b border-surface-elevated py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xs text-text-muted">IBAN</Text>
                <Text selectable className="mt-1 text-sm font-semibold">{DEVELOPER_IBAN}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copiar IBAN"
                onPress={() => { void copyValue('IBAN', DEVELOPER_IBAN); }}
                className="ml-3 flex-row items-center rounded-full bg-surface-elevated px-3 py-2"
              >
                <Icon name={copiedField === 'IBAN' ? 'check' : 'content-copy'} size={16} color={Colors.secondary} />
                <Text className="ml-1 text-xs text-secondary">{copiedField === 'IBAN' ? 'Copiado' : 'Copiar'}</Text>
              </Pressable>
            </View>
          </View>
          <View className="py-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-xs text-text-muted">Express</Text>
                <Text selectable className="mt-1 text-sm font-semibold">{DEVELOPER_EXPRESS_NUMBER}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Copiar número Express"
                onPress={() => { void copyValue('Express', DEVELOPER_EXPRESS_NUMBER); }}
                className="ml-3 flex-row items-center rounded-full bg-surface-elevated px-3 py-2"
              >
                <Icon name={copiedField === 'Express' ? 'check' : 'content-copy'} size={16} color={Colors.secondary} />
                <Text className="ml-1 text-xs text-secondary">{copiedField === 'Express' ? 'Copiado' : 'Copiar'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

