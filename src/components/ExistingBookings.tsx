import { Inbox } from 'lucide-react';
import type { Booking } from '@/types';
import { minutesToTime, formatDuration } from '@/lib/time';

interface Props {
  bookings: Booking[];
  roomBlocked: boolean;
  blockedReason?: string;
}

export default function ExistingBookings({
  bookings,
  roomBlocked,
  blockedReason,
}: Props) {
  if (roomBlocked) {
    return (
      <div className="py-10 text-center">
        <Inbox className="mx-auto mb-2 h-8 w-8 text-rose-300" />
        <p className="text-sm font-medium text-rose-600">Room is blocked</p>
        <p className="mt-1 text-xs text-slate-500">{blockedReason}</p>
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="py-10 text-center">
        <Inbox className="mx-auto mb-2 h-8 w-8 text-slate-300" />
        <p className="text-sm text-slate-400">
          No existing bookings for this room today.
        </p>
      </div>
    );
  }

  const sorted = [...bookings].sort((a, b) => a.start - b.start);

  return (
    <ul className="space-y-2">
      {sorted.map((booking) => (
        <li
          key={booking.id}
          className="flex items-center gap-3 rounded-lg border border-slate-100 p-3 transition-colors hover:bg-slate-50"
        >
          <div className="h-10 w-1 flex-shrink-0 rounded-full bg-rose-300" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-900">
              {booking.title}
            </p>
            <p className="text-xs text-slate-500">{booking.bookedBy}</p>
          </div>
          <div className="flex-shrink-0 text-right">
            <p className="text-sm font-semibold text-slate-700">
              {minutesToTime(booking.start)}&ndash;{minutesToTime(booking.end)}
            </p>
            <p className="text-xs text-slate-400">
              {formatDuration(booking.end - booking.start)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
