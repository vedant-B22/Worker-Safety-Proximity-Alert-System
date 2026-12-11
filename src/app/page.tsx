'use client';

import React, { useState } from 'react';
import { useProximitySystem } from '@/hooks/useProximitySystem';
import { useAudioAlert } from '@/hooks/useAudioAlert';
import { Header } from '@/components/Header';
import { StatusCard } from '@/components/StatusCard';
import { RadialGauge } from '@/components/RadialGauge';
import { LcdReplica } from '@/components/LcdReplica';
import { RadarView } from '@/components/RadarView';
import { SimulationControls } from '@/components/SimulationControls';
import { LiveTelemetryChart } from '@/components/LiveTelemetryChart';
import { StatsGrid } from '@/components/StatsGrid';
import { EventLogTable } from '@/components/EventLogTable';
import { SettingsModal } from '@/components/SettingsModal';
import { HardwareSpecsModal } from '@/components/HardwareSpecsModal';
import { DangerFlashOverlay } from '@/components/DangerFlashOverlay';

export default function Home() {
  const {
    settings,
    updateSettings,
    sourceMode,
    isConnectingSerial,
    serialError,
    clearSerialError,
    connectArduino,
    disconnectArduino,
    mode,
    setMode,
    manualDistance,
    setManualDistance,
    isPlaying,
    togglePlayPause,
    resetSystem,
    isFault,
    toggleFault,
    currentReading,
    effectiveDistance,
    currentZone,
    history,
    eventLog,
    stats,
    clearEventLog,
    exportLogCsv,
  } = useProximitySystem();

  const effectiveFault = sourceMode === 'serial' ? Boolean(currentReading.isFault) : isFault;

  // Web Audio synthesizer hook
  const { initAudio } = useAudioAlert(
    currentZone,
    settings.soundEnabled,
    settings.soundVolume
  );

  // Modals state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isHardwareOpen, setIsHardwareOpen] = useState(false);

  // Sound toggle with user gesture for AudioContext
  const handleToggleSound = () => {
    initAudio();
    updateSettings({ soundEnabled: !settings.soundEnabled });
  };

  return (
    <div className="min-h-screen bg-[#07090e] text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200 relative overflow-x-hidden">
      {/* Danger screen flash perimeter */}
      <DangerFlashOverlay
        currentZone={currentZone}
        enabled={settings.screenFlashEnabled}
      />

      {/* Top Navigation & Status Bar */}
      <Header
        currentZone={currentZone}
        soundEnabled={settings.soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenHardware={() => setIsHardwareOpen(true)}
        unit={settings.unit}
        sourceMode={sourceMode}
        isConnectingSerial={isConnectingSerial}
        onConnectArduino={connectArduino}
        onDisconnectArduino={disconnectArduino}
      />

      {/* Main Control Room Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {serialError && (
          <div className="p-3.5 rounded-xl bg-red-950/70 border border-red-500/50 text-red-200 text-xs font-mono flex items-center justify-between gap-3">
            <span>USB Serial Notice: {serialError}</span>
            <button
              onClick={clearSerialError}
              className="px-2.5 py-1 rounded bg-red-900/80 hover:bg-red-800 text-red-100 text-[11px]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 1. Large Status Banner */}
        <StatusCard
          currentZone={currentZone}
          distanceCm={effectiveDistance}
          unit={settings.unit}
          isFault={effectiveFault}
          faultReason={currentReading.faultReason}
          rawEchoMicroseconds={currentReading.rawEchoMicroseconds}
        />

        {/* 2. Visual Instruments Row: Radial Gauge, 16x2 LCD, 15° Top-Down Radar */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <RadialGauge
            distanceCm={effectiveDistance}
            currentZone={currentZone}
            thresholds={settings.thresholds}
            unit={settings.unit}
            isFault={effectiveFault}
          />

          <LcdReplica
            distanceCm={effectiveDistance}
            currentZone={currentZone}
            unit={settings.unit}
            isFault={effectiveFault}
          />

          <RadarView
            distanceCm={effectiveDistance}
            currentZone={currentZone}
            thresholds={settings.thresholds}
            unit={settings.unit}
            isFault={effectiveFault}
          />
        </div>

        {/* 3. Virtual Sensor Simulator Controls */}
        {sourceMode === 'serial' ? (
          <div className="bg-emerald-950/25 rounded-2xl border border-emerald-500/40 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-emerald-300">
                Live Hardware Telemetry Active (Arduino Uno USB)
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Receiving real HC-SR04 readings at 9600 baud. Sandbox simulator is paused while hardware is connected.
              </p>
            </div>
            <button
              onClick={disconnectArduino}
              className="px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold bg-zinc-900 hover:bg-red-950/80 border border-zinc-700 hover:border-red-500/60 text-zinc-200 hover:text-red-300 transition-colors"
            >
              Disconnect &amp; Return to Sandbox
            </button>
          </div>
        ) : (
          <SimulationControls
            mode={mode}
            onSetMode={setMode}
            manualDistance={manualDistance}
            onSetManualDistance={setManualDistance}
            isPlaying={isPlaying}
            onTogglePlayPause={togglePlayPause}
            onReset={resetSystem}
            isFault={isFault}
            onToggleFault={toggleFault}
            unit={settings.unit}
          />
        )}

        {/* 4. Live Telemetry Scrolling Line Chart */}
        <LiveTelemetryChart
          data={history}
          thresholds={settings.thresholds}
          unit={settings.unit}
          smoothingEnabled={settings.smoothingEnabled}
        />

        {/* 5. Statistics & Zone Breakdown */}
        <StatsGrid
          stats={stats}
          currentDistance={effectiveDistance}
          unit={settings.unit}
          isFault={effectiveFault}
        />

        {/* 6. Event Transition & Hazard Log */}
        <EventLogTable
          events={eventLog}
          onClear={clearEventLog}
          onExportCsv={exportLogCsv}
          unit={settings.unit}
        />
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/80 px-4 py-4 text-center text-xs font-mono text-zinc-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>Worker Safety Proximity Alert System • B.Tech Mechatronics Mini-Project</span>
          <span>Phase 1 Sandbox Simulator (Phase 2: Arduino Uno WebSerial)</span>
        </div>
      </footer>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={updateSettings}
      />

      <HardwareSpecsModal
        isOpen={isHardwareOpen}
        onClose={() => setIsHardwareOpen(false)}
      />
    </div>
  );
}
