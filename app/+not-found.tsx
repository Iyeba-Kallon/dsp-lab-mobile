import { Link, Stack } from 'expo-router';
import Screen from '@/components/ui/Screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen title="Page not found">
        <Link href="/" className="py-3 font-strong text-base text-accent">Go to Generate</Link>
      </Screen>
    </>
  );
}
