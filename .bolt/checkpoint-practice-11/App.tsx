import { useState, type FormEvent } from 'react'
import {
  Clock,
  DoorOpen,
  CalendarClock,
  CheckCircle2,
  XCircle,
  Info,
  ListChecks,
} from 'lucide-react'
import {
  ROOM_NAME,
  NOW,
  EXISTING_BOOKINGS,
  checkAvailability,
  minutesToHHMM,
  hhmmToMinutes,
  type CheckResult,
} from '@/availability'

const DEFAULT_START = '11:00'
const DEFAULT_END = '12:00'

type SubmittedTimes = { start: number; end: number }

export default function App() {
  const [startInput, setStartInput] = useState(DEFAULT_START)
  const [endInput, setEndInput] = useState(DEFAULT_END)
  const [result, setResult] = useState<CheckResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState<SubmittedTimes | null>(null)

  function handleStartChange(value: string) {
    setStartInput(value)
    setResult(null)
    setError(null)
    setSubmitted(null)
  }

  function handleEndChange(value: string) {
    setEndInput(value)
    setResult(null)
    setError(null)
    setSubmitted(null)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const start = hhmmToMinutes(startInput)
    const end = hhmmToMinutes(endInput)

    if (start === null) {
      setError('Start time must be in 24-hour HH:MM format (e.g. 11:00).')
      setResult(null)
      setSubmitted(null)
      return
    }
    if (end === null) {
      setError('End time must be in 24-hour HH:MM format (e.g. 12:00).')
      setResult(null)
      setSubmitted(null)
      return
    }

    setSubmitted({ start, end })
    setResult(checkAvailability(start, end))
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-campus-50 to-slate-100 text-slate-800">
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center gap-2 text-campus-700 mb-3">
            <CalendarClock className="w-5 h-5" />
            <span className="text-sm font-semibold uppercase tracking-wider">
              Smart Campus
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 leading-tight">
            Room Availability Checker
          </h1>
          <p className="mt-3 text-slate-600 leading-relaxed">
            Check whether a campus room is free for your chosen time. This tool
            only checks availability — it does not reserve or book a room.
          </p>
        </header>

        {/* Room card */}
        <section className="mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-campus-100 text-campus-700">
                <DoorOpen className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Selected Room
                </p>
                <p className="text-xl font-semibold text-slate-900">{ROOM_NAME}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:justify-end">
              <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-amber-100 text-amber-700">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Current Time (fictional)
                </p>
                <p className="text-xl font-semibold text-slate-900 tabular-nums">
                  {minutesToHHMM(NOW)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Existing bookings */}
        <section className="mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-3">
            <ListChecks className="w-5 h-5 text-campus-700" />
            <h2 className="text-lg font-semibold text-slate-900">
              Existing Bookings
            </h2>
          </div>
          {EXISTING_BOOKINGS.length === 0 ? (
            <p className="text-slate-500 text-sm">No existing bookings today.</p>
          ) : (
            <ul className="space-y-2">
              {EXISTING_BOOKINGS.map((b, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-4 py-2.5"
                >
                  <span className="text-sm text-slate-600">Booking {i + 1}</span>
                  <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                    {minutesToHHMM(b.start)} – {minutesToHHMM(b.end)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Checker form */}
        <section className="mb-6 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            Check a Time
          </h2>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="start-time"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  Start time (24-hour)
                </label>
                <input
                  id="start-time"
                  type="time"
                  value={startInput}
                  onChange={(e) => handleStartChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-campus-500 transition"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="end-time"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  End time (24-hour)
                </label>
                <input
                  id="end-time"
                  type="time"
                  value={endInput}
                  onChange={(e) => handleEndChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-campus-500 focus:border-campus-500 transition"
                  required
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-campus-600 px-5 py-2.5 text-white font-semibold hover:bg-campus-700 focus:outline-none focus:ring-2 focus:ring-campus-500 focus:ring-offset-2 transition active:scale-[0.99]"
            >
              <CheckCircle2 className="w-5 h-5" />
              Check Availability
            </button>
          </form>
        </section>

        {/* Result */}
        {result && submitted && (
          <section
            role="status"
            aria-live="polite"
            className={`rounded-2xl border shadow-sm p-5 sm:p-6 transition ${
              result.available
                ? 'bg-emerald-50 border-emerald-200'
                : 'bg-red-50 border-red-200'
            }`}
          >
            <div className="flex items-start gap-3">
              {result.available ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <div>
                <p
                  className={`text-lg font-bold ${
                    result.available ? 'text-emerald-800' : 'text-red-800'
                  }`}
                >
                  {result.available ? 'Available' : 'Unavailable'}
                </p>
                <p
                  className={`text-sm mt-1 ${
                    result.available ? 'text-emerald-700' : 'text-red-700'
                  }`}
                >
                  {result.reason}
                </p>
                <p className="text-xs text-slate-500 mt-2 tabular-nums">
                  Requested: {minutesToHHMM(submitted.start)} –{' '}
                  {minutesToHHMM(submitted.end)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Footer note */}
        <footer className="mt-8 flex items-start gap-2 text-sm text-slate-500">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <p>
            This page checks availability only. No reservation is created, and no
            data is saved. All bookings shown are fictional.
          </p>
        </footer>
      </div>
    </div>
  )
}
