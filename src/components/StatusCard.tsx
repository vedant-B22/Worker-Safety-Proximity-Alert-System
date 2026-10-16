'use client';

import React from 'react';
import { ZoneStatus, MeasurementUnit } from '@/types/proximity';
import { formatDistance, distanceToEchoMicroseconds } from '@/lib/distanceClassifier';
import { ShieldCheck, AlertTriangle, Flame, AlertOctagon, Activity } from 'lucide-react';

interface StatusCardProps {
  currentZone: ZoneStatus;
  distanceCm: number;
  unit: MeasurementUnit;
  isFault?: boolean;
  faultReason?: string;
  rawEchoMicroseconds?: number;
}

export const StatusCard: React.FC<StatusCardProps> = ({
  currentZone,
  distanceCm,
  unit,
  isFault,
  faultReason,
  rawEchoMicroseconds,
}) => {
  const getZoneConfig = () => {
    switch (currentZone) {
      case 'DANGER':
        return {
          title: 'CRITICAL PROXIMITY HAZARD',
          subtext: 'PROXIMITY BREACH: Worker inside hazardous machinery zone (< 20 cm)!',
          badgeColor: 'bg-red-500 text-white',
          borderColor: 'border-red-500/80',
          glowStyle: 'shadow-[0_0_35px_rgba(239,68,68,0.35)]',
          textColor: 'text-red-400',
          bgGradient: 'from-red-950/40 via-red-900/15 to-zinc-950',
          icon: <Flame className="w-8 h-8 text-red-500 animate-bounce" />,
          statusLabel: 'DANGER',
          protocol: 'HALT INDUSTRIAL DRIVE / EMERGENCY STOP ARMED',
        };
      case 'CAUTION':
        return {
          title: 'APPROACH WARNING DETECTED',
          subtext: 'CAUTION ZONE: Worker approaching boundary envelope (20 - 50 cm).',
          badgeColor: 'bg-amber-500 text-black',
          borderColor: 'border-amber-500/70',
          glowStyle: 'shadow-[0_0_30px_rgba(245,158,11,0.25)]',
          textColor: 'text-amber-400',
          bgGradient: 'from-amber-950/35 via-amber-900/10 to-zinc-950',
          icon: <AlertTriangle className="w-8 h-8 text-amber-400 animate-pulse" />,
          statusLabel: 'CAUTION',
          protocol: 'AUDIBLE INTERMITTENT WARNING ACTIVE / SLOW TOOL FEED',
        };
      case 'FAULT':
        return {
          title: 'SENSOR TELEMETRY FAULT',
          subtext: faultReason || 'HC-SR04 signal out-of-range or echo pin timeout occurred.',
          badgeColor: 'bg-purple-600 text-white',
          borderColor: 'border-purple-500/70',
          glowStyle: 'shadow-[0_0_25px_rgba(168,85,247,0.3)]',
          textColor: 'text-purple-300',
          bgGradient: 'from-purple-950/40 via-purple-900/15 to-zinc-950',
          icon: <AlertOctagon className="w-8 h-8 text-purple-400 animate-spin" />,
          statusLabel: 'SENSOR FAULT',
          protocol: 'FAIL-SAFE ACTIVE / CHECK HC-SR04 TRIGGER & ECHO PINS',
        };
      case 'SAFE':
      default:
        return {
          title: 'NORMAL SAFE OPERATION',
          subtext: 'SAFE PERIMETER: Distance > 50 cm. Envelope clear of personnel.',
          badgeColor: 'bg-emerald-500 text-black',
          borderColor: 'border-emerald-500/60',
          glowStyle: 'shadow-[0_0_30px_rgba(16,185,129,0.2)]',
          textColor: 'text-emerald-400',
          bgGradient: 'from-emerald-950/30 via-emerald-900/10 to-zinc-950',
          icon: <ShieldCheck className="w-8 h-8 text-emerald-400" />,
          statusLabel: 'SAFE',
          protocol: 'SYSTEM RUNNING AT NOMINAL CLEARANCE SPEED',
        };
    }
  };

  const config = getZoneConfig();
  const echoUs = rawEchoMicroseconds ?? distanceToEchoMicroseconds(distanceCm);

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border ${config.borderColor} ${config.glowStyle} bg-gradient-to-b ${config.bgGradient} p-5 sm:p-6 transition-all duration-300`}
    >
      {/* Background scanline effect overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-5 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,#ffffff_3px)]" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left Side: Status Icon & Title */}
        <div className="flex items-start gap-4">
          <div className="p-3 rounded-xl bg-zinc-900/90 border border-zinc-800 shadow-inner flex items-center justify-center">
            {config.icon}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`px-2.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-widest uppercase ${config.badgeColor}`}
              >
                {config.statusLabel}
              </span>
              <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-zinc-400" />
                Real-Time Telemetry
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold font-mono tracking-tight text-white">
              {config.title}
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-xl">
              {config.subtext}
            </p>
          </div>
        </div>

        {/* Right Side: Key Numerical Readout & Microcontroller Protocol */}
        <div className="w-full md:w-auto flex flex-row md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-zinc-800/80">
          <div className="text-left md:text-right">
            <span className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider block">
              Calculated Distance
            </span>
            <div className={`text-2xl sm:text-3xl font-extrabold font-mono tracking-tight ${config.textColor}`}>
              {isFault || isNaN(distanceCm) ? (
                <span className="text-purple-400 font-mono">ERR: ----</span>
              ) : (
                formatDistance(distanceCm, unit)
              )}
            </div>
          </div>

          <div className="text-right mt-1">
            <div className="text-[11px] font-mono text-zinc-400">
              Echo: <span className="text-cyan-300 font-semibold">{isFault || isNaN(distanceCm) ? '0' : echoUs.toLocaleString()}</span> µs
            </div>
            <div className="text-[9px] font-mono text-zinc-500 uppercase mt-0.5 max-w-[200px] truncate">
              {config.protocol}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
