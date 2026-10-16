'use client';

import React from 'react';
import { SimulatorMode, MeasurementUnit } from '@/types/proximity';
import { SENSOR_MIN_CM, SENSOR_MAX_CM, formatDistance } from '@/lib/distanceClassifier';
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Sliders,
  Footprints,
  Compass,
  ArrowDownLeft,
  ArrowUpRight,
  Zap,
} from 'lucide-react';

interface SimulationControlsProps {
  mode: SimulatorMode;
  onSetMode: (mode: SimulatorMode) => void;
  manualDistance: number;
  onSetManualDistance: (dist: number) => void;
  isPlaying: boolean;
  onTogglePlayPause: () => void;
  onReset: () => void;
  isFault: boolean;
  onToggleFault: () => void;
  unit: MeasurementUnit;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  mode,
  onSetMode,
  manualDistance,
  onSetManualDistance,
  isPlaying,
  onTogglePlayPause,
  onReset,
  isFault,
  onToggleFault,
  unit,
}) => {
  const modes: Array<{
    id: SimulatorMode;
    label: string;
    desc: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'walking_worker',
      label: 'Walking Worker',
      desc: 'Sine wave in & out of all 3 zones (10 to 120 cm)',
      icon: <Footprints className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: 'idle_patrol',
      label: 'Idle Patrol',
      desc: 'Smooth random walk drift (5 to 200 cm)',
      icon: <Compass className="w-4 h-4 text-cyan-400" />,
    },
    {
      id: 'approach',
      label: 'Approach',
      desc: 'Steadily moves from 150 cm to 5 cm and holds',
      icon: <ArrowDownLeft className="w-4 h-4 text-amber-400" />,
    },
    {
      id: 'retreat',
      label: 'Retreat',
      desc: 'Steadily retreats outward to 200 cm',
      icon: <ArrowUpRight className="w-4 h-4 text-blue-400" />,
    },
    {
      id: 'sudden_obstacle',
      label: 'Sudden Obstacle',
      desc: 'Instant intrusion under 15 cm (Danger test)',
      icon: <Zap className="w-4 h-4 text-red-400" />,
    },
    {
      id: 'manual',
      label: 'Manual Control',
      desc: 'Direct slider control (2 to 400 cm)',
      icon: <Sliders className="w-4 h-4 text-purple-400" />,
    },
  ];

  return (
    <div className="bg-zinc-950/80 rounded-2xl border border-zinc-800/80 p-5 backdrop-blur-sm shadow-xl">
      {/* Title & Transport Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              Virtual HC-SR04 Simulator
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Pings every 150 ms with ±0.8 cm ultrasonic acoustic jitter
          </p>
        </div>

        {/* Action Buttons: Play/Pause, Reset, Fault Injection */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Play/Pause */}
          <button
            onClick={onTogglePlayPause}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors ${
              isPlaying
                ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                : 'bg-emerald-950 border-emerald-600 text-emerald-300 hover:bg-emerald-900'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" /> Pause
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" /> Resume
              </>
            )}
          </button>

          {/* Reset */}
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-zinc-900 border border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
            title="Reset telemetry counters and simulation clock"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
            Reset
          </button>

          {/* Fault Toggle */}
          <button
            onClick={onToggleFault}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
              isFault
                ? 'bg-purple-900/80 border-purple-400 text-purple-200 shadow-[0_0_15px_rgba(168,85,247,0.4)] animate-pulse'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
            title="Inject sensor fault (timeout / no echo / disconnected wire)"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${isFault ? 'text-purple-300' : 'text-zinc-500'}`} />
            {isFault ? 'FAULT ACTIVE' : 'Inject Fault'}
          </button>
        </div>
      </div>

      {/* Mode Selector Buttons */}
      <div className="mt-4">
        <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block mb-2">
          Simulation Trajectory Mode:
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {modes.map((m) => {
            const isSelected = mode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => onSetMode(m.id)}
                className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                  isSelected
                    ? 'bg-zinc-900 border-cyan-500/80 text-white shadow-[0_0_15px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/50'
                    : 'bg-zinc-950/60 border-zinc-800/80 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  {m.icon}
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                  )}
                </div>
                <div>
                  <div className="text-xs font-mono font-bold leading-tight">{m.label}</div>
                  <div className="text-[10px] text-zinc-400 line-clamp-2 mt-0.5">{m.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Slider & Quick Presets (Available at all times, activates manual mode automatically on slide) */}
      <div className="mt-5 p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-zinc-300 uppercase">
              Distance Slider (2 - 400 cm)
            </span>
            {mode === 'manual' && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40">
                ACTIVE
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-mono text-zinc-400">Target:</span>
            <span className="text-sm font-mono font-extrabold text-cyan-300">
              {formatDistance(manualDistance, unit)}
            </span>
          </div>
        </div>

        {/* Range Slider */}
        <div className="relative flex items-center">
          <input
            type="range"
            min={SENSOR_MIN_CM}
            max={SENSOR_MAX_CM}
            step="0.5"
            value={manualDistance}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              onSetManualDistance(val);
              if (mode !== 'manual') {
                onSetMode('manual');
              }
            }}
            className="w-full h-2.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
          />
        </div>

        {/* Quick Jump Buttons for Demo Script */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-zinc-800/60 flex-wrap gap-1.5">
          <span className="text-[10px] font-mono text-zinc-400 uppercase">Quick Jump:</span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                onSetManualDistance(10);
                onSetMode('manual');
              }}
              className="px-2 py-1 rounded text-[11px] font-mono font-bold bg-red-950/70 border border-red-500/40 text-red-400 hover:bg-red-900/80 transition-colors"
            >
              10 cm (DANGER)
            </button>
            <button
              onClick={() => {
                onSetManualDistance(35);
                onSetMode('manual');
              }}
              className="px-2 py-1 rounded text-[11px] font-mono font-bold bg-amber-950/70 border border-amber-500/40 text-amber-400 hover:bg-amber-900/80 transition-colors"
            >
              35 cm (CAUTION)
            </button>
            <button
              onClick={() => {
                onSetManualDistance(75);
                onSetMode('manual');
              }}
              className="px-2 py-1 rounded text-[11px] font-mono font-bold bg-emerald-950/70 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-900/80 transition-colors"
            >
              75 cm (SAFE)
            </button>
            <button
              onClick={() => {
                onSetManualDistance(160);
                onSetMode('manual');
              }}
              className="px-2 py-1 rounded text-[11px] font-mono font-bold bg-zinc-800 border border-zinc-700 text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              160 cm (FAR)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
