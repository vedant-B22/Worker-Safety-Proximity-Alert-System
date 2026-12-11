import { DistanceReading, DistanceSource } from '@/types/proximity';
import { distanceToEchoMicroseconds, SENSOR_MAX_CM, SENSOR_MIN_CM } from '../distanceClassifier';

interface SerialPortReader {
  read(): Promise<{ value?: Uint8Array; done: boolean }>;
  cancel(): Promise<void>;
  releaseLock(): void;
}

interface SerialPortReadable {
  getReader(): SerialPortReader;
}

interface SerialPortLike {
  open(options: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: SerialPortReadable | null;
}

interface NavigatorSerial {
  requestPort(): Promise<SerialPortLike>;
}

/**
 * SerialSource (Phase 2 Hardware Integration)
 *
 * Connects to a physical Arduino Uno over USB using the browser Web Serial API,
 * parses incoming `DIST:<cm>` lines at 9600 baud, and emits `DistanceReading` events
 * through the common `DistanceSource` interface.
 */
export class SerialSource implements DistanceSource {
  readonly id = 'serial';
  readonly name = 'Arduino Uno USB Serial';

  private port: SerialPortLike | null = null;
  private reader: SerialPortReader | null = null;
  private connected = false;
  private listeners: Set<(reading: DistanceReading) => void> = new Set();
  private disconnectListeners: Set<(reason?: string) => void> = new Set();

  public isRunning(): boolean {
    return this.connected;
  }

  public start(): void {
    // Connection requires a user gesture via connect()
  }

  public stop(): void {
    void this.disconnect();
  }

  public onReading(callback: (reading: DistanceReading) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  public onDisconnect(callback: (reason?: string) => void): () => void {
    this.disconnectListeners.add(callback);
    return () => {
      this.disconnectListeners.delete(callback);
    };
  }

  public async connect(baudRate = 9600): Promise<boolean> {
    if (typeof navigator === 'undefined' || !('serial' in navigator)) {
      throw new Error(
        'Web Serial API is not supported in this browser. Please use Google Chrome or Microsoft Edge.'
      );
    }

    const serial = (navigator as Navigator & { serial: NavigatorSerial }).serial;
    const selectedPort = await serial.requestPort();

    try {
      await selectedPort.open({ baudRate });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.toLowerCase().includes('already open') || msg.toLowerCase().includes('failed to open')) {
        throw new Error(
          'Could not open USB port. Make sure Arduino IDE / Cloud Serial Monitor is closed and try again.'
        );
      }
      throw err;
    }

    this.port = selectedPort;
    this.connected = true;
    void this.readLoop();
    return true;
  }

  public async disconnect(reason?: string): Promise<void> {
    const wasConnected = this.connected;
    this.connected = false;

    if (this.reader) {
      try {
        await this.reader.cancel();
      } catch {
        // Ignore cancel errors during teardown
      }
      try {
        this.reader.releaseLock();
      } catch {
        // Ignore release errors
      }
      this.reader = null;
    }

    if (this.port) {
      try {
        await this.port.close();
      } catch {
        // Ignore close errors if port already unplugged
      }
      this.port = null;
    }

    if (wasConnected) {
      this.disconnectListeners.forEach((cb) => cb(reason));
    }
  }

  private async readLoop(): Promise<void> {
    if (!this.port?.readable) {
      await this.disconnect('USB serial stream is not readable.');
      return;
    }

    const decoder = new TextDecoder();
    let buffer = '';
    this.reader = this.port.readable.getReader();

    try {
      while (this.connected && this.reader) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (!value) continue;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (line) {
            this.parseLine(line);
          }
        }
      }
    } catch (err) {
      if (this.connected) {
        const msg = err instanceof Error ? err.message : 'USB serial connection lost.';
        await this.disconnect(msg);
        return;
      }
    }

    if (this.connected) {
      await this.disconnect('Arduino disconnected.');
    }
  }

  private parseLine(line: string): void {
    const now = Date.now();
    let numericStr = line;

    if (line.startsWith('DIST:')) {
      numericStr = line.slice(5).trim();
    } else if (!/^-?\d+(\.\d+)?$/.test(line)) {
      return;
    }

    const value = parseFloat(numericStr);
    if (isNaN(value) || value < SENSOR_MIN_CM || value > SENSOR_MAX_CM) {
      this.notify({
        distanceCm: isNaN(value) ? 0 : value,
        timestamp: now,
        isFault: true,
        faultReason:
          value === 0 || isNaN(value)
            ? 'NO ECHO DETECTED (TIMEOUT)'
            : `OUT OF RANGE (${value.toFixed(1)} cm)`,
        rawEchoMicroseconds: 0,
      });
      return;
    }

    const rounded = Number(value.toFixed(1));
    this.notify({
      distanceCm: rounded,
      timestamp: now,
      isFault: false,
      rawEchoMicroseconds: distanceToEchoMicroseconds(rounded),
    });
  }

  private notify(reading: DistanceReading): void {
    this.listeners.forEach((callback) => {
      try {
        callback(reading);
      } catch (err) {
        console.error('Error in serial distance listener:', err);
      }
    });
  }
}

export const SerialSourceStub = SerialSource;
