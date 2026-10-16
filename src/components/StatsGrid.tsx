'use client';

import React from 'react';
import { ZoneStats, MeasurementUnit } from '@/types/proximity';
import { formatDistance } from '@/lib/distanceClassifier';
import { ShieldAlert, ArrowDown, ArrowUp, BarChart2, Clock } from 'lucide-react';

interface StatsGridProps {
  stats: ZoneStats;
  currentDistance: number;
  unit: MeasurementUnit;
  isFault?: boolean;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  stats,
  currentDistance,
  unit,
  isFault,
}) => {
  const formatDuration = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${m}m ${s.toString().padStart(2, '0')}s`;
  };

  return (
    <div className="bg-zinc-950/80 rounded-2xl border border-zinc-800/80 p-5 backdrop-blur-sm shadow-xl flex flex-col gap-4">
      {/* Title */}
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
            Session Statistics &amp; Zone Exposure
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-zinc-400">
          <Clock className="w-3.5 h-3.5" />
          <span>Active: {formatDuration(stats.totalTimeMs)}</span>
        </div>
      </div>

      {/* Primary Metrics 4-Card Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Current Distance */}
        <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
          <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block">
            Current Reading
          </span>
          <div className="text-xl font-bold font-mono text-cyan-300 mt-1">
            {isFault || isNaN(currentDistance) ? 'FAULT' : formatDistance(currentDistance, unit)}
          </div>
          <span className="text-[10px] font-mono text-zinc-400 mt-0.5 block">
            Pings: {stats.readingCount.toLocaleString()}
          </span>
        </div>

        {/* Min Distance */}
        <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block">
              Min Proximity
            </span>
            <ArrowDown className="w-3 h-3 text-red-400" />
          </div>
          <div className="text-xl font-bold font-mono text-red-400 mt-1">
            {stats.readingCount === 0 ? '---' : formatDistance(stats.minDistance, unit)}
          </div>
          <span className="text-[10px] font-mono text-zinc-400 mt-0.5 block">
            Closest worker intrusion
          </span>
        </div>

        {/* Max Distance */}
        <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block">
              Max Distance
            </span>
            <ArrowUp className="w-3 h-3 text-emerald-400" />
          </div>
          <div className="text-xl font-bold font-mono text-emerald-400 mt-1">
            {stats.readingCount === 0 ? '---' : formatDistance(stats.maxDistance, unit)}
          </div>
          <span className="text-[10px] font-mono text-zinc-400 mt-0.5 block">
            Peak envelope clearance
          </span>
        </div>

        {/* Average Distance */}
        <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block">
              Mean Distance
            </span>
            <BarChart2 className="w-3 h-3 text-cyan-400" />
          </div>
          <div className="text-xl font-bold font-mono text-zinc-200 mt-1">
            {stats.readingCount === 0 ? '---' : formatDistance(stats.avgDistance, unit)}
          </div>
          <span className="text-[10px] font-mono text-zinc-400 mt-0.5 block">
            Temporal mean clearance
          </span>
        </div>
      </div>

      {/* Zone Occupancy Percentages & Progress Bar */}
      <div className="p-4 rounded-xl bg-zinc-900/50 border border-zinc-800/80">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase font-semibold text-zinc-300">
            Time Spent in Proximity Zones
          </span>
          {/* Danger Breach Counter Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-950/80 border border-red-500/50 text-red-300 font-mono text-xs font-bold">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>Danger Breaches: {stats.dangerBreachCount}</span>
          </div>
        </div>

        {/* Multi-segment Colored Bar */}
        <div className="w-full h-3 rounded-full bg-zinc-800 overflow-hidden flex shadow-inner">
          <div
            style={{ width: `${stats.safePercent}%` }}
            className="h-full bg-emerald-500 transition-all duration-300"
            title={`Safe: ${stats.safePercent}%`}
          />
          <div
            style={{ width: `${stats.cautionPercent}%` }}
            className="h-full bg-amber-500 transition-all duration-300"
            title={`Caution: ${stats.cautionPercent}%`}
          />
          <div
            style={{ width: `${stats.dangerPercent}%` }}
            className="h-full bg-red-500 transition-all duration-300"
            title={`Danger: ${stats.dangerPercent}%`}
          />
          {stats.faultPercent > 0 && (
            <div
              style={{ width: `${stats.faultPercent}%` }}
              className="h-full bg-purple-600 transition-all duration-300"
              title={`Fault: ${stats.faultPercent}%`}
            />
          )}
        </div>

        {/* Legend with exact percentages & times */}
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-3 pt-2 border-t border-zinc-800/60 text-xs font-mono">
          {/* Safe */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> Safe Zone
            </span>
            <span className="text-zinc-200 font-bold mt-0.5">{stats.safePercent}%</span>
            <span className="text-[10px] text-zinc-400">{formatDuration(stats.safeTimeMs)}</span>
          </div>

          {/* Caution */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Caution Zone
            </span>
            <span className="text-zinc-200 font-bold mt-0.5">{stats.cautionPercent}%</span>
            <span className="text-[10px] text-zinc-400">{formatDuration(stats.cautionTimeMs)}</span>
          </div>

          {/* Danger */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5 text-red-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Danger Zone
            </span>
            <span className="text-zinc-200 font-bold mt-0.5">{stats.dangerPercent}%</span>
            <span className="text-[10px] text-zinc-400">{formatDuration(stats.dangerTimeMs)}</span>
          </div>

          {/* Fault */}
          <div className="flex flex-col">
            <span className="flex items-center gap-1.5 text-purple-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-purple-500" /> Fault State
            </span>
            <span className="text-zinc-200 font-bold mt-0.5">{stats.faultPercent}%</span>
            <span className="text-[10px] text-zinc-400">{formatDuration(stats.faultTimeMs)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
