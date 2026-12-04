export interface PlotArea {
  width: number;
  height: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

/**
 * Maps samples spaced xStep apart to pixel positions, stopping at xMax.
 */
export function plotPoints(data: ArrayLike<number>, xStep: number, area: PlotArea) {
  const points: { x: number; y: number }[] = [];
  for (let i = 0; i < data.length && i * xStep <= area.xMax; i++) {
    points.push({
      x: ((i * xStep) / area.xMax) * area.width,
      y: ((area.yMax - data[i]) / (area.yMax - area.yMin)) * area.height,
    });
  }
  return points;
}
