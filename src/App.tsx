import { useMemo, useState } from 'react';
import {
  DoorOpen,
  Building2,
  CalendarDays,
  Search,
  RotateCcw,
  CalendarRange,
} from 'lucide-react';
import { rooms, DEFAULT_CURRENT_TIME } from '@/data/sampleData';
import { timeToMinutes, formatDuration } from '@/lib/time';
import { checkAvailability } from '@/lib/availability';
import { filterRooms, selectedMatchingRoom } from '@/lib/filterRooms';
import type { ValidationResult } from '@/types';
import RoomSelector from '@/components/RoomSelector';
import Timeline from '@/components/Timeline';
import ExistingBookings from '@/components/ExistingBookings';
import ResultDisplay from '@/components/ResultDisplay';

const equipmentOptions = [...new Set(rooms.flatMap((room) => room.features))].sort();

function parseAttendeeCount(value: string): number | null {
  if (!/^[1-9]\d*$/.test(value)) return null;
  const count = Number(value);
  return Number.isSafeInteger(count) ? count : null;
}

function App() {
  const [attendeeInput, setAttendeeInput] = useState('1');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(rooms[0].id);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [endAtClosing, setEndAtClosing] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);

  const attendeeCount = parseAttendeeCount(attendeeInput);
  const matchingRooms = useMemo(
    () => attendeeCount === null ? [] : filterRooms(rooms, attendeeCount, selectedEquipment),
    [attendeeCount, selectedEquipment],
  );
  const selectedRoom = selectedMatchingRoom(matchingRooms, selectedRoomId);

  const currentMinutes = timeToMinutes(DEFAULT_CURRENT_TIME);
  const startMinutes = startTime ? timeToMinutes(startTime) : null;
  const endMinutes = endAtClosing ? 1440 : endTime ? timeToMinutes(endTime) : null;

  const duration =
    startMinutes !== null && endMinutes !== null ? endMinutes - startMinutes : null;

  const showCandidate =
    startMinutes !== null && endMinutes !== null && startMinutes < endMinutes;

  const candidateState: 'neutral' | 'valid' | 'invalid' =
    result === null ? 'neutral' : result.valid ? 'valid' : 'invalid';

  const clearResult = () => setResult(null);

  const updateFilters = (nextAttendees: string, nextEquipment: string[]) => {
    setAttendeeInput(nextAttendees);
    setSelectedEquipment(nextEquipment);
    const count = parseAttendeeCount(nextAttendees);
    const nextRooms = count === null ? [] : filterRooms(rooms, count, nextEquipment);
    setSelectedRoomId((id) => selectedMatchingRoom(nextRooms, id)?.id ?? null);
    clearResult();
  };

  const handleRoomSelect = (id: string) => {
    if (!matchingRooms.some((room) => room.id === id)) return;
    setSelectedRoomId(id);
    clearResult();
  };

  const handleCheck = () => {
    if (!selectedRoom) return;
    if (startMinutes === null || endMinutes === null) {
      setResult({
        valid: false,
        reason: 'Please select both a start time and an end time.',
      });
      return;
    }
    const res = checkAvailability(startMinutes, endMinutes, currentMinutes, selectedRoom);
    setResult(res);
  };

  const handleReset = () => {
    setStartTime('');
    setEndTime('');
    setEndAtClosing(false);
    clearResult();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
              <DoorOpen className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                Smart Campus Room Availability Checker
              </h1>
              <p className="text-sm text-slate-500">
                Check a room&rsquo;s availability before booking &mdash; read-only,
                no commitment.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        {/* Step 1: Select a Room */}
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">
              1. Select a Room
            </h2>
          </div>
          <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="grid gap-4 sm:grid-cols-[minmax(0,180px)_1fr]">
              <div>
                <label htmlFor="attendee-count" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Attendees
                </label>
                <input
                  id="attendee-count"
                  type="number"
                  min="1"
                  step="1"
                  value={attendeeInput}
                  onChange={(e) => updateFilters(e.target.value, selectedEquipment)}
                  aria-invalid={attendeeCount === null}
                  aria-describedby={attendeeCount === null ? 'attendee-error' : undefined}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
                {attendeeCount === null && (
                  <p id="attendee-error" className="mt-1 text-sm text-rose-700" role="alert">
                    Enter a whole number of attendees, at least 1.
                  </p>
                )}
              </div>
              <fieldset>
                <legend className="mb-1.5 text-sm font-medium text-slate-700">Equipment</legend>
                <div className="flex flex-wrap gap-2">
                  {equipmentOptions.map((item) => (
                    <label key={item} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700">
                      <input
                        type="checkbox"
                        checked={selectedEquipment.includes(item)}
                        onChange={(e) => updateFilters(
                          attendeeInput,
                          e.target.checked
                            ? [...selectedEquipment, item]
                            : selectedEquipment.filter((selected) => selected !== item),
                        )}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          </div>
          <RoomSelector
            rooms={matchingRooms}
            selectedId={selectedRoomId}
            onSelect={handleRoomSelect}
          />
          {!selectedRoom && matchingRooms.length > 0 && (
            <p className="mt-3 text-sm text-blue-800" role="status">
              Choose a matching room to see its schedule and check availability.
            </p>
          )}
        </section>

        {/* Step 2: Today's Schedule (Timeline) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-semibold text-slate-900">
              Today&rsquo;s Schedule
            </h2>
          </div>
          {selectedRoom ? <Timeline
            bookings={selectedRoom.bookings}
            currentTime={currentMinutes}
            candidateStart={startMinutes ?? undefined}
            candidateEnd={endMinutes ?? undefined}
            showCandidate={showCandidate}
            candidateState={candidateState}
          /> : <p className="text-sm text-slate-500">Choose a matching room to see its schedule.</p>}
        </section>

        {/* Step 3 + Existing Bookings */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Check Availability form */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Search className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                2. Check Availability
              </h2>
            </div>

            <div className="space-y-4">
              {/* Fixed simulated current time */}
              <div>
                <p className="mb-1.5 text-sm font-medium text-slate-700">
                  Simulated current time
                </p>
                <p className="text-sm font-semibold text-slate-800">{DEFAULT_CURRENT_TIME}</p>
                <p className="mt-1 text-xs text-slate-400">
                  This fixed time simulates &ldquo;now&rdquo; for validation.
                </p>
              </div>

              {/* Start & End times */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Start time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      clearResult();
                    }}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    End time
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    disabled={endAtClosing}
                    onChange={(e) => {
                      setEndTime(e.target.value);
                      clearResult();
                    }}
                    className={`w-full rounded-lg border px-3 py-2.5 text-sm outline-none transition-all focus:ring-2 focus:ring-blue-200 ${
                      endAtClosing
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-400'
                        : 'border-slate-200 focus:border-blue-500'
                    }`}
                  />
                  <label className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={endAtClosing}
                      onChange={(e) => {
                        setEndAtClosing(e.target.checked);
                        clearResult();
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Until campus close (24:00)
                  </label>
                </div>
              </div>

              {/* AM/PM hint */}
              <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
                AM = before noon, PM = after noon. 12:00 AM is midnight; 12:00 PM is noon.
              </p>

              {/* Duration helper */}
              {duration !== null && duration > 0 && (
                <div className="rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
                  Duration:{' '}
                  <span className="font-semibold text-slate-800">
                    {formatDuration(duration)}
                  </span>
                  {duration > 120 && (
                    <span className="ml-2 font-medium text-rose-600">
                      (exceeds 120 min maximum)
                    </span>
                  )}
                </div>
              )}
              {duration !== null && duration <= 0 && (
                <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
                  End time must be after start time.
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={handleCheck}
                  disabled={!selectedRoom}
                  className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <Search className="h-4 w-4" />
                  Check Availability
                </button>
                <button
                  onClick={handleReset}
                  className="flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition-all hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-200"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear
                </button>
              </div>
            </div>

            {/* Result */}
            <div className="mt-5">
              {selectedRoom
                ? <ResultDisplay result={result} />
                : <p className="rounded-xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">Choose a matching room before checking availability.</p>}
            </div>
          </section>

          {/* Existing Bookings */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CalendarRange className="h-5 w-5 text-blue-600" />
              <h2 className="text-base font-semibold text-slate-900">
                Existing Bookings
              </h2>
            </div>
            {selectedRoom ? <ExistingBookings
              bookings={selectedRoom.bookings}
              roomBlocked={selectedRoom.blocked}
              blockedReason={selectedRoom.blockedReason}
            /> : <p className="text-sm text-slate-500">Choose a matching room to see its bookings.</p>}
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 sm:px-6">
          <p className="text-center text-xs text-slate-400">
            Prototype v1 &middot; Fictional sample data &middot; No actual bookings
            are created or modified
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
