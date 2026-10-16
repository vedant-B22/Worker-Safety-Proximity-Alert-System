export type ZoneStatus = 'SAFE' | 'CAUTION' | 'DANGER' | 'FAULT';

export type SimulatorMode =
  | 'manual'
  | 'idle_patrol'
  | 'approach'
  | 'retreat'
  | 'sudden_obstacle'
  | 'walking_worker';

export type MeasurementUnit = 'cm' | 'inch';

export interface DistanceReading {
  distanceCm: number;
  timestamp: number;
  isFault?: boolean;
  faultReason?: string;
  rawEchoMicroseconds?: number;
}

export interface ThresholdSettings {
  cautionCm: number;
  dangerCm: number;
}

export interface SystemSettings {
  thresholds: ThresholdSettings;
  smoothingEnabled: boolean;
  smoothingWindow: number;
  unit: MeasurementUnit;
  soundEnabled: boolean;
  soundVolume: number; // 0.0 to 1.0
  screenFlashEnabled: boolean;
}

export interface ZoneTransitionEvent {
  id: string;
  timestamp: number;
  fromZone: ZoneStatus;
  toZone: ZoneStatus;
  distanceCm: number;
  description: string;
}

export interface ZoneStats {
  safeTimeMs: number;
  cautionTimeMs: number;
  dangerTimeMs: number;
  faultTimeMs: number;
  totalTimeMs: number;
  safePercent: number;
  cautionPercent: number;
  dangerPercent: number;
  faultPercent: number;
  minDistance: number;
  maxDistance: number;
  avgDistance: number;
  readingCount: number;
  dangerBreachCount: number;
}

export interface DistanceSource {
  readonly id: string;
  readonly name: string;
  start(): void;
  stop(): void;
  isRunning(): boolean;
  onReading(callback: (reading: DistanceReading) => void): () => void;
}
