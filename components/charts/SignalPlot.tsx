import React, { useState } from 'react';
import { View, Text } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import Colors from '@/constants/Colors';
import { computePeak } from '@/utils/dsp';
import { plotPoints } from '@/utils/chart';

interface SignalPlotProps {
  data: ArrayLike<number>;
  label: string;
  xStep: number;
  xMax: number;
  xUnit?: string;
  yMax?: number;
  height?: number;
  color?: string;
  /** Draws a bar per value from zero, for non-negative data. */
  bars?: boolean;
  /** Draws a dot per value on top of the line. */
  markers?: { data: ArrayLike<number>; xStep: number };
}

const MARGIN = { top: 12, right: 14, bottom: 24, left: 44 };
const TICKS = [0, 0.25, 0.5, 0.75, 1];

const formatTick = (value: number) => String(Number(value.toPrecision(3)));

export default function SignalPlot({
  data,
  label,
  xStep,
  xMax,
  xUnit = 'ms',
  yMax = 1,
  height = 200,
  color = Colors.neon.cyan,
  bars = false,
  markers,
}: SignalPlotProps) {
  const [width, setWidth] = useState(0);

  const top = Math.max(yMax, computePeak(data));
  const area = {
    width: Math.max(0, width - MARGIN.left - MARGIN.right),
    height: height - MARGIN.top - MARGIN.bottom,
    xMax,
    yMin: bars ? 0 : -top,
    yMax: top,
  };

  const points = plotPoints(data, xStep, area).map(({ x, y }) => ({ x: x.toFixed(2), y: y.toFixed(2) }));
  const path = bars
    ? points.map(({ x, y }) => `M${x},${area.height}V${y}`).join('')
    : points.map(({ x, y }, i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join('');

  const shown = Array.from(data).slice(0, points.length);
  const peak = computePeak(shown);
  const peakPosition = shown.findIndex((value) => Math.abs(value) === peak) * xStep;

  return (
    <View className="my-4">
      <Text className="text-slate-400 text-[11px] font-mono mb-2 pl-4">{label}</Text>

      <View
        role="img"
        aria-label={`${label}. Peak ${formatTick(peak)} at ${formatTick(peakPosition)} ${xUnit}.`}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={{ height }}
        className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-800/50"
      >
        {width > 0 && (
          <Svg width="100%" height="100%">
            <G x={MARGIN.left} y={MARGIN.top}>
              {TICKS.map((tick) => (
                <G key={tick}>
                  <Line x1={0} x2={area.width} y1={tick * area.height} y2={tick * area.height} stroke="#1e293b" />
                  <Line x1={tick * area.width} x2={tick * area.width} y1={0} y2={area.height} stroke="#1e293b" />
                  <SvgText x={-6} y={tick * area.height + 3} fill="#94a3b8" fontSize={10} textAnchor="end">
                    {formatTick(top - tick * (top - area.yMin))}
                  </SvgText>
                  <SvgText
                    x={tick * area.width}
                    y={area.height + 16}
                    fill="#94a3b8"
                    fontSize={10}
                    textAnchor={tick === 1 ? 'end' : 'middle'}
                  >
                    {formatTick(tick * xMax) + (tick === 1 ? ` ${xUnit}` : '')}
                  </SvgText>
                </G>
              ))}

              {!bars && <Path d={path} stroke={color} strokeWidth={6} strokeOpacity={0.15} fill="none" />}
              <Path d={path} stroke={color} strokeWidth={2} fill="none" />

              {markers && plotPoints(markers.data, markers.xStep, area).map(({ x, y }, i) => (
                <Circle key={i} cx={x} cy={y} r={3.5} fill="#ffffff" />
              ))}
            </G>
          </Svg>
        )}
      </View>
    </View>
  );
}
