import type { Booking } from '@/types';
import { minutesToTime } from '@/lib/time';

interface Props {
  bookings: Booking[];
  currentTime: number;
  candidateStart?: number;
  candidateEnd?: number;
  showCandidate?: boolean;
  candidateState?: 'neutral' | 'valid' | 'invalid';
}

const hourMarks = [0, 6, 12, 18, 24];

export default function Timeline({
  bookings,
  currentTime,
  candidateStart,
  candidateEnd,
  showCandidate,
  candidateState = 'neutral',
}: Props) {
  const candidateColor =
    candidateState === 'valid'
      ? 'bg-emerald-400/30 border-emerald-500'
      : candidateState === 'invalid'
        ? 'bg-amber-400/30 border-amber-500'
        : 'bg-blue-400/25 border-blue-500';

  return (
    <div>
      <div className="relative">
        {/* Track */}
        <div className="relative h-14 overflow-visible rounded-lg bg-slate-100">
          {/* Existing bookings */}
          {bookings.map((b) => {
            const widthPct = ((b.end - b.start) / 1440) * 100;
            return (
              <div
                key={b.id}
                className="absolute top-0 flex h-full items-center justify-center overflow-hidden rounded border border-rose-300 bg-rose-200"
                style={{
                  left: `${(b.start / 1440) * 100}%`,
                  width: `${widthPct}%`,
                }}
                title={`${b.title}: ${minutesToTime(b.start)}\u2013${minutesToTime(b.end)}`}
              >
                {widthPct > 8 && (
                  <span className="truncate px-1 text-[10px] font-medium text-rose-800">
                    {b.title}
                  </span>
                )}
              </div>
            );
          })}

          {/* Candidate interval overlay */}
          {showCandidate &&
            candidateStart !== undefined &&
            candidateEnd !== undefined &&
            candidateStart < candidateEnd && (
              <div
                className={`absolute top-0 h-full rounded border-2 transition-all duration-300 ${candidateColor}`}
                style={{
                  left: `${(candidateStart / 1440) * 100}%`,
                  width: `${((candidateEnd - candidateStart) / 1440) * 100}%`,
                }}
              />
            )}

          {/* Current time marker */}
          <div
            className="pointer-events-none absolute top-0 z-20 h-full w-0.5 bg-slate-700"
            style={{ left: `${(currentTime / 1440) * 100}%` }}
          >
            <div className="absolute -left-1 -top-1.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-slate-700 shadow" />
          </div>
        </div>

        {/* Hour labels */}
        <div className="mt-1.5 flex justify-between font-medium text-[11px] text-slate-400">
          {hourMarks.map((h) => (
            <span key={h}>{String(h).padStart(2, '0')}:00</span>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-3 rounded border border-rose-300 bg-rose-200" />
          <span>Existing booking</span>
        </div>
        {showCandidate && (
          <div className="flex items-center gap-1.5">
            <div
              className={`h-3 w-3 rounded border-2 ${candidateColor}`}
            />
            <span>Your interval</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <div className="h-3 w-0.5 bg-slate-700" />
          <span>Current time ({minutesToTime(currentTime)})</span>
        </div>
      </div>
    </div>
  );
}
