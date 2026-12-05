import { Pressable, Text, View } from 'react-native';

interface OptionGroupProps<T> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export default function OptionGroup<T extends string | number>({ label, options, value, onChange }: OptionGroupProps<T>) {
  return (
    <View role="group" aria-label={label}>
      <Text className="mb-2 font-sans text-sm text-muted">{label}</Text>
      <View className="flex-row gap-1">
        {options.map(option => {
          const selected = option.value === value;
          return (
            <Pressable
              key={option.value}
              role="button"
              aria-pressed={selected}
              accessibilityState={{ selected }}
              onPress={() => onChange(option.value)}
              className={`flex-1 min-h-[44px] items-center justify-center rounded-md border ${selected ? 'border-accent bg-surface' : 'border-line'}`}
            >
              <Text className={selected ? 'font-strong text-sm text-ink' : 'font-sans text-sm text-muted'}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
