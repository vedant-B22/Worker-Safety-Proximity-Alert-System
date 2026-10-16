'use client';

import React from 'react';
import { ZoneStatus } from '@/types/proximity';

interface DangerFlashOverlayProps {
  currentZone: ZoneStatus;
  enabled: boolean;
}

export const DangerFlashOverlay: React.FC<DangerFlashOverlayProps> = ({
  currentZone,
  enabled,
}) => {
  if (!enabled || currentZone !== 'DANGER') return null;

  return (
    <div
      className="fixed inset-0 pointer-events-none z-30 transition-opacity duration-150 animate-pulse"
      style={{
        boxShadow: 'inset 0 0 60px rgba(239, 68, 68, 0.45), inset 0 0 120px rgba(220, 38, 38, 0.25)',
        border: '3px solid rgba(239, 68, 68, 0.85)',
      }}
    >
      {/* Top Warning Banner Stripe */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-red-500 shadow-[0_0_15px_#ef4444]" />
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-red-500 shadow-[0_0_15px_#ef4444]" />
    </div>
  );
};
