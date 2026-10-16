'use client';

import { useEffect, useRef, useCallback } from 'react';
import { ZoneStatus } from '@/types/proximity';

export function useAudioAlert(
  currentZone: ZoneStatus,
  soundEnabled: boolean,
  volume: number = 0.5
) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPlayingRef = useRef(false);

  // Initialize or resume AudioContext safely on user interaction
  const initAudio = useCallback(() => {
    if (typeof window === 'undefined') return null;

    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }

    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }

    return audioCtxRef.current;
  }, []);

  // Play a single synthesized tone with ADSR envelope
  const playTone = useCallback(
    (freq: number, durationSec: number, type: OscillatorType = 'sine') => {
      if (!soundEnabled || volume <= 0) return;
      const ctx = initAudio();
      if (!ctx || ctx.state !== 'running') return;

      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Industrial alarm tone profile
        const now = ctx.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.01, volume * 0.4), now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + durationSec);
      } catch (e) {
        console.warn('Audio tone error:', e);
      }
    },
    [soundEnabled, volume, initAudio]
  );

  // Play high urgency double-beep for DANGER
  const playDangerAlarm = useCallback(() => {
    playTone(960, 0.08, 'sawtooth');
    setTimeout(() => {
      playTone(1200, 0.08, 'sawtooth');
    }, 90);
  }, [playTone]);

  // Play single lower cautionary chirp for CAUTION
  const playCautionChirp = useCallback(() => {
    playTone(540, 0.12, 'sine');
  }, [playTone]);

  useEffect(() => {
    if (!soundEnabled || volume <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      isPlayingRef.current = false;
      return;
    }

    if (currentZone === 'DANGER') {
      // Rapid pulse every 300ms
      playDangerAlarm();
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(playDangerAlarm, 320);
      isPlayingRef.current = true;
    } else if (currentZone === 'CAUTION') {
      // Warning chirp every 1200ms
      playCautionChirp();
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(playCautionChirp, 1400);
      isPlayingRef.current = true;
    } else {
      // SAFE or FAULT - silence
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      isPlayingRef.current = false;
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [currentZone, soundEnabled, volume, playDangerAlarm, playCautionChirp]);

  return { initAudio };
}
