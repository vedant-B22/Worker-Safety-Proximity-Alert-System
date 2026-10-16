import { DistanceReading, DistanceSource, SimulatorMode } from '@/types/proximity';
import { distanceToEchoMicroseconds, SENSOR_MAX_CM, SENSOR_MIN_CM } from '../distanceClassifier';

export class SimulatorSource implements DistanceSource {
  readonly id = 'simulator';
  readonly name = 'HC-SR04 Virtual Simulator';

  private timerId: ReturnType<typeof setInterval> | null = null;
  private listeners: Set<(reading: DistanceReading) => void> = new Set();

  private _mode: SimulatorMode = 'walking_worker';
  private _manualDistance = 75; // Initial manual distance
  private _currentSimDistance = 75;
  private _isFault = false;
  private _faultType: 'timeout' | 'zero' | 'out_of_range' = 'timeout';
  private _tickCount = 0;
  private _isRunning = false;

  // State variables for auto modes
  private patrolVelocity = 2.0;
  private approachDistance = 150;
  private retreatDistance = 15;

  constructor() {
    this._currentSimDistance = 75;
  }

  public get mode(): SimulatorMode {
    return this._mode;
  }

  public get manualDistance(): number {
    return this._manualDistance;
  }

  public get isFault(): boolean {
    return this._isFault;
  }

  public setMode(mode: SimulatorMode): void {
    this._mode = mode;
    if (mode === 'approach') {
      this.approachDistance = 150;
    } else if (mode === 'retreat') {
      this.retreatDistance = 15;
    } else if (mode === 'sudden_obstacle') {
      this._currentSimDistance = 11.2;
    }
  }

  public setManualDistance(cm: number): void {
    this._manualDistance = Math.min(SENSOR_MAX_CM, Math.max(SENSOR_MIN_CM, cm));
    if (this._mode === 'manual') {
      this._currentSimDistance = this._manualDistance;
    }
  }

  public setFault(fault: boolean, faultType: 'timeout' | 'zero' | 'out_of_range' = 'timeout'): void {
    this._isFault = fault;
    this._faultType = faultType;
  }

  public isRunning(): boolean {
    return this._isRunning;
  }

  public start(): void {
    if (this._isRunning) return;
    this._isRunning = true;

    // HC-SR04 real cycle rate: 150 ms between pulses
    this.timerId = setInterval(() => {
      this.tick();
    }, 150);

    // Immediate first tick
    this.tick();
  }

  public stop(): void {
    this._isRunning = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  public reset(): void {
    this._tickCount = 0;
    this._isFault = false;
    this.patrolVelocity = 2.0;
    this.approachDistance = 150;
    this.retreatDistance = 15;
    this._currentSimDistance = 75;
    this._manualDistance = 75;
    this.tick();
  }

  public onReading(callback: (reading: DistanceReading) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  private tick(): void {
    this._tickCount++;
    const now = Date.now();

    // 1. Fault injection logic
    if (this._isFault) {
      let faultReading: DistanceReading;
      if (this._faultType === 'zero') {
        faultReading = {
          distanceCm: 0,
          timestamp: now,
          isFault: true,
          faultReason: 'HARDWARE SHORT: 0 cm reading',
          rawEchoMicroseconds: 0,
        };
      } else if (this._faultType === 'out_of_range') {
        faultReading = {
          distanceCm: 850,
          timestamp: now,
          isFault: true,
          faultReason: 'ECHO TIMEOUT (> 400 cm limit)',
          rawEchoMicroseconds: 49562,
        };
      } else {
        faultReading = {
          distanceCm: NaN,
          timestamp: now,
          isFault: true,
          faultReason: 'NO ECHO DETECTED (TIMEOUT)',
          rawEchoMicroseconds: 0,
        };
      }
      this.notify(faultReading);
      return;
    }

    // 2. Compute base distance depending on mode
    let baseDist = this._currentSimDistance;

    switch (this._mode) {
      case 'manual':
        baseDist = this._manualDistance;
        break;

      case 'idle_patrol':
        // Smooth random walk between 5 and 200 cm
        baseDist += this.patrolVelocity;
        if (baseDist >= 195) {
          this.patrolVelocity = -Math.abs(1.5 + Math.random() * 2.5);
        } else if (baseDist <= 10) {
          this.patrolVelocity = Math.abs(1.5 + Math.random() * 2.5);
        } else {
          // slight random steer
          this.patrolVelocity += (Math.random() - 0.5) * 0.8;
          // clamp velocity
          this.patrolVelocity = Math.max(-4, Math.min(4, this.patrolVelocity));
        }
        break;

      case 'approach':
        // Steadily decreases from 150 to 5 cm, then holds
        if (this.approachDistance > 6.0) {
          this.approachDistance -= 2.2;
        } else {
          this.approachDistance = 5.5 + Math.sin(this._tickCount * 0.2) * 1.0;
        }
        baseDist = this.approachDistance;
        break;

      case 'retreat':
        // Steadily increases to 200 cm, then holds
        if (this.retreatDistance < 200.0) {
          this.retreatDistance += 2.4;
        } else {
          this.retreatDistance = 200 + Math.sin(this._tickCount * 0.2) * 2.0;
        }
        baseDist = this.retreatDistance;
        break;

      case 'sudden_obstacle':
        // Instantly drops to under 15 cm
        baseDist = 11.5 + Math.sin(this._tickCount * 0.4) * 1.5;
        break;

      case 'walking_worker':
      default: {
        // Continuous sine-wave motion in and out of all three zones:
        // Midpoint 65 cm, amplitude 55 cm -> range 10 cm (DANGER) to 120 cm (SAFE)
        // Cycle period: ~65 ticks * 150ms ~ 9.75 seconds
        const angle = (this._tickCount * 2 * Math.PI) / 65;
        baseDist = 65 + 55 * Math.sin(angle);
        break;
      }
    }

    // 3. Add realistic ultrasonic sensor jitter: ±0.6 cm
    const jitter = (Math.random() - 0.5) * 1.2;
    let finalDist = baseDist + jitter;

    // Clamp to hardware operating specifications
    finalDist = Math.max(SENSOR_MIN_CM, Math.min(SENSOR_MAX_CM, finalDist));
    finalDist = Number(finalDist.toFixed(1));

    this._currentSimDistance = finalDist;

    const reading: DistanceReading = {
      distanceCm: finalDist,
      timestamp: now,
      isFault: false,
      rawEchoMicroseconds: distanceToEchoMicroseconds(finalDist),
    };

    this.notify(reading);
  }

  private notify(reading: DistanceReading): void {
    this.listeners.forEach((callback) => {
      try {
        callback(reading);
      } catch (err) {
        console.error('Error in distance listener:', err);
      }
    });
  }
}
