'use client';

import React, { useState, useEffect } from 'react';
import { ZoneStatus, MeasurementUnit, ThresholdSettings } from '@/types/proximity';
import { formatDistance } from '@/lib/distanceClassifier';

interface RadarViewProps {
  distanceCm: number;
  currentZone: ZoneStatus;
  thresholds: ThresholdSettings;
  unit: MeasurementUnit;
  isFault?: boolean;
}

export const RadarView: React.FC<RadarViewProps> = ({
  distanceCm,
  currentZone,
  thresholds,
  unit,
  isFault,
}) => {
  const [sweepAngle, setSweepAngle] = useState(0);

  // Radar beam sweep animation (-7.5° to +7.5° within 15° cone)
  useEffect(() => {
    let frameId: number;
    const startTime = performance.now();

    const animate = (time: number) => {
      const elapsed = (time - startTime) / 1000;
      // Oscillate between -7.5 and +7.5 degrees
      const angle = Math.sin(elapsed * 3.5) * 7.5;
      setSweepAngle(angle);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, []);

  // Radar geometry
  // Width 340, Height 280
  const width = 340;
  const height = 280;
  const originX = width / 2;
  const originY = height - 32; // Sensor origin near bottom
  const maxVisualRadius = height - 50; // Max radius on screen (~230px)
  const maxDistanceCm = 200; // Visual scale normalized to 200 cm

  // Calculate pixel radius for a given distance
  const distToRadius = (cm: number) => {
    const clamped = Math.min(maxDistanceCm, Math.max(0, cm));
    return (clamped / maxDistanceCm) * maxVisualRadius;
  };

  const dangerRadius = distToRadius(thresholds.dangerCm);
  const cautionRadius = distToRadius(thresholds.cautionCm);
  const targetRadius = isFault || isNaN(distanceCm) ? 0 : distToRadius(distanceCm);

  // 15-degree cone boundary lines: -7.5° and +7.5° from vertical (90°)
  const halfConeDeg = 7.5;
  const coneLeftRad = ((-90 - halfConeDeg) * Math.PI) / 180;
  const coneRightRad = ((-90 + halfConeDeg) * Math.PI) / 180;

  const coneFarLeftX = originX + maxVisualRadius * Math.cos(coneLeftRad);
  const coneFarLeftY = originY + maxVisualRadius * Math.sin(coneLeftRad);
  const coneFarRightX = originX + maxVisualRadius * Math.cos(coneRightRad);
  const coneFarRightY = originY + maxVisualRadius * Math.sin(coneRightRad);

  // Target obstacle coordinates: place within the cone
  // Slight lateral sway based on distance for realism
  const targetAngleRad = ((-90 + Math.sin(distanceCm * 0.1) * 3.5) * Math.PI) / 180;
  const targetX = originX + targetRadius * Math.cos(targetAngleRad);
  const targetY = originY + targetRadius * Math.sin(targetAngleRad);

  // Sweep line end
  const sweepRad = ((-90 + sweepAngle) * Math.PI) / 180;
  const sweepEndX = originX + maxVisualRadius * Math.cos(sweepRad);
  const sweepEndY = originY + maxVisualRadius * Math.sin(sweepRad);

  const getTargetColor = () => {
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

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-zinc-950/80 rounded-2xl border border-zinc-800/80 backdrop-blur-sm shadow-xl">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-1 px-1 text-xs font-mono text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="font-semibold text-zinc-300">TOP-DOWN 15° RADAR CONE</span>
        </div>
        <span className="text-[10px] text-zinc-400 uppercase">FOV: 15° Beam Angle</span>
      </div>

      {/* Radar Canvas SVG */}
      <div className="relative w-full max-w-[340px] h-[280px] bg-black/60 rounded-xl border border-zinc-800/80 overflow-hidden flex items-center justify-center">
        {/* Radar circular CRT grid background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_90%,rgba(16,185,129,0.06),transparent_75%)] pointer-events-none" />

        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          <defs>
            {/* Blip glow filter */}
            <filter id="blipGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor={getTargetColor()} floodOpacity="0.8" />
            </filter>

            {/* Sweep gradient */}
            <linearGradient id="sweepBeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* 15-degree ultrasonic emission sector / cone */}
          <polygon
            points={`${originX},${originY} ${coneFarLeftX},${coneFarLeftY} ${coneFarRightX},${coneFarRightY}`}
            fill="rgba(16, 185, 129, 0.04)"
            stroke="rgba(16, 185, 129, 0.25)"
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />

          {/* Range Arcs: 200 cm (Max scale) */}
          <path
            d={`M ${originX - maxVisualRadius} ${originY} A ${maxVisualRadius} ${maxVisualRadius} 0 0 1 ${originX + maxVisualRadius} ${originY}`}
            fill="none"
            stroke="#27272a"
            strokeWidth="1"
          />
          <text x={originX - maxVisualRadius + 6} y={originY - 4} className="text-[9px] font-mono fill-zinc-400">
            200 cm
          </text>

          {/* 100 cm Reference Arc */}
          {(() => {
            const r100 = distToRadius(100);
            return (
              <>
                <path
                  d={`M ${originX - r100} ${originY} A ${r100} ${r100} 0 0 1 ${originX + r100} ${originY}`}
                  fill="none"
                  stroke="#27272a"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                <text x={originX - r100 + 4} y={originY - 4} className="text-[9px] font-mono fill-zinc-400">
                  100 cm
                </text>
              </>
            );
          })()}

          {/* Caution Zone Arc (50 cm) */}
          <path
            d={`M ${originX - cautionRadius} ${originY} A ${cautionRadius} ${cautionRadius} 0 0 1 ${originX + cautionRadius} ${originY}`}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="1.5"
            strokeOpacity="0.6"
            strokeDasharray="3 2"
          />
          <text x={originX - cautionRadius + 4} y={originY - 4} className="text-[9px] font-mono fill-amber-400 font-bold">
            {thresholds.cautionCm} cm
          </text>

          {/* Danger Zone Arc (20 cm) */}
          <path
            d={`M ${originX - dangerRadius} ${originY} A ${dangerRadius} ${dangerRadius} 0 0 1 ${originX + dangerRadius} ${originY}`}
            fill="none"
            stroke="#ef4444"
            strokeWidth="2"
            strokeOpacity="0.8"
          />
          <text x={originX - dangerRadius + 4} y={originY - 4} className="text-[9px] font-mono fill-red-400 font-bold">
            {thresholds.dangerCm} cm
          </text>

          {/* Animated Sweep Beam */}
          <line
            x1={originX}
            y1={originY}
            x2={sweepEndX}
            y2={sweepEndY}
            stroke="#34d399"
            strokeWidth="1.5"
            strokeOpacity="0.8"
          />

          {/* Obstacle Target Blip (when no fault) */}
          {!isFault && !isNaN(distanceCm) && targetRadius > 0 && (
            <g className="transition-all duration-150">
              {/* Radar expanding ripple ring */}
              <circle
                cx={targetX}
                cy={targetY}
                r={currentZone === 'DANGER' ? 14 : 9}
                fill="none"
                stroke={getTargetColor()}
                strokeWidth="1.5"
                opacity="0.8"
                className="animate-ping"
              />

              {/* Solid blip dot */}
              <circle
                cx={targetX}
                cy={targetY}
                r={5}
                fill={getTargetColor()}
                filter="url(#blipGlow)"
              />

              {/* Obstacle Tag / Distance label */}
              <rect
                x={targetX + 8}
                y={targetY - 14}
                width={54}
                height={16}
                rx={4}
                fill="#09090b"
                stroke={getTargetColor()}
                strokeWidth="1"
              />
              <text
                x={targetX + 35}
                y={targetY - 3}
                textAnchor="middle"
                className="text-[9px] font-mono font-bold"
                fill={getTargetColor()}
              >
                {formatDistance(distanceCm, unit)}
              </text>
            </g>
          )}

          {/* Hardware Sensor Graphic at the Bottom */}
          <g transform={`translate(${originX - 35}, ${originY - 6})`}>
            {/* Blue Sensor PCB */}
            <rect x="0" y="0" width="70" height="24" rx="4" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.5" />

            {/* Left Transducer Cylinder (Transmitter 'T') */}
            <circle cx="18" cy="12" r="10" fill="#71717a" stroke="#d4d4d8" strokeWidth="1.5" />
            <circle cx="18" cy="12" r="6" fill="#27272a" />
            <text x="18" y="15" textAnchor="middle" className="text-[8px] font-mono font-bold fill-zinc-300">
              T
            </text>

            {/* Right Transducer Cylinder (Receiver 'R') */}
            <circle cx="52" cy="12" r="10" fill="#71717a" stroke="#d4d4d8" strokeWidth="1.5" />
            <circle cx="52" cy="12" r="6" fill="#27272a" />
            <text x="52" y="15" textAnchor="middle" className="text-[8px] font-mono font-bold fill-zinc-300">
              R
            </text>

            {/* Crystal Oscillator */}
            <rect x="31" y="8" width="8" height="8" rx="1" fill="#e4e4e7" stroke="#a1a1aa" strokeWidth="0.5" />
          </g>
        </svg>

        {/* Legend overlays */}
        <div className="absolute top-2 right-2 flex flex-col items-end gap-1 text-[9px] font-mono text-zinc-400 bg-black/60 p-1.5 rounded border border-zinc-800">
          <span className="flex items-center gap-1 text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500" /> Danger (&lt;{thresholds.dangerCm})
          </span>
          <span className="flex items-center gap-1 text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Caution ({thresholds.dangerCm}-{thresholds.cautionCm})
          </span>
          <span className="flex items-center gap-1 text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> Safe (&gt;{thresholds.cautionCm})
          </span>
        </div>

        {/* Fault Banner overlay if fault */}
        {isFault && (
          <div className="absolute inset-0 bg-purple-950/60 backdrop-blur-[1px] flex flex-col items-center justify-center p-3 text-center">
            <span className="px-2 py-0.5 rounded bg-purple-900 border border-purple-500 text-xs font-mono font-bold text-purple-200">
              RADAR BLIND: SENSOR FAULT
            </span>
            <span className="text-[10px] font-mono text-purple-300 mt-1">
              No ultrasound echo returned within timeout window
            </span>
          </div>
        )}
      </div>

      <div className="w-full mt-2 flex items-center justify-between text-[10px] font-mono text-zinc-400">
        <span>HC-SR04 Dual Transducer (40 kHz)</span>
        <span>Detection cone ±7.5°</span>
      </div>
    </div>
  );
};
