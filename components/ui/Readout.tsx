import { Text, View } from 'react-native';

interface ReadoutProps {
  label: string;
  value: string;
  warning?: boolean;
}

export default function Readout({ label, value, warning = false }: ReadoutProps) {
  return (
    <View className="flex-row justify-between items-baseline gap-4 py-2 border-b border-line">
      <Text className="shrink font-sans text-sm text-muted">{label}</Text>
      <Text className={`font-mono text-base ${warning ? 'text-warning' : 'text-ink'}`}>{value}</Text>
    </View>
  );
}
