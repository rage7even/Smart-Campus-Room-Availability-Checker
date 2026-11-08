import { Building2, Users, Lock, Check } from 'lucide-react';
import type { Room } from '@/types';

interface Props {
  rooms: Room[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function RoomSelector({ rooms, selectedId, onSelect }: Props) {
  if (rooms.length === 0) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600" role="status">
        No rooms match these filters. Adjust the attendee count or equipment.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {rooms.map((room) => {
        const selected = room.id === selectedId;
        return (
          <button
            key={room.id}
            onClick={() => onSelect(room.id)}
            aria-pressed={selected}
            className={`group relative text-left rounded-xl border-2 p-4 transition-all duration-200 ${
              selected
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between">
              <Building2
                className={`h-5 w-5 ${selected ? 'text-blue-600' : 'text-slate-400'}`}
              />
              <div className="flex gap-1">
                {room.blocked && (
                  <Lock className="h-4 w-4 text-rose-500" aria-label="Blocked" />
                )}
                {selected && <Check className="h-4 w-4 text-blue-600" />}
              </div>
            </div>

            <h3 className="mt-2 text-sm font-semibold text-slate-900">{room.name}</h3>
            <p className="mt-0.5 text-xs text-slate-500">{room.building}</p>

            <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
              <Users className="h-3.5 w-3.5" />
              <span>{room.capacity} seats</span>
            </div>

            <div className="mt-2 flex flex-wrap gap-1">
              {room.features.slice(0, 2).map((f) => (
                <span
                  key={f}
                  className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500"
                >
                  {f}
                </span>
              ))}
            </div>

            {room.blocked && (
              <span className="mt-2 inline-block rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-600">
                Blocked
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
