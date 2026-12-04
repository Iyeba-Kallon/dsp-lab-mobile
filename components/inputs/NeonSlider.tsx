import React, { useState, useRef, useMemo } from 'react';
import { View, Text, GestureResponderEvent, LayoutChangeEvent } from 'react-native';
import Colors from '@/constants/Colors';

interface NeonSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (value: number) => void;
  color?: string;
  suffix?: string;
}

export default function NeonSlider({
  label,
  value,
  min,
  max,
  step = 1,
  onValueChange,
  color = Colors.neon.cyan,
  suffix = '',
}: NeonSliderProps) {
  const [width, setWidth] = useState(0);
  const trackLeft = useRef(0);

  // Percentage for the track
  const percentage = useMemo(() => {
    if (max <= min) return 0;
    return Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  }, [value, min, max]);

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

  const onLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  return (
    <View className="mb-6">
      <View className="flex-row justify-between mb-3 items-end">
        <Text className="text-slate-500 text-[10px] font-mono uppercase tracking-widest">{label}</Text>
        <View className="flex-row items-baseline">
            <Text 
                style={{ color }} 
                className="text-xl font-bold font-mono"
            >
                {value.toFixed(step < 1 ? 2 : 0)}
            </Text>
            <Text className="text-slate-600 text-[10px] ml-1 font-mono">{suffix}</Text>
        </View>
      </View>

      <View 
        accessible
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => setValue(event.nativeEvent.actionName === 'increment' ? value + step : value - step)}
        {...keyboardProps}
        onLayout={onLayout}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={handleGrant}
        onResponderMove={(event) => moveTo(event.nativeEvent.pageX)}
        className="h-6 justify-center"
      >
        {/* Track Background */}
        <View className="h-[2px] w-full bg-slate-800 rounded-full" />
        
        {/* Active Track with Glow */}
        <View 
          style={{ 
            width: `${percentage}%`, 
            backgroundColor: color,
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 10,
            elevation: 5
          }} 
          className="h-[2px] absolute left-0" 
        />

        {/* Knob */}
        <View 
           style={{ 
             pointerEvents: 'none',
             left: `${percentage}%`, 
             marginLeft: -6,
             backgroundColor: '#0f172a',
             borderColor: color,
             shadowColor: color,
             shadowOffset: { width: 0, height: 0 },
             shadowOpacity: 1,
             shadowRadius: 15,
             elevation: 10
           }}
           className="h-4 w-4 rounded-full border-2 absolute" 
        />
      </View>
    </View>
  );
}
