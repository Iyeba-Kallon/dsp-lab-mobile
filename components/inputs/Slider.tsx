import { useRef, useState } from 'react';
import { GestureResponderEvent, Text, View } from 'react-native';

interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onValueChange: (value: number) => void;
}

export default function Slider({ label, value, min, max, step = 1, unit = '', onValueChange }: SliderProps) {
  const [width, setWidth] = useState(0);
  const trackLeft = useRef(0);

  const percentage = max > min ? Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100)) : 0;
  const displayValue = `${value.toFixed(step < 1 ? 2 : 0)} ${unit}`.trim();

  const setValue = (rawValue: number) => {
    const steppedValue = Math.round(rawValue / step) * step;
    const newValue = Math.max(min, Math.min(max, steppedValue));
    if (newValue !== value) onValueChange(newValue);
  };

  const moveTo = (pageX: number) => {
    if (width > 0) setValue(min + ((pageX - trackLeft.current) / width) * (max - min));
  };

  const handleGrant = (event: GestureResponderEvent) => {
    const { pageX, locationX } = event.nativeEvent;
    trackLeft.current = pageX - locationX;
    moveTo(pageX);
    return true; // keeps the parent ScrollView from scrolling during a drag
  };

  // React Native's types have no onKeyDown, but react-native-web supports it.
  const keyboardProps = {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      const target = {
        ArrowRight: value + step,
        ArrowUp: value + step,
        ArrowLeft: value - step,
        ArrowDown: value - step,
        PageUp: value + 10 * step,
        PageDown: value - 10 * step,
        Home: min,
        End: max,
      }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      setValue(target);
    },
  };

  return (
    <View>
      <View className="flex-row justify-between items-baseline">
        <Text className="font-sans text-sm text-muted">{label}</Text>
        <Text className="font-mono text-base text-ink">{displayValue}</Text>
      </View>

      <View
        accessible
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={displayValue}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={event => setValue(event.nativeEvent.actionName === 'increment' ? value + step : value - step)}
        {...keyboardProps}
        onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={handleGrant}
        onResponderMove={event => moveTo(event.nativeEvent.pageX)}
        className="h-11 -mb-3 justify-center"
      >
        <View className="h-1 rounded-full bg-line" />
        <View style={{ width: `${percentage}%` }} className="absolute left-0 h-1 rounded-full bg-accent" />
        <View
          style={{ left: `${percentage}%`, pointerEvents: 'none' }}
          className="absolute -ml-2.5 h-5 w-5 rounded-full border-2 border-accent bg-canvas"
        />
      </View>
    </View>
  );
}
