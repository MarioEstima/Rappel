import React from 'react';
import { Alert, Image, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Text } from '@/components/ui/text';
import { Icon } from '@/components/ui/icon';
import { Colors } from '@/constants/theme';
import { useProfile } from '@/hooks/use-profile';
import { persistLocalFile, removeLocalFile } from '@/storage/local-files';
import { Button } from '@/components/ui/button';

export default function ProfileScreen() {
  const { profile, isReady, updateProfile, deleteProfile } = useProfile();
  const [photoError, setPhotoError] = React.useState('');

  const changeProfilePhoto = async () => {
    setPhotoError('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPhotoError(permission.canAskAgain
          ? 'Autoriza o acesso às fotos nas permissões para escolher uma imagem de perfil.'
          : 'O acesso às fotos está bloqueado. Ativa a permissão nas definições do dispositivo.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.85 });
      if (!result.canceled && result.assets[0]) {
        const uri = await persistLocalFile(result.assets[0].uri, 'profile');
        if (profile.photoUri) await removeLocalFile(profile.photoUri);
        updateProfile({ photoUri: uri });
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : '';
      setPhotoError(detail
        ? `Não foi possível atualizar a foto: ${detail}`
        : 'Não foi possível atualizar a foto. Verifica o acesso às imagens e tenta novamente.');
    }
  };

  const confirmDeleteProfile = () => Alert.alert(
    'Apagar perfil local?',
    'O nome, a biografia, os links e a foto de perfil serão removidos deste dispositivo. Os lembretes serão mantidos.',
    [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar perfil', style: 'destructive', onPress: () => { void deleteProfile(); } },
    ],
  );

  const field = (label: string, value: string, placeholder: string, onChangeText: (value: string) => void, multiline = false, last = false) => (
    <View className={`py-4 ${last ? '' : 'border-b border-surface-elevated'}`}>
      <Text className="text-sm font-semibold">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={Colors.textMuted}
        multiline={multiline}
        className={`mt-2 text-sm text-white ${multiline ? 'min-h-16' : ''}`}
      />
    </View>
  );

  return (
    <SafeAreaView edges={['top', 'left', 'right']} className="flex-1 bg-background px-5">
      <View className="flex-row items-center justify-between py-3">
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} className="h-10 w-10 items-center justify-center rounded-full bg-surface"><Icon name="arrow-back" /></Pressable>
        <Text className="text-lg font-semibold">Perfil neste dispositivo</Text>
        <View className="h-10 w-10" />
      </View>
      {!isReady ? <View className="flex-1 items-center justify-center"><Text className="text-text-muted">A carregar o perfil…</Text></View> : (
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
          <View className="items-center py-6">
            <Pressable accessibilityRole="button" accessibilityLabel="Alterar foto de perfil" onPress={changeProfilePhoto} className="mb-3 h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-secondary">
              {profile.photoUri ? <Image source={{ uri: profile.photoUri }} style={{ width: 80, height: 80 }} /> : <Icon name="user" size={34} color="#FFFFFF" />}
            </Pressable>
            <Text className="text-lg font-semibold">{profile.name || 'O teu perfil'}</Text>
            <Text className="text-text-muted">{profile.username ? `@${profile.username}` : 'Perfil guardado apenas neste dispositivo'}</Text>
            {photoError ? <Text accessibilityRole="alert" className="mt-2 max-w-xs text-center text-xs text-red-400">{photoError}</Text> : null}
          </View>

          <View className="rounded-3xl bg-surface px-4">
            {field('Nome', profile.name, 'O teu nome', (name) => updateProfile({ name }))}
            {field('Nome de usuário', profile.username, 'Nome de usuário', (username) => updateProfile({ username: username.replace(/^@/, '') }))}
            {field('Biografia', profile.bio, 'Conta um pouco sobre ti', (bio) => updateProfile({ bio }), true)}
            {field('Links', profile.links.join(', '), 'Links separados por vírgulas', (links) => updateProfile({ links: links.split(',').map((link) => link.trim()).filter(Boolean) }), false, true)}
            <Button label="Apagar dados do perfil" onPress={confirmDeleteProfile} variant="danger" rounded="4xl" className="mb-4 mt-2" />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
