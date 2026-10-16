'use client';

import React, { useState } from 'react';
import { SystemSettings, MeasurementUnit } from '@/types/proximity';
import { DEFAULT_THRESHOLDS, validateThresholds } from '@/lib/distanceClassifier';
import { X, Sliders, Check, RotateCcw, AlertTriangle } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: SystemSettings;
  onSaveSettings: (settings: Partial<SystemSettings>) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
}) => {
  const [cautionVal, setCautionVal] = useState<number>(settings.thresholds.cautionCm);
  const [dangerVal, setDangerVal] = useState<number>(settings.thresholds.dangerCm);
  const [smoothingEnabled, setSmoothingEnabled] = useState<boolean>(settings.smoothingEnabled);
  const [smoothingWindow, setSmoothingWindow] = useState<number>(settings.smoothingWindow);
  const [unit, setUnit] = useState<MeasurementUnit>(settings.unit);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(settings.soundEnabled);
  const [soundVolume, setSoundVolume] = useState<number>(settings.soundVolume);
  const [screenFlashEnabled, setScreenFlashEnabled] = useState<boolean>(settings.screenFlashEnabled);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = () => {
    const validation = validateThresholds({
      cautionCm: cautionVal,
      dangerCm: dangerVal,
    });

    if (!validation.valid) {
      setErrorMsg(validation.error || 'Invalid threshold configuration.');
      return;
    }

    onSaveSettings({
      thresholds: {
        cautionCm: cautionVal,
        dangerCm: dangerVal,
      },
      smoothingEnabled,
      smoothingWindow,
      unit,
      soundEnabled,
      soundVolume,
      screenFlashEnabled,
    });
    setErrorMsg(null);
    onClose();
  };

  const handleResetDefaults = () => {
    setCautionVal(DEFAULT_THRESHOLDS.cautionCm);
    setDangerVal(DEFAULT_THRESHOLDS.dangerCm);
    setSmoothingEnabled(true);
    setSmoothingWindow(5);
    setUnit('cm');
    setSoundVolume(0.6);
    setScreenFlashEnabled(true);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="relative w-full max-w-lg bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-mono font-bold text-white uppercase">
                System Configuration
              </h3>
              <p className="text-xs text-zinc-400">
                Calibrate safety boundaries, filters, and audio feedback
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-950/80 border border-red-500/50 flex items-center gap-2 text-xs font-mono text-red-300">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Thresholds Section */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold uppercase text-zinc-300">
                Safety Threshold Boundaries (cm)
              </h4>
              <span className="text-[10px] font-mono text-zinc-500">
                Rule: Caution &gt; Danger
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Caution Threshold */}
              <div>
                <label className="text-[11px] font-mono text-amber-400 block mb-1">
                  Caution Zone (&le; cm):
                </label>
                <input
                  type="number"
                  min="3"
                  max="400"
                  value={cautionVal}
                  onChange={(e) => {
                    setCautionVal(parseFloat(e.target.value) || 0);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Default: 50 cm</span>
              </div>

              {/* Danger Threshold */}
              <div>
                <label className="text-[11px] font-mono text-red-400 block mb-1">
                  Danger Zone (&lt; cm):
                </label>
                <input
                  type="number"
                  min="2"
                  max="399"
                  value={dangerVal}
                  onChange={(e) => {
                    setDangerVal(parseFloat(e.target.value) || 0);
                    setErrorMsg(null);
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-red-400"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">Default: 20 cm</span>
              </div>
            </div>
          </div>

          {/* Filtering & Smoothing Section */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase text-zinc-300">
                  Moving Average Smoothing (Low-Pass Filter)
                </h4>
                <p className="text-[11px] text-zinc-400">
                  Dampens ultrasonic acoustic noise and multipath flutter
                </p>
              </div>
              <input
                type="checkbox"
                checked={smoothingEnabled}
                onChange={(e) => setSmoothingEnabled(e.target.checked)}
                className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
              />
            </div>

            {smoothingEnabled && (
              <div className="pt-2 border-t border-zinc-800">
                <div className="flex justify-between text-xs font-mono text-zinc-400 mb-1">
                  <span>Sample Window Size:</span>
                  <span className="text-cyan-300 font-bold">{smoothingWindow} samples</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="10"
                  value={smoothingWindow}
                  onChange={(e) => setSmoothingWindow(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none accent-cyan-400 cursor-pointer"
                />
              </div>
            )}
          </div>

          {/* Units & Audio Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Units Toggle */}
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <h4 className="text-xs font-mono font-bold uppercase text-zinc-300 mb-2">
                Measurement Units
              </h4>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setUnit('cm')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                    unit === 'cm'
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  Centimeters (cm)
                </button>
                <button
                  type="button"
                  onClick={() => setUnit('inch')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border transition-colors ${
                    unit === 'inch'
                      ? 'bg-cyan-950 border-cyan-500 text-cyan-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  Inches (in)
                </button>
              </div>
            </div>

            {/* Screen Flash Toggle */}
            <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-mono font-bold uppercase text-zinc-300 mb-1">
                  Visual Danger Flash
                </h4>
                <p className="text-[11px] text-zinc-400">
                  Strobe perimeter glow when danger is breached
                </p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="screenFlashCheck"
                  checked={screenFlashEnabled}
                  onChange={(e) => setScreenFlashEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                />
                <label htmlFor="screenFlashCheck" className="text-xs font-mono text-zinc-300 cursor-pointer">
                  Enable Screen Flash
                </label>
              </div>
            </div>
          </div>

          {/* Sound Synthesizer Volume */}
          <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono font-bold uppercase text-zinc-300">
                Audible Buzzer Synthesizer
              </h4>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="soundCheck"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="w-4 h-4 rounded accent-amber-400 cursor-pointer"
                />
                <label htmlFor="soundCheck" className="text-xs font-mono text-zinc-300 cursor-pointer">
                  Audio Active
                </label>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <span className="text-xs font-mono text-zinc-400">Volume:</span>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={soundVolume}
                onChange={(e) => setSoundVolume(parseFloat(e.target.value))}
                className="flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none accent-amber-400 cursor-pointer"
              />
              <span className="text-xs font-mono text-zinc-300 w-10 text-right">
                {Math.round(soundVolume * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between p-4 bg-zinc-900/80 border-t border-zinc-800">
          <button
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono text-zinc-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-mono text-zinc-300 hover:text-white bg-zinc-800 hover:bg-zinc-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-mono font-bold bg-cyan-500 hover:bg-cyan-400 text-black transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
