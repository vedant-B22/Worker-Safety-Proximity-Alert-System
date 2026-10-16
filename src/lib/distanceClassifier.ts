import { ThresholdSettings, ZoneStatus, MeasurementUnit } from '@/types/proximity';

export const SPEED_OF_SOUND_CM_PER_US = 0.0343; // Speed of sound at ~20°C in air: 343 m/s = 0.0343 cm/µs
export const SENSOR_MIN_CM = 2;
export const SENSOR_MAX_CM = 400;
export const SENSOR_BEAM_ANGLE_DEG = 15;

export const DEFAULT_THRESHOLDS: ThresholdSettings = {
  cautionCm: 50,
  dangerCm: 20,
};

/**
 * Pure function to classify measured distance into proximity zones.
 * - FAULT: when hardware fault is detected or distance is out of sensor spec (2 - 400 cm)
 * - DANGER: distance < dangerCm (default 20 cm)
 * - CAUTION: dangerCm <= distance <= cautionCm (default 20 - 50 cm)
 * - SAFE: distance > cautionCm (default > 50 cm)
 */
export function classifyDistance(
  cm: number,
  thresholds: ThresholdSettings = DEFAULT_THRESHOLDS,
  isFault: boolean = false
): ZoneStatus {
  if (isFault || isNaN(cm) || cm < SENSOR_MIN_CM || cm > SENSOR_MAX_CM) {
    return 'FAULT';
  }

  if (cm < thresholds.dangerCm) {
    return 'DANGER';
  }

  if (cm <= thresholds.cautionCm) {
    return 'CAUTION';
  }

  return 'SAFE';
}

/**
 * Computes estimated ultrasound round-trip echo travel time in microseconds (µs).
 * Time (µs) = (Distance in cm * 2) / 0.0343
 */
export function distanceToEchoMicroseconds(distanceCm: number): number {
  return Math.round((distanceCm * 2) / SPEED_OF_SOUND_CM_PER_US);
}

/**
 * Computes distance in cm from raw ultrasound echo time in microseconds.
 * Distance (cm) = (Echo Time in µs * 0.0343) / 2
 */
export function echoMicrosecondsToDistance(echoUs: number): number {
  return Number(((echoUs * SPEED_OF_SOUND_CM_PER_US) / 2).toFixed(1));
}

/**
 * Converts distance in cm to the chosen display unit (cm or inch).
 */
export function formatDistance(distanceCm: number, unit: MeasurementUnit = 'cm'): string {
  if (unit === 'inch') {
    const inches = distanceCm / 2.54;
    return `${inches.toFixed(1)} in`;
  }
  return `${distanceCm.toFixed(1)} cm`;
}

/**
 * Formats a raw number according to unit
 */
export function convertDistanceValue(distanceCm: number, unit: MeasurementUnit = 'cm'): number {
  if (unit === 'inch') {
    return Number((distanceCm / 2.54).toFixed(1));
  }
  return Number(distanceCm.toFixed(1));
}

/**
 * Validates custom threshold settings.
 */
export function validateThresholds(thresholds: { cautionCm: number; dangerCm: number }): {
  valid: boolean;
  error?: string;
} {
  const { cautionCm, dangerCm } = thresholds;

  if (isNaN(cautionCm) || isNaN(dangerCm)) {
    return { valid: false, error: 'Threshold values must be valid numbers' };
  }

  if (dangerCm < SENSOR_MIN_CM) {
    return { valid: false, error: `Danger threshold must be at least ${SENSOR_MIN_CM} cm` };
  }

  if (cautionCm > SENSOR_MAX_CM) {
    return { valid: false, error: `Caution threshold must not exceed ${SENSOR_MAX_CM} cm` };
  }

  if (dangerCm >= cautionCm) {
    return { valid: false, error: 'Caution threshold must be strictly greater than Danger threshold' };
  }

  return { valid: true };
}
