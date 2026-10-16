import { DistanceReading, DistanceSource } from '@/types/proximity';

/**
 * SerialSource (Phase 2 Hardware Integration Stub)
 *
 * This class implements the common `DistanceSource` interface. In Phase 2,
 * it connects to the Arduino Uno via the Web Serial API (or a local WebSocket/Serial bridge),
 * parses incoming serial telemetry (e.g., `DIST:34.2\n`), and feeds readings into the same pipeline.
 */
export class SerialSourceStub implements DistanceSource {
  readonly id = 'serial';
  readonly name = 'Arduino Uno USB Serial (Phase 2)';

  private isConnected = false;
  private listeners: Set<(reading: DistanceReading) => void> = new Set();

  start(): void {
    console.warn(
      '[SerialSource] Arduino Uno Web Serial connection is slated for Phase 2 hardware integration.'
    );
  }

  stop(): void {
    this.isConnected = false;
  }

  isRunning(): boolean {
    return this.isConnected;
  }

  onReading(callback: (reading: DistanceReading) => void): () => void {
    this.listeners.add(callback);
    return () => {
      this.listeners.delete(callback);
    };
  }

  // Phase 2 hook for Web Serial port binding
  async requestPort(): Promise<boolean> {
    throw new Error('Web Serial integration will be enabled in Phase 2.');
  }
}
