'use client';

import React from 'react';
import { ZoneStatus, MeasurementUnit } from '@/types/proximity';
import {
  Volume2,
  VolumeX,
  Sliders,
  Cpu,
  ShieldAlert,
  Radio,
} from 'lucide-react';

interface HeaderProps {
  currentZone: ZoneStatus;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onOpenHardware: () => void;
  unit: MeasurementUnit;
}

export const Header: React.FC<HeaderProps> = ({
  currentZone,
  soundEnabled,
  onToggleSound,
  onOpenSettings,
  onOpenHardware,
}) => {
  const getZoneBadge = () => {
    switch (currentZone) {
      case 'DANGER':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-red-950/80 text-red-400 border border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.4)] animate-pulse">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            ZONE: DANGER (&lt; 20 cm)
          </span>
        );
      case 'CAUTION':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-950/80 text-amber-400 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.3)]">
            <span className="w-2 h-2 rounded-full bg-amber-400" />
            ZONE: CAUTION (20-50 cm)
          </span>
        );
      case 'FAULT':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-purple-950/80 text-purple-300 border border-purple-500/50">
            <span className="w-2 h-2 rounded-full bg-purple-400" />
            SENSOR FAULT
          </span>
        );
      case 'SAFE':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-950/80 text-emerald-400 border border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            ZONE: SAFE (&gt; 50 cm)
          </span>
        );
    }
  };

  return (
    <header className="border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md sticky top-0 z-40 px-4 lg:px-8 py-3.5">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Title and Sandbox Badge */}
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-white font-mono uppercase">
                Worker Proximity Alert System
              </h1>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/40 text-[10px] font-mono font-semibold text-cyan-400 tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
                SANDBOX MODE
              </div>
            </div>
            <p className="text-xs text-zinc-400 hidden sm:block">
              HC-SR04 Ultrasonic Telemetry &amp; Microcontroller Proximity Guardian
            </p>
          </div>
        </div>

        {/* Center / Right controls */}
        <div className="flex items-center flex-wrap gap-2.5">
          {getZoneBadge()}

          {/* Connect Arduino Button (Phase 2 preview) */}
          <div className="relative group">
            <button
              disabled
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 border border-zinc-700/60 text-zinc-500 cursor-not-allowed select-none opacity-80"
              title="Phase 2 Feature: Web Serial connection to physical Arduino Uno"
            >
              <Cpu className="w-3.5 h-3.5 text-zinc-600" />
              <span>Connect Arduino</span>
              <span className="text-[9px] uppercase px-1 rounded bg-zinc-800 text-zinc-400">Phase 2</span>
            </button>
            <div className="absolute top-full mt-1.5 left-1/2 -translate-x-1/2 hidden group-hover:block w-48 p-2 rounded bg-zinc-900 text-[11px] text-zinc-300 border border-zinc-700 shadow-xl z-50 text-center pointer-events-none">
              Hardware Serial API bridge connects directly to Arduino Uno in Phase 2
            </div>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute buzzer alarm' : 'Enable buzzer alarm'}
            className={`p-2 rounded-lg border text-xs font-mono transition-all flex items-center gap-1.5 ${
              soundEnabled
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-300 hover:bg-amber-500/20'
                : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white'
            }`}
            title={soundEnabled ? 'Alarm buzzer active (Click to mute)' : 'Alarm muted (Click to enable audio)'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline text-xs">{soundEnabled ? 'ALARM ON' : 'MUTED'}</span>
          </button>

          {/* Hardware Specs & Pinout */}
          <button
            onClick={onOpenHardware}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Hardware Spec</span>
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 text-zinc-300 hover:text-white transition-colors"
            title="Adjust thresholds and system configuration"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
