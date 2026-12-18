import { useRouter } from 'expo-router';

export function useAddLocationNavigation(onAddLocation?: () => void) {
  const router = useRouter();

  return onAddLocation ?? (() => router.push('/forminputlocation'));
}
