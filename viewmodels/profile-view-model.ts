import { removeLocalFile } from '@/storage/local-files';

export type LocalProfile = {
  name: string;
  username: string;
  bio: string;
  links: string[];
  photoUri: string | null;
  notificationsEnabled: boolean;
};

export const emptyProfile: LocalProfile = {
  name: '',
  username: '',
  bio: '',
  links: [],
  photoUri: null,
  notificationsEnabled: true,
};

export function updateProfileData(profile: LocalProfile, changes: Partial<LocalProfile>): LocalProfile {
  return { ...profile, ...changes };
}

export async function clearProfileData(profile: LocalProfile) {
  if (profile.photoUri) await removeLocalFile(profile.photoUri);
  return emptyProfile;
}
