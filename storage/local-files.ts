import { File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export async function persistLocalFile(uri: string, prefix: string) {
  if (Platform.OS === 'web') return uri;

  const source = new File(uri);
  const extension = uri.split('?')[0]?.match(/\.([a-zA-Z0-9]+)$/)?.[1] ?? 'jpg';
  const destination = new File(Paths.document, `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`);
  await source.copy(destination);
  return destination.uri;
}

export async function removeLocalFile(uri?: string) {
  if (!uri || Platform.OS === 'web') return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The file may have already been removed by the platform.
  }
}
