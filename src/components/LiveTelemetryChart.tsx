'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ReferenceArea,
  CartesianGrid,
} from 'recharts';
import { ThresholdSettings, MeasurementUnit, ZoneStatus } from '@/types/proximity';
import { convertDistanceValue } from '@/lib/distanceClassifier';

interface TelemetryPoint {
  timeStr: string;
  timestamp: number;
  distance: number;
  effective: number;
  zone: ZoneStatus;
}

interface LiveTelemetryChartProps {
  data: TelemetryPoint[];
  thresholds: ThresholdSettings;
  unit: MeasurementUnit;
  smoothingEnabled: boolean;
}

export const LiveTelemetryChart: React.FC<LiveTelemetryChartProps> = ({
  data,
  thresholds,
  unit,
  smoothingEnabled,
}) => {
  // Chart data sampled to maintain 60 FPS rendering smoothly
  const formattedData = useMemo(() => {
    // Take the last 60 points or decimate if buffer is very large
    const slice = data.slice(-80);
    return slice.map((pt) => ({
      ...pt,
      displayEffective: convertDistanceValue(pt.effective, unit),
      displayRaw: convertDistanceValue(pt.distance, unit),
    }));
  }, [data, unit]);

  const dangerVal = convertDistanceValue(thresholds.dangerCm, unit);
  const cautionVal = convertDistanceValue(thresholds.cautionCm, unit);
  const maxAxisVal = convertDistanceValue(200, unit);

  return (
    <div className="bg-zinc-950/80 rounded-2xl border border-zinc-800/80 p-5 backdrop-blur-sm shadow-xl flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400" />
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              Real-Time Distance Telemetry (Last 60s)
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Zone reference bands: Green (&gt;{thresholds.cautionCm}cm), Amber ({thresholds.dangerCm}-{thresholds.cautionCm}cm), Red (&lt;{thresholds.dangerCm}cm)
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <span className="w-3 h-0.5 bg-cyan-400 inline-block" />
            {smoothingEnabled ? 'Smoothed (MA-5)' : 'Raw Distance'}
          </span>
          {smoothingEnabled && (
            <span className="inline-flex items-center gap-1.5 text-zinc-500">
              <span className="w-3 h-0.5 bg-zinc-600 inline-block" />
              Raw Pings
            </span>
          )}
        </div>
      </div>

      {/* Recharts Container */}
      <div className="w-full h-[260px] relative">
        {formattedData.length < 2 ? (
          <div className="w-full h-full flex items-center justify-center text-xs font-mono text-zinc-400">
            Accumulating ultrasonic pings...
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={formattedData}
              margin={{ top: 10, right: 15, left: -10, bottom: 0 }}
            >
              {/* Zone Background Areas */}
              {/* Danger Zone */}
              <ReferenceArea
                y1={0}
                y2={dangerVal}
                fill="#ef4444"
                fillOpacity={0.12}
              />
              {/* Caution Zone */}
              <ReferenceArea
                y1={dangerVal}
                y2={cautionVal}
                fill="#f59e0b"
                fillOpacity={0.08}
              />
              {/* Safe Zone */}
              <ReferenceArea
                y1={cautionVal}
                y2={maxAxisVal}
                fill="#10b981"
                fillOpacity={0.05}
              />

              <CartesianGrid stroke="#27272a" strokeDasharray="3 3" opacity={0.6} />

              <XAxis
                dataKey="timeStr"
                stroke="#71717a"
                tick={{ fontSize: 10, fill: '#71717a', fontFamily: 'monospace' }}
                minTickGap={25}
              />

              <YAxis
                stroke="#71717a"
                domain={[0, maxAxisVal]}
                tick={{ fontSize: 10, fill: '#71717a', fontFamily: 'monospace' }}
                unit={` ${unit}`}
              />

              {/* Threshold Reference Lines */}
              <ReferenceLine
                y={dangerVal}
                stroke="#ef4444"
                strokeWidth={1.5}
                strokeDasharray="4 2"
                label={{
                  value: `Danger (${thresholds.dangerCm}cm)`,
                  fill: '#ef4444',
                  fontSize: 10,
                  position: 'right',
                  fontFamily: 'monospace',
                }}
              />
              <ReferenceLine
                y={cautionVal}
                stroke="#f59e0b"
                strokeWidth={1.5}
                strokeDasharray="4 2"
                label={{
                  value: `Caution (${thresholds.cautionCm}cm)`,
                  fill: '#f59e0b',
                  fontSize: 10,
                  position: 'right',
                  fontFamily: 'monospace',
                }}
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const dataPoint = payload[0].payload as (typeof formattedData)[0];
                    return (
                      <div className="bg-zinc-900 border border-zinc-700 p-2.5 rounded-lg shadow-xl text-xs font-mono">
                        <div className="text-zinc-400 mb-1">{dataPoint.timeStr}</div>
                        <div className="flex items-center gap-2 text-white font-bold">
                          <span>Distance:</span>
                          <span className="text-cyan-300">
                            {dataPoint.displayEffective} {unit}
                          </span>
                        </div>
                        {smoothingEnabled && (
                          <div className="text-[11px] text-zinc-400">
                            Raw Ping: {dataPoint.displayRaw} {unit}
                          </div>
                        )}
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-[10px] text-zinc-400">Zone:</span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                              dataPoint.zone === 'DANGER'
                                ? 'bg-red-950 text-red-400 border border-red-500/50'
                                : dataPoint.zone === 'CAUTION'
                                ? 'bg-amber-950 text-amber-400 border border-amber-500/50'
                                : 'bg-emerald-950 text-emerald-400 border border-emerald-500/50'
                            }`}
                          >
                            {dataPoint.zone}
                          </span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {/* Raw ping jitter line (subtle) */}
              {smoothingEnabled && (
                <Line
                  type="monotone"
                  dataKey="displayRaw"
                  stroke="#52525b"
                  strokeWidth={1}
                  strokeDasharray="2 2"
                  dot={false}
                  isAnimationActive={false}
                />
              )}

              {/* Effective smoothed distance line */}
              <Line
                type="monotone"
                dataKey="displayEffective"
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
