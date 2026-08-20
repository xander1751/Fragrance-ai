import { Redirect } from 'expo-router';
import { useApp } from '@/store/AppContext';

export default function Index() {
  const { profile } = useApp();

  if (!profile.hasCompletedOnboarding) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}
