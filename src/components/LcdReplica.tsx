'use client';

import React, { useState } from 'react';
import { ZoneStatus, MeasurementUnit } from '@/types/proximity';

interface LcdReplicaProps {
  distanceCm: number;
  currentZone: ZoneStatus;
  unit: MeasurementUnit;
  isFault?: boolean;
}

export const LcdReplica: React.FC<LcdReplicaProps> = ({
  distanceCm,
  currentZone,
  unit,
  isFault,
}) => {
  const [backlightTheme, setBacklightTheme] = useState<'green' | 'blue'>('green');

  // Format 16-character Line 1 and Line 2
  // Exactly as Arduino Uno LiquidCrystal library formats standard 16x2 output
  let line1 = '';
  let line2 = '';

  if (isFault || isNaN(distanceCm)) {
    line1 = 'DIST: ERR NO ECHO';
    line2 = 'STATUS: FAULT   ';
  } else {
    // format distance e.g. "DIST: 35.2 cm" or "DIST: 14.8 in"
    const valStr =
      unit === 'inch'
        ? (distanceCm / 2.54).toFixed(1) + ' in'
        : distanceCm.toFixed(1) + ' cm';
    line1 = `DIST: ${valStr.padStart(8, ' ')}`.padEnd(16, ' ').slice(0, 16);

    const zoneStr = currentZone.padEnd(7, ' ');
    line2 = `STATUS: ${zoneStr}`.padEnd(16, ' ').slice(0, 16);
  }

  // Visual styles for LCD themes
  const themeStyles =
    backlightTheme === 'green'
      ? {
          screenBg: 'bg-[#73a942]',
          screenShadow: 'shadow-[inset_0_2px_12px_rgba(0,0,0,0.6),0_0_20px_rgba(115,169,66,0.3)]',
          charColor: 'text-[#1a2e05]',
          charShadow: 'drop-shadow-[1px_1px_0px_rgba(115,169,66,0.4)]',
          inactiveChar: 'text-[#5f8c37]/25',
          borderAccent: 'border-[#4f772d]',
        }
      : {
          screenBg: 'bg-[#0284c7]',
          screenShadow: 'shadow-[inset_0_2px_12px_rgba(0,0,0,0.7),0_0_20px_rgba(2,132,199,0.35)]',
          charColor: 'text-white',
          charShadow: 'drop-shadow-[0_0_2px_rgba(255,255,255,0.7)]',
          inactiveChar: 'text-[#0369a1]/30',
          borderAccent: 'border-[#0369a1]',
        };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-zinc-950/80 rounded-2xl border border-zinc-800/80 backdrop-blur-sm shadow-xl">
      {/* Module Title / Header */}
      <div className="w-full flex items-center justify-between mb-2 px-1 text-xs font-mono text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400" />
          <span className="font-semibold text-zinc-300">16x2 HD44780 LCD REPLICA</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setBacklightTheme(backlightTheme === 'green' ? 'blue' : 'green')}
            className="text-[10px] px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 hover:text-white transition-colors"
            title="Toggle LCD Backlight color"
          >
            {backlightTheme === 'green' ? '🟢 Classic Green' : '🔵 Blue LED'}
          </button>
        </div>
      </div>

      {/* Industrial PCB Enclosure / Bezel */}
      <div className="relative w-full max-w-[340px] bg-gradient-to-b from-zinc-900 to-zinc-950 p-4 rounded-xl border-2 border-zinc-800 shadow-2xl">
        {/* PCB Screws in 4 corners */}
        <div className="absolute top-2 left-2 w-2.5 h-2.5 rounded-full bg-zinc-600 border border-zinc-400 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-zinc-800" />
        </div>
        <div className="absolute top-2 right-2 w-2.5 h-2.5 rounded-full bg-zinc-600 border border-zinc-400 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-zinc-800" />
        </div>
        <div className="absolute bottom-2 left-2 w-2.5 h-2.5 rounded-full bg-zinc-600 border border-zinc-400 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-zinc-800" />
        </div>
        <div className="absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full bg-zinc-600 border border-zinc-400 shadow-inner flex items-center justify-center">
          <div className="w-1.5 h-0.5 bg-zinc-800" />
        </div>

        {/* Top silkscreen labeling */}
        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400 uppercase tracking-widest px-2 mb-2">
          <span>ARDUINO PIN 12,11,5,4,3,2</span>
          <span>LCD-1602A</span>
        </div>

        {/* LCD Screen Glass Window */}
        <div
          className={`relative overflow-hidden rounded-md p-3 sm:p-4 border-2 ${themeStyles.borderAccent} ${themeStyles.screenBg} ${themeStyles.screenShadow} transition-colors duration-300 select-none`}
        >
          {/* Subtle 5x8 Dot Matrix Character Grid Texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#000000_1px,transparent_1px)] [background-size:4px_4px]"
          />

          {/* Glare Reflection overlay */}
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />

          {/* 16x2 Text Characters */}
          <div className="relative font-mono font-bold tracking-widest text-sm sm:text-base leading-tight space-y-1">
            {/* Line 1 */}
            <div className="flex justify-between items-center whitespace-pre font-mono">
              <span className={`${themeStyles.charColor} ${themeStyles.charShadow}`}>
                {line1}
              </span>
            </div>

            {/* Line 2 */}
            <div className="flex justify-between items-center whitespace-pre font-mono">
              <span className={`${themeStyles.charColor} ${themeStyles.charShadow}`}>
                {line2}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Silkscreen Specs */}
        <div className="flex items-center justify-between text-[9px] font-mono text-zinc-400 px-2 mt-2">
          <span>PARALLEL 4-BIT MODE</span>
          <span>VCC: 5V DC</span>
        </div>
      </div>

      <div className="w-full mt-2 text-center text-[10px] font-mono text-zinc-400">
        Simulates physical Arduino Uno LCD1602 display output in real-time
      </div>
    </div>
  );
};
