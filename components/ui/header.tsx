import React from 'react';
import { Image, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useProfile } from '@/hooks/use-profile';
import { Icon } from './icon';
export function Header() {
  const { profile } = useProfile();

  return (
    <View className="flex-row items-center justify-between px-4 py-4">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Abrir perfil"
        onPress={() => router.push('/profile')}
        className="h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-secondary"
      >
        <Image
          source={profile.photoUri ? { uri: profile.photoUri } : require('../../assets/images/user-default.png')}
          accessibilityLabel="Foto do perfil"
          resizeMode="cover"
          style={{ width: 40, height: 40 }}
        />
      </Pressable>
      <View className="flex-row items-center gap-3">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Definições"
          onPress={() => router.push('/settings')}
          className="h-10 w-10 items-center justify-center rounded-full bg-surface"
        >
          <Icon name="settings" size={20} />
        </Pressable>
      </View>
    </View>
  );
}
