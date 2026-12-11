'use client';
/* eslint-disable react-hooks/set-state-in-effect */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  DistanceReading,
  SimulatorMode,
  SystemSettings,
  ZoneStatus,
  ZoneTransitionEvent,
  ZoneStats,
} from '@/types/proximity';
import { SimulatorSource } from '@/lib/sources/SimulatorSource';
import { SerialSource } from '@/lib/sources/SerialSourceStub';
import { classifyDistance, DEFAULT_THRESHOLDS } from '@/lib/distanceClassifier';

const STORAGE_KEY_EVENTS = 'worker_proximity_events_v1';
const STORAGE_KEY_SETTINGS = 'worker_proximity_settings_v1';

const DEFAULT_SETTINGS: SystemSettings = {
  thresholds: DEFAULT_THRESHOLDS,
  smoothingEnabled: true,
  smoothingWindow: 5,
  unit: 'cm',
  soundEnabled: false, // Default false to avoid unwanted loud audio until user activates
  soundVolume: 0.6,
  screenFlashEnabled: true,
};

export function useProximitySystem() {
  const simulatorRef = useRef<SimulatorSource | null>(null);
  const serialSourceRef = useRef<SerialSource | null>(null);

  // Source mode: Phase 1 Simulator vs Phase 2 Physical Arduino USB Serial
  const [sourceMode, setSourceMode] = useState<'simulator' | 'serial'>('simulator');
  const [isConnectingSerial, setIsConnectingSerial] = useState<boolean>(false);
  const [serialError, setSerialError] = useState<string | null>(null);

  // Settings state (hydrated in useEffect)
  const [settings, setSettings] = useState<SystemSettings>(DEFAULT_SETTINGS);

  // Current simulation and reading states
  const [mode, setModeState] = useState<SimulatorMode>('walking_worker');
  const [manualDistance, setManualDistanceState] = useState<number>(75);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isFault, setIsFaultState] = useState<boolean>(false);

  const [currentReading, setCurrentReading] = useState<DistanceReading>({
    distanceCm: 75,
    timestamp: 0,
    isFault: false,
    rawEchoMicroseconds: 4373,
  });

  const [effectiveDistance, setEffectiveDistance] = useState<number>(75);
  const [currentZone, setCurrentZone] = useState<ZoneStatus>('SAFE');

  // Telemetry buffer for charts (last 60 seconds)
  const [history, setHistory] = useState<
    Array<{
      timeStr: string;
      timestamp: number;
      distance: number;
      effective: number;
      zone: ZoneStatus;
    }>
  >([]);

  // Moving average smoothing window buffer
  const smoothingBufferRef = useRef<number[]>([]);

  // Persistent event log (hydrated in useEffect)
  const [eventLog, setEventLog] = useState<ZoneTransitionEvent[]>([]);

  // Hydrate settings and eventLog from localStorage on client mount
  useEffect(() => {
    try {
      const savedSettings = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
      const savedEvents = localStorage.getItem(STORAGE_KEY_EVENTS);
      if (savedEvents) {
        setEventLog(JSON.parse(savedEvents));
      }
    } catch (e) {
      console.warn('Failed to hydrate storage', e);
    }
  }, []);

  // Zone statistics
  const [stats, setStats] = useState<ZoneStats>({
    safeTimeMs: 0,
    cautionTimeMs: 0,
    dangerTimeMs: 0,
    faultTimeMs: 0,
    totalTimeMs: 0,
    safePercent: 0,
    cautionPercent: 0,
    dangerPercent: 0,
    faultPercent: 0,
    minDistance: 75,
    maxDistance: 75,
    avgDistance: 75,
    readingCount: 0,
    dangerBreachCount: 0,
  });

  // Track previous zone for transition logging
  const prevZoneRef = useRef<ZoneStatus>('SAFE');
  const prevReadingTimeRef = useRef<number>(0);

  // Save settings when changed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to persist settings', e);
    }
  }, [settings]);

  // Save event log when changed
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_EVENTS, JSON.stringify(eventLog));
    } catch (e) {
      console.warn('Failed to persist event log', e);
    }
  }, [eventLog]);

  // Shared reading pipeline for both SimulatorSource and SerialSource
  const processReading = useCallback(
    (reading: DistanceReading) => {
      const now = reading.timestamp;
      const deltaMs =
        prevReadingTimeRef.current === 0
          ? 150
          : Math.min(500, Math.max(50, now - prevReadingTimeRef.current));
      prevReadingTimeRef.current = now;

      // Handle smoothing
      let calculatedEffective = reading.distanceCm;
      if (!reading.isFault && !isNaN(reading.distanceCm)) {
        smoothingBufferRef.current.push(reading.distanceCm);
        const windowSize = settings.smoothingEnabled ? settings.smoothingWindow : 1;
        if (smoothingBufferRef.current.length > windowSize) {
          smoothingBufferRef.current.shift();
        }
        const sum = smoothingBufferRef.current.reduce((a, b) => a + b, 0);
        calculatedEffective = Number((sum / smoothingBufferRef.current.length).toFixed(1));
      } else {
        smoothingBufferRef.current = [];
      }

      // Classify zone using effective distance
      const classifiedZone = classifyDistance(
        calculatedEffective,
        settings.thresholds,
        Boolean(reading.isFault)
      );

      setCurrentReading(reading);
      setEffectiveDistance(calculatedEffective);
      setCurrentZone(classifiedZone);

      // Check for zone transition
      const prevZone = prevZoneRef.current;
      if (prevZone !== classifiedZone) {
        const isBreach = classifiedZone === 'DANGER';
        const newEvent: ZoneTransitionEvent = {
          id: `evt-${now}-${Math.random().toString(36).substring(2, 6)}`,
          timestamp: now,
          fromZone: prevZone,
          toZone: classifiedZone,
          distanceCm: calculatedEffective,
          description:
            classifiedZone === 'FAULT'
              ? `SENSOR FAULT DETECTED (${reading.faultReason || 'Invalid Signal'})`
              : prevZone === 'FAULT'
              ? `FAULT CLEARED -> ${classifiedZone}`
              : `ZONE TRANSITION: ${prevZone} -> ${classifiedZone} (${calculatedEffective} cm)`,
        };

        setEventLog((prev) => [newEvent, ...prev.slice(0, 199)]); // Keep last 200 events

        if (isBreach) {
          setStats((prev) => ({
            ...prev,
            dangerBreachCount: prev.dangerBreachCount + 1,
          }));
        }
        prevZoneRef.current = classifiedZone;
      }

      // Update Zone Statistics
      if (!reading.isFault && !isNaN(calculatedEffective)) {
        setStats((prev) => {
          const newTotalMs = prev.totalTimeMs + deltaMs;
          const safeMs = prev.safeTimeMs + (classifiedZone === 'SAFE' ? deltaMs : 0);
          const cautionMs = prev.cautionTimeMs + (classifiedZone === 'CAUTION' ? deltaMs : 0);
          const dangerMs = prev.dangerTimeMs + (classifiedZone === 'DANGER' ? deltaMs : 0);
          const faultMs = prev.faultTimeMs + (classifiedZone === 'FAULT' ? deltaMs : 0);

          const newCount = prev.readingCount + 1;
          const newMin = Math.min(prev.minDistance, calculatedEffective);
          const newMax = Math.max(prev.maxDistance, calculatedEffective);
          const newAvg = Number(
            ((prev.avgDistance * prev.readingCount + calculatedEffective) / newCount).toFixed(1)
          );

          return {
            ...prev,
            safeTimeMs: safeMs,
            cautionTimeMs: cautionMs,
            dangerTimeMs: dangerMs,
            faultTimeMs: faultMs,
            totalTimeMs: newTotalMs,
            safePercent: newTotalMs > 0 ? Number(((safeMs / newTotalMs) * 100).toFixed(1)) : 0,
            cautionPercent: newTotalMs > 0 ? Number(((cautionMs / newTotalMs) * 100).toFixed(1)) : 0,
            dangerPercent: newTotalMs > 0 ? Number(((dangerMs / newTotalMs) * 100).toFixed(1)) : 0,
            faultPercent: newTotalMs > 0 ? Number(((faultMs / newTotalMs) * 100).toFixed(1)) : 0,
            minDistance: newMin,
            maxDistance: newMax,
            avgDistance: newAvg,
            readingCount: newCount,
          };
        });
      }

      // Append to 60-second telemetry history
      const timeStr = new Date(now).toLocaleTimeString([], {
        hour12: false,
        minute: '2-digit',
        second: '2-digit',
      });

      setHistory((prev) => {
        const cutoff = now - 60 * 1000;
        const filtered = prev.filter((item) => item.timestamp >= cutoff);
        return [
          ...filtered,
          {
            timeStr,
            timestamp: now,
            distance: reading.distanceCm,
            effective: calculatedEffective,
            zone: classifiedZone,
          },
        ];
      });
    },
    [settings.smoothingEnabled, settings.smoothingWindow, settings.thresholds]
  );

  // Initialize simulator when in sandbox mode
  useEffect(() => {
    if (sourceMode !== 'simulator') return;

    const sim = new SimulatorSource();
    sim.setMode(mode);
    sim.setManualDistance(manualDistance);
    simulatorRef.current = sim;

    const unsubscribe = sim.onReading(processReading);
    sim.start();

    return () => {
      unsubscribe();
      sim.stop();
    };
  }, [sourceMode, mode, manualDistance, processReading]);

  // Keep SerialSource reading subscription bound to latest processReading
  useEffect(() => {
    const serial = serialSourceRef.current;
    if (!serial || sourceMode !== 'serial') return;
    const unsubscribe = serial.onReading(processReading);
    return () => {
      unsubscribe();
    };
  }, [sourceMode, processReading]);

  const connectArduino = useCallback(async () => {
    setSerialError(null);
    setIsConnectingSerial(true);
    try {
      const serial = serialSourceRef.current ?? new SerialSource();
      serialSourceRef.current = serial;

      const unsubDisconnect = serial.onDisconnect((reason) => {
        setSourceMode('simulator');
        setIsPlaying(true);
        if (reason) {
          setSerialError(reason);
        }
        unsubDisconnect();
      });

      await serial.connect(9600);
      smoothingBufferRef.current = [];
      prevReadingTimeRef.current = 0;
      setIsFaultState(false);
      setSourceMode('serial');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to connect to Arduino.';
      // Don't show error banner if user simply closed the browser port picker
      if (!msg.toLowerCase().includes('no port selected')) {
        setSerialError(msg);
      }
    } finally {
      setIsConnectingSerial(false);
    }
  }, []);

  const disconnectArduino = useCallback(async () => {
    if (serialSourceRef.current) {
      await serialSourceRef.current.disconnect();
    }
    smoothingBufferRef.current = [];
    prevReadingTimeRef.current = 0;
    setSerialError(null);
    setSourceMode('simulator');
    setIsPlaying(true);
  }, []);

  const clearSerialError = useCallback(() => {
    setSerialError(null);
  }, []);

  // Handler functions
  const setMode = useCallback((newMode: SimulatorMode) => {
    setModeState(newMode);
    if (simulatorRef.current) {
      simulatorRef.current.setMode(newMode);
    }
  }, []);

  const setManualDistance = useCallback((dist: number) => {
    setManualDistanceState(dist);
    if (simulatorRef.current) {
      simulatorRef.current.setManualDistance(dist);
    }
  }, []);

  const togglePlayPause = useCallback(() => {
    if (!simulatorRef.current) return;
    if (isPlaying) {
      simulatorRef.current.stop();
      setIsPlaying(false);
    } else {
      simulatorRef.current.start();
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const resetSystem = useCallback(() => {
    if (!simulatorRef.current) return;
    simulatorRef.current.reset();
    smoothingBufferRef.current = [];
    prevZoneRef.current = 'SAFE';
    setHistory([]);
    setStats({
      safeTimeMs: 0,
      cautionTimeMs: 0,
      dangerTimeMs: 0,
      faultTimeMs: 0,
      totalTimeMs: 0,
      safePercent: 0,
      cautionPercent: 0,
      dangerPercent: 0,
      faultPercent: 0,
      minDistance: 75,
      maxDistance: 75,
      avgDistance: 75,
      readingCount: 0,
      dangerBreachCount: 0,
    });
  }, []);

  const toggleFault = useCallback(() => {
    if (!simulatorRef.current) return;
    const nextFault = !isFault;
    setIsFaultState(nextFault);
    simulatorRef.current.setFault(nextFault);
  }, [isFault]);

  const updateSettings = useCallback((partial: Partial<SystemSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  }, []);

  const clearEventLog = useCallback(() => {
    setEventLog([]);
    try {
      localStorage.removeItem(STORAGE_KEY_EVENTS);
    } catch (e) {
      console.warn('Failed to clear storage', e);
    }
  }, []);

  const exportLogCsv = useCallback(() => {
    if (eventLog.length === 0) {
      alert('Event log is currently empty.');
      return;
    }

    const headers = ['Timestamp', 'ISO Date', 'From Zone', 'To Zone', 'Distance (cm)', 'Description'];
    const rows = eventLog.map((evt) => [
      new Date(evt.timestamp).toLocaleTimeString(),
      new Date(evt.timestamp).toISOString(),
      evt.fromZone,
      evt.toZone,
      evt.distanceCm.toFixed(1),
      `"${evt.description.replace(/"/g, '""')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `proximity_alert_log_${new Date().toISOString().replace(/[:.]/g, '-')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [eventLog]);

  return {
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
  };
}
