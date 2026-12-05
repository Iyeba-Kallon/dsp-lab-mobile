import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { G, Path, Text as SvgText } from 'react-native-svg';
import colors from '@/constants/colors.json';
import { computePeak } from '@/utils/dsp';
import { plotPoints } from '@/utils/chart';

interface Series {
  label: string;
  data: ArrayLike<number>;
  xStep: number;
  color: string;
  mark?: 'line' | 'bars' | 'stems' | 'dots';
}

interface SignalPlotProps {
  title: string;
  series: Series[];
  xTicks: number[];
  xUnit?: string;
  yTicks?: number[];
  cutoffs?: number[];
  minHeight?: number;
  /** Replaces the peak values that screen readers announce. */
  description?: string;
}

const MARGIN = { top: 12, right: 16, bottom: 28, left: 52 };

const formatTick = (value: number) => String(Number(value.toPrecision(3)));

function describePeak({ label, data, xStep }: Series, xMax: number, xUnit: string) {
  const shown = Array.from(data).slice(0, Math.floor(xMax / xStep) + 1);
  const peak = computePeak(shown);
  const position = shown.findIndex(value => Math.abs(value) === peak) * xStep;
  return `${label}: peak ${formatTick(peak)} at ${formatTick(position)} ${xUnit}.`;
}

export default function SignalPlot({
  title,
  series,
  xTicks,
  xUnit = 'ms',
  yTicks = [-1, -0.5, 0, 0.5, 1],
  cutoffs = [],
  minHeight = 200,
  description,
}: SignalPlotProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  const xMax = xTicks[xTicks.length - 1];
  const values = [...yTicks, ...series.flatMap(({ data }) => Array.from(data))];
  const area = {
    width: size.width - MARGIN.left - MARGIN.right,
    height: size.height - MARGIN.top - MARGIN.bottom,
    xMax,
    yMin: Math.min(...values),
    yMax: Math.max(...values),
  };
  const toX = (value: number) => (value / xMax) * area.width;
  const toY = (value: number) => ((area.yMax - value) / (area.yMax - area.yMin)) * area.height;

  const grid = yTicks.map(tick => `M0,${toY(tick)}H${area.width}`).join('') + xTicks.map(tick => `M${toX(tick)},0V${area.height}`).join('');

  return (
    <View className="grow md:max-h-[480px]">
      <Text className="font-sans text-sm text-ink">{title}</Text>
      {(series.length > 1 || cutoffs.length > 0) && (
        <View className="flex-row flex-wrap gap-x-4 mt-1">
          {series.length > 1 && series.map(({ label, color }) => (
            <View key={label} className="flex-row items-center gap-1.5">
              <View style={{ backgroundColor: color }} className="h-2 w-2 rounded-full" />
              <Text className="font-sans text-xs text-muted">{label}</Text>
            </View>
          ))}
          {cutoffs.length > 0 && (
            <Text className="font-sans text-xs text-muted">Dashed: cutoff {cutoffs.map(cutoff => `${cutoff} ${xUnit}`).join(' and ')}</Text>
          )}
        </View>
      )}

      <View
        role="img"
        aria-label={size.width > 0 ? `${title}. ${description ?? series.map(item => describePeak(item, xMax, xUnit)).join(' ')}` : title}
        onLayout={({ nativeEvent: { layout } }) => setSize({ width: layout.width, height: layout.height })}
        style={{ minHeight }}
        className="grow mt-2 rounded-md border border-line bg-surface"
      >
        {size.width > 0 && (
          <Svg width={size.width} height={size.height} style={{ position: 'absolute' }}>
            <G x={MARGIN.left} y={MARGIN.top}>
              <Path d={grid} stroke={colors.line} />
              {yTicks.map(tick => (
                <SvgText key={tick} x={-8} y={toY(tick) + 4} fill={colors.muted} fontFamily="IBMPlexMono" fontSize={12} textAnchor="end">
                  {formatTick(tick)}
                </SvgText>
              ))}
              {xTicks.map(tick => (
                <SvgText
                  key={tick}
                  x={toX(tick) + (tick === xMax ? 8 : 0)}
                  y={area.height + 20}
                  fill={colors.muted}
                  fontFamily="IBMPlexMono"
                  fontSize={12}
                  textAnchor={tick === xMax ? 'end' : 'middle'}
                >
                  {formatTick(tick) + (tick === xMax ? ` ${xUnit}` : '')}
                </SvgText>
              ))}

              {cutoffs.map((cutoff, i) => (
                <Path key={i} d={`M${toX(cutoff)},0V${area.height}`} stroke={colors.muted} strokeDasharray="4 4" />
              ))}

              {series.map(({ label, data, xStep, color, mark = 'line' }) => {
                const points = plotPoints(data, xStep, area).map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`);
                return (
                  <G key={label} stroke={color} fill="none" strokeLinejoin="round">
                    {mark === 'line' && <Path d={`M${points.join('L')}`} strokeWidth={2} />}
                    {(mark === 'bars' || mark === 'stems') && (
                      <Path d={points.map(point => `M${point}V${toY(0)}`).join('')} strokeWidth={mark === 'bars' ? 2 : 1} />
                    )}
                    {(mark === 'dots' || mark === 'stems') && (
                      <Path d={points.map(point => `M${point}h0.01`).join('')} strokeWidth={mark === 'dots' ? 8 : 4} strokeLinecap="round" />
                    )}
                  </G>
                );
              })}
            </G>
          </Svg>
        )}
      </View>
    </View>
  );
}
