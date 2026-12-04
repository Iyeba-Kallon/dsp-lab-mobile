import { Link, Stack } from 'expo-router';
import Screen from '@/components/ui/Screen';
import Colors from '@/constants/Colors';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen title="Not" highlight="Found" color={Colors.neon.cyan} subtitle="This screen does not exist">
        <Link href="/" className="py-4 text-cyan-400">Go to Generate</Link>
      </Screen>
    </>
  );
}
