import React from 'react';

interface RadarChartProps {
  data: { [key: string]: number };
  size: number;
  maxValue?: number;
}

const RadarChart: React.FC<RadarChartProps> = ({ data, size, maxValue = 10 }) => {
  const labels = Object.keys(data);
  const numAxes = labels.length;
  const center = size / 2;
  const radius = size * 0.4;

  if (numAxes === 0) return null;

  const angleSlice = (Math.PI * 2) / numAxes;

  // Calculate axis points
  const axisPoints = labels.map((_, i) => ({
    x: center + radius * Math.cos(angleSlice * i - Math.PI / 2),
    y: center + radius * Math.sin(angleSlice * i - Math.PI / 2),
  }));

  // Calculate data points
  const dataPoints = labels.map((label, i) => {
    const value = data[label] || 0;
    const ratio = Math.min(value / maxValue, 1);
    return {
      x: center + radius * ratio * Math.cos(angleSlice * i - Math.PI / 2),
      y: center + radius * ratio * Math.sin(angleSlice * i - Math.PI / 2),
    };
  });
  const dataPath = dataPoints.map(p => `${p.x},${p.y}`).join(' ');

  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <g className="grid">
        {gridLevels.map((level, i) => (
          <polygon
            key={i}
            points={axisPoints.map(p => `${center + (p.x - center) * level},${center + (p.y - center) * level}`).join(' ')}
            className="fill-none stroke-slate-200 dark:stroke-slate-700"
            strokeWidth="1"
          />
        ))}
      </g>
      <g className="axes">
        {axisPoints.map((p, i) => (
          <line
            key={i}
            x1={center}
            y1={center}
            x2={p.x}
            y2={p.y}
            className="stroke-slate-300 dark:stroke-slate-600"
            strokeWidth="1"
          />
        ))}
      </g>
      <g className="labels">
        {axisPoints.map((p, i) => (
          <text
            key={i}
            x={center + (radius + 15) * Math.cos(angleSlice * i - Math.PI / 2)}
            y={center + (radius + 15) * Math.sin(angleSlice * i - Math.PI / 2)}
            dy="0.35em"
            className="text-xs font-semibold fill-slate-500 dark:fill-slate-400"
            textAnchor="middle"
          >
            {labels[i]}
          </text>
        ))}
      </g>
      <g className="data">
        <polygon points={dataPath} className="fill-teal-500/30 stroke-teal-500" strokeWidth="2" />
        {dataPoints.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" className="fill-teal-500" />
        ))}
      </g>
    </svg>
  );
};

export default RadarChart;
