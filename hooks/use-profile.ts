import React, { createContext, useContext, useEffect, useState } from 'react';
import { readLocalValue, writeLocalValue } from '@/storage/local-storage';
import { clearProfileData, emptyProfile, LocalProfile, updateProfileData } from '@/viewmodels/profile-view-model';

const STORAGE_KEY = 'rappel.profile.v1';
type ProfileContextValue = {
  profile: LocalProfile;
  isReady: boolean;
  updateProfile: (changes: Partial<LocalProfile>) => void;
  deleteProfile: () => Promise<void>;
};
const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  const [profile, setProfile] = useState<LocalProfile>(emptyProfile);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    readLocalValue<LocalProfile>(STORAGE_KEY, emptyProfile).then((stored) => {
      if (!active) return;
      setProfile({ ...emptyProfile, ...stored });
      setIsReady(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (isReady) void writeLocalValue(STORAGE_KEY, profile).catch((error) => console.error('Could not save profile locally.', error));
  }, [isReady, profile]);

  const updateProfile = (changes: Partial<LocalProfile>) => setProfile((current) => updateProfileData(current, changes));
  const deleteProfile = async () => {
    const cleared = await clearProfileData(profile);
    setProfile(cleared);
  };

  return React.createElement(ProfileContext.Provider, { value: { profile, isReady, updateProfile, deleteProfile } }, children);
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error('useProfile must be used inside ProfileProvider');
  return context;
}
