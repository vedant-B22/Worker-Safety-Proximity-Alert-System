'use client';

import React from 'react';
import { ZoneStatus, MeasurementUnit, ThresholdSettings } from '@/types/proximity';
import { convertDistanceValue, distanceToEchoMicroseconds } from '@/lib/distanceClassifier';

interface RadialGaugeProps {
  distanceCm: number;
  currentZone: ZoneStatus;
  thresholds: ThresholdSettings;
  unit: MeasurementUnit;
  isFault?: boolean;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  distanceCm,
  currentZone,
  thresholds,
  unit,
  isFault,
}) => {
  // Gauge spans 240 degrees (from 150° to 390°, or -210° to 30°)
  const startAngle = 150;
  const totalAngle = 240;
  const visualMax = 200;

  // Calculate percentage along the gauge (clamped)
  const clampedDist = Math.max(0, Math.min(visualMax, isFault || isNaN(distanceCm) ? 0 : distanceCm));
  const progressRatio = clampedDist / visualMax;
  const currentAngle = startAngle + progressRatio * totalAngle;

  // Threshold angles for zone arc segments
  const dangerRatio = Math.min(1, thresholds.dangerCm / visualMax);
  const cautionRatio = Math.min(1, thresholds.cautionCm / visualMax);

  // SVG parameters
  const size = 260;
  const strokeWidth = 16;
  const center = size / 2;
  const radius = center - strokeWidth - 10;

  // Helper for polar to cartesian
  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  // Helper to describe SVG arc
  const describeArc = (x: number, y: number, r: number, startA: number, endA: number) => {
    const start = polarToCartesian(x, y, r, endA);
    const end = polarToCartesian(x, y, r, startA);
    const largeArcFlag = endA - startA <= 180 ? '0' : '1';
    return ['M', start.x, start.y, 'A', r, r, 0, largeArcFlag, 0, end.x, end.y].join(' ');
  };

  // Color mapping based on current zone
  const getGlowColor = () => {
    switch (currentZone) {
      case 'DANGER':
        return '#ef4444';
      case 'CAUTION':
        return '#f59e0b';
      case 'FAULT':
        return '#a855f7';
      case 'SAFE':
      default:
        return '#10b981';
    }
  };

  const needleAngle = isFault ? startAngle : currentAngle;
  const needleTip = polarToCartesian(center, center, radius - 8, needleAngle);
  const needleBase1 = polarToCartesian(center, center, 14, needleAngle + 90);
  const needleBase2 = polarToCartesian(center, center, 14, needleAngle - 90);

  // Arcs for zones
  const dangerEndAngle = startAngle + dangerRatio * totalAngle;
  const cautionEndAngle = startAngle + cautionRatio * totalAngle;
  const maxEndAngle = startAngle + totalAngle;

  const dangerArcPath = describeArc(center, center, radius, startAngle, dangerEndAngle);
  const cautionArcPath = describeArc(center, center, radius, dangerEndAngle, cautionEndAngle);
  const safeArcPath = describeArc(center, center, radius, cautionEndAngle, maxEndAngle);

  const echoUs = isFault || isNaN(distanceCm) ? 0 : distanceToEchoMicroseconds(distanceCm);

  return (
    <div className="relative flex flex-col items-center justify-center p-4 bg-zinc-950/80 rounded-2xl border border-zinc-800/80 backdrop-blur-sm shadow-xl">
      <div className="w-full flex items-center justify-between mb-1 px-2 text-xs font-mono text-zinc-400">
        <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getGlowColor() }} />
          PROXIMITY GAUGE
        </span>
        <span className="text-[10px] text-zinc-500 uppercase">Scale 0 - {visualMax} cm</span>
      </div>

      <div className="relative w-[260px] h-[240px] flex items-center justify-center">
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
          <defs>
            <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor={getGlowColor()} floodOpacity="0.6" />
            </filter>
            <linearGradient id="needleGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor={getGlowColor()} />
            </linearGradient>
          </defs>

          {/* Background Track Arc */}
          <path
            d={describeArc(center, center, radius, startAngle, maxEndAngle)}
            fill="none"
            stroke="#18181b"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Zone 1: DANGER Arc (< 20 cm) */}
          <path
            d={dangerArcPath}
            fill="none"
            stroke="#ef4444"
            strokeWidth={strokeWidth}
            strokeOpacity={currentZone === 'DANGER' ? 0.95 : 0.4}
            strokeLinecap="round"
          />

          {/* Zone 2: CAUTION Arc (20 - 50 cm) */}
          <path
            d={cautionArcPath}
            fill="none"
            stroke="#f59e0b"
            strokeWidth={strokeWidth}
            strokeOpacity={currentZone === 'CAUTION' ? 0.95 : 0.4}
          />

          {/* Zone 3: SAFE Arc (50 - 200+ cm) */}
          <path
            d={safeArcPath}
            fill="none"
            stroke="#10b981"
            strokeWidth={strokeWidth}
            strokeOpacity={currentZone === 'SAFE' ? 0.95 : 0.4}
            strokeLinecap="round"
          />

          {/* Threshold Tick Marks */}
          {/* Danger boundary tick */}
          {(() => {
            const p1 = polarToCartesian(center, center, radius - strokeWidth / 2 - 2, dangerEndAngle);
            const p2 = polarToCartesian(center, center, radius + strokeWidth / 2 + 2, dangerEndAngle);
            return <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#fca5a5" strokeWidth="2" />;
          })()}

          {/* Caution boundary tick */}
          {(() => {
            const p1 = polarToCartesian(center, center, radius - strokeWidth / 2 - 2, cautionEndAngle);
            const p2 = polarToCartesian(center, center, radius + strokeWidth / 2 + 2, cautionEndAngle);
            return <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#fde68a" strokeWidth="2" />;
          })()}

          {/* Animated Needle */}
          <polygon
            points={`${needleTip.x},${needleTip.y} ${needleBase1.x},${needleBase1.y} ${center},${center} ${needleBase2.x},${needleBase2.y}`}
            fill="url(#needleGradient)"
            filter="url(#gaugeGlow)"
            className="transition-all duration-150 ease-out"
          />

          {/* Center Hub */}
          <circle cx={center} cy={center} r={12} fill="#27272a" stroke="#52525b" strokeWidth="2" />
          <circle cx={center} cy={center} r={6} fill={getGlowColor()} />

          {/* Scale label markers */}
          <text
            x={polarToCartesian(center, center, radius - 24, startAngle + 4).x}
            y={polarToCartesian(center, center, radius - 24, startAngle + 4).y}
            textAnchor="middle"
            className="text-[10px] font-mono fill-zinc-500 font-bold"
          >
            0
          </text>
          <text
            x={polarToCartesian(center, center, radius - 24, dangerEndAngle).x}
            y={polarToCartesian(center, center, radius - 24, dangerEndAngle).y}
            textAnchor="middle"
            className="text-[10px] font-mono fill-red-400 font-bold"
          >
            {thresholds.dangerCm}
          </text>
          <text
            x={polarToCartesian(center, center, radius - 24, cautionEndAngle).x}
            y={polarToCartesian(center, center, radius - 24, cautionEndAngle).y}
            textAnchor="middle"
            className="text-[10px] font-mono fill-amber-400 font-bold"
          >
            {thresholds.cautionCm}
          </text>
          <text
            x={polarToCartesian(center, center, radius - 24, maxEndAngle - 4).x}
            y={polarToCartesian(center, center, radius - 24, maxEndAngle - 4).y}
            textAnchor="middle"
            className="text-[10px] font-mono fill-emerald-500 font-bold"
          >
            200+
          </text>
        </svg>

        {/* Digital Readout Center Overlay */}
        <div className="absolute top-[138px] flex flex-col items-center pointer-events-none text-center">
          <div
            className="text-3xl font-extrabold font-mono tracking-tight"
            style={{ color: getGlowColor(), textShadow: `0 0 16px ${getGlowColor()}` }}
          >
            {isFault || isNaN(distanceCm) ? 'FAULT' : convertDistanceValue(distanceCm, unit)}
          </div>
          <div className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 -mt-0.5">
            {isFault ? 'NO SIGNAL' : unit}
          </div>
        </div>
      </div>

      {/* Microsecond echo time badge */}
      <div className="w-full mt-1 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
        <span>Roundtrip Echo:</span>
        <span className="text-zinc-200 font-semibold">{isFault ? '0 µs' : `${echoUs.toLocaleString()} µs`}</span>
      </div>
    </div>
  );
};
