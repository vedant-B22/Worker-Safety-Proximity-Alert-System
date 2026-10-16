'use client';

import React, { useState } from 'react';
import { ZoneTransitionEvent, MeasurementUnit, ZoneStatus } from '@/types/proximity';
import { formatDistance } from '@/lib/distanceClassifier';
import { Download, Trash2, ListFilter, AlertOctagon, History } from 'lucide-react';

interface EventLogTableProps {
  events: ZoneTransitionEvent[];
  onClear: () => void;
  onExportCsv: () => void;
  unit: MeasurementUnit;
}

export const EventLogTable: React.FC<EventLogTableProps> = ({
  events,
  onClear,
  onExportCsv,
  unit,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'DANGER_ONLY' | 'FAULTS'>('ALL');

  const filteredEvents = events.filter((evt) => {
    if (filter === 'DANGER_ONLY') {
      return evt.toZone === 'DANGER' || evt.fromZone === 'DANGER';
    }
    if (filter === 'FAULTS') {
      return evt.toZone === 'FAULT' || evt.fromZone === 'FAULT';
    }
    return true;
  });

  const getBadgeStyle = (zone: ZoneStatus) => {
    switch (zone) {
      case 'DANGER':
        return 'bg-red-950/80 text-red-400 border border-red-500/50';
      case 'CAUTION':
        return 'bg-amber-950/80 text-amber-400 border border-amber-500/50';
      case 'FAULT':
        return 'bg-purple-950/80 text-purple-400 border border-purple-500/50';
      case 'SAFE':
      default:
        return 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/50';
    }
  };

  return (
    <div className="bg-zinc-950/80 rounded-2xl border border-zinc-800/80 p-5 backdrop-blur-sm shadow-xl flex flex-col">
      {/* Header & Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
        <div>
          <div className="flex items-center gap-2">
            <History className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-white">
              Zone Transition &amp; Hazard Event Log
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-0.5">
            Audit trail of proximity breaches and state transitions (persisted locally)
          </p>
        </div>

        {/* Action buttons: Filter, Export CSV, Clear */}
        <div className="flex items-center flex-wrap gap-2">
          {/* Filter Dropdown */}
          <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-700/80 rounded-lg px-2 py-1 text-xs font-mono text-zinc-300">
            <ListFilter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
              className="bg-transparent text-xs font-mono text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-zinc-900 text-zinc-200">
                All Events ({events.length})
              </option>
              <option value="DANGER_ONLY" className="bg-zinc-900 text-zinc-200">
                Danger Events
              </option>
              <option value="FAULTS" className="bg-zinc-900 text-zinc-200">
                Faults
              </option>
            </select>
          </div>

          {/* Export CSV */}
          <button
            onClick={onExportCsv}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-cyan-300 hover:text-cyan-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            title="Download complete event log as CSV"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>

          {/* Clear Log */}
          <button
            onClick={() => {
              if (confirm('Clear the persistent event log?')) {
                onClear();
              }
            }}
            disabled={events.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-zinc-900 hover:bg-red-950/60 border border-zinc-700 hover:border-red-600/60 text-zinc-400 hover:text-red-300 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            title="Clear all stored events"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="mt-3 overflow-x-auto max-h-[320px] overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
        {filteredEvents.length === 0 ? (
          <div className="py-12 text-center text-xs font-mono text-zinc-400 flex flex-col items-center justify-center gap-2">
            <AlertOctagon className="w-6 h-6 text-zinc-400" />
            <span>No transition events recorded in this session yet.</span>
            <span className="text-[11px] text-zinc-400">
              Drag the manual slider or run an auto mode to trigger zone crossings.
            </span>
          </div>
        ) : (
          <table className="w-full text-left text-xs font-mono">
            <thead className="sticky top-0 bg-zinc-900 text-[10px] uppercase text-zinc-400 border-b border-zinc-800 z-10">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Transition</th>
                <th className="py-2.5 px-3">Distance</th>
                <th className="py-2.5 px-3">System Log Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850">
              {filteredEvents.map((evt) => {
                const dateObj = new Date(evt.timestamp);
                const timeStr = dateObj.toLocaleTimeString([], {
                  hour12: false,
                  minute: '2-digit',
                  second: '2-digit',
                }) + `.${dateObj.getMilliseconds().toString().padStart(3, '0')}`;

                const isDangerArrival = evt.toZone === 'DANGER';

                return (
                  <tr
                    key={evt.id}
                    className={`hover:bg-zinc-900/60 transition-colors ${
                      isDangerArrival ? 'bg-red-950/20' : ''
                    }`}
                  >
                    {/* Timestamp */}
                    <td className="py-2 px-3 text-zinc-400 whitespace-nowrap">
                      {timeStr}
                    </td>

                    {/* Transition Badges */}
                    <td className="py-2 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${getBadgeStyle(
                            evt.fromZone
                          )}`}
                        >
                          {evt.fromZone}
                        </span>
                        <span className="text-zinc-600">➔</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${getBadgeStyle(
                            evt.toZone
                          )}`}
                        >
                          {evt.toZone}
                        </span>
                      </div>
                    </td>

                    {/* Distance */}
                    <td className="py-2 px-3 text-zinc-200 font-bold whitespace-nowrap">
                      {formatDistance(evt.distanceCm, unit)}
                    </td>

                    {/* Description */}
                    <td className="py-2 px-3 text-zinc-300">
                      <span className={isDangerArrival ? 'text-red-400 font-semibold' : ''}>
                        {evt.description}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="mt-3 pt-2 border-t border-zinc-800/80 flex items-center justify-between text-[11px] font-mono text-zinc-400">
        <span>Logged Transitions: {events.length}</span>
        <span>Storage: localStorage (Persistent)</span>
      </div>
    </div>
  );
};
