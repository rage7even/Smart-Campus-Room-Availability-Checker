import { minutesToHHMM } from './availability.rules';
import type { CheckResult } from './availability.rules';

// ---------------------------------------------------------------------------
// Types — structured input/output contracts for the explanation feature
// ---------------------------------------------------------------------------

export type ReasonCode =
  | 'available'
  | 'overlap'
  | 'past_time'
  | 'invalid_interval'
  | 'duration_exceeded'
  | 'blocked'
  | 'invalid_input'
  | 'out_of_range';

export type ExplainInput = {
  roomName: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
};

export type ExplainOutput = {
  explanation: string;
};

// ---------------------------------------------------------------------------
// Reason-code derivation — maps a deterministic CheckResult.reason string to
// a normalized enum.  This mapping is controlled application logic, not AI.
// ---------------------------------------------------------------------------

const REASON_PATTERNS: { code: ReasonCode; pattern: RegExp }[] = [
  { code: 'overlap', pattern: /overlaps an existing booking/i },
  { code: 'past_time', pattern: /after the current time/i },
  { code: 'invalid_interval', pattern: /after the start time/i },
  { code: 'duration_exceeded', pattern: /maximum allowed/i },
  { code: 'blocked', pattern: /blocked/i },
  { code: 'invalid_input', pattern: /whole minutes/i },
  { code: 'out_of_range', pattern: /between/i },
  { code: 'available', pattern: /no conflicts/i },
];

export function deriveReasonCode(reason: string): ReasonCode {
  for (const { code, pattern } of REASON_PATTERNS) {
    if (pattern.test(reason)) return code;
  }
  return 'invalid_input';
}

export function buildExplainInput(
  roomName: string,
  startMinutes: number,
  endMinutes: number,
  result: CheckResult,
): ExplainInput {
  return {
    roomName,
    startTime: minutesToHHMM(startMinutes),
    endTime: minutesToHHMM(endMinutes),
    isAvailable: result.available,
    reasonCode: deriveReasonCode(result.reason),
  };
}

// ---------------------------------------------------------------------------
// Input validation (AC3)
// ---------------------------------------------------------------------------

const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const MAX_FIELD_LEN = 100;
const VALID_REASON_CODES: ReasonCode[] = [
  'available',
  'overlap',
  'past_time',
  'invalid_interval',
  'duration_exceeded',
  'blocked',
  'invalid_input',
  'out_of_range',
];

// reasonCode values that correspond to isAvailable === false
const UNAVAILABLE_CODES: ReasonCode[] = [
  'overlap',
  'past_time',
  'invalid_interval',
  'duration_exceeded',
  'blocked',
  'invalid_input',
  'out_of_range',
];

function isReasonCode(value: string): value is ReasonCode {
  return (VALID_REASON_CODES as string[]).includes(value);
}

export function validateInput(input: unknown): input is ExplainInput {
  if (typeof input !== 'object' || input === null) return false;
  const obj = input as Record<string, unknown>;

  if (typeof obj.roomName !== 'string' || obj.roomName.trim().length === 0) return false;
  if (obj.roomName.length > MAX_FIELD_LEN) return false;

  if (typeof obj.startTime !== 'string' || !TIME_RE.test(obj.startTime)) return false;
  if (typeof obj.endTime !== 'string' || !TIME_RE.test(obj.endTime)) return false;

  if (typeof obj.isAvailable !== 'boolean') return false;

  if (typeof obj.reasonCode !== 'string' || !isReasonCode(obj.reasonCode)) return false;

  // Consistency check: isAvailable must agree with reasonCode
  const code = obj.reasonCode as ReasonCode;
  if (obj.isAvailable && code !== 'available') return false;
  if (!obj.isAvailable && !UNAVAILABLE_CODES.includes(code)) return false;

  return true;
}

// ---------------------------------------------------------------------------
// Output validation (AC2)
// ---------------------------------------------------------------------------

const MAX_SENTENCES = 2;
const MAX_EXPLANATION_LEN = 300;

function countSentences(text: string): number {
  const trimmed = text.trim();
  if (trimmed.length === 0) return 0;
  const matches = trimmed.match(/[.!?]+/g);
  return matches ? matches.length : 1;
}

function agreesWithResult(
  explanation: string,
  isAvailable: boolean,
): boolean {
  const lower = explanation.toLowerCase();

  // Check for availability-claiming language
  const claimsAvailable = /\bavailable\b|\bfree\b|\bopen\b|\bno conflicts\b/.test(lower);
  // Check for unavailability-claiming language
  const claimsUnavailable = /\bunavailable\b|\bnot available\b|\bcannot\b|\bblocked\b|\boverlaps?\b|\bexceeds?\b|\binvalid\b/.test(lower);

  if (isAvailable) {
    // An available explanation must claim available and must NOT claim unavailable
    return claimsAvailable && !claimsUnavailable;
  }
  // An unavailable explanation must claim unavailable and must NOT claim available
  return claimsUnavailable && !claimsAvailable;
}

export function validateOutput(
  output: unknown,
  input: ExplainInput,
): output is ExplainOutput {
  if (typeof output !== 'object' || output === null) return false;
  const obj = output as Record<string, unknown>;
  if (typeof obj.explanation !== 'string') return false;

  const text = obj.explanation.trim();
  if (text.length === 0) return false;
  if (text.length > MAX_EXPLANATION_LEN) return false;
  if (countSentences(text) > MAX_SENTENCES) return false;
  if (!agreesWithResult(text, input.isAvailable)) return false;

  return true;
}

// ---------------------------------------------------------------------------
// Mock LLM adapter — SIMULATED, not a real AI API
// ---------------------------------------------------------------------------

// This is a classroom mock.  It produces deterministic explanation text from
// the structured input.  No network requests, API keys, or real AI calls are
// made.  The output is labelled as simulated in the UI.

const AVAILABLE_TEMPLATES: Record<string, (i: ExplainInput) => string> = {
  available: (i) =>
    `${i.roomName} is available from ${i.startTime} to ${i.endTime}. There are no conflicts with existing bookings.`,
};

const UNAVAILABLE_TEMPLATES: Record<string, (i: ExplainInput) => string> = {
  overlap: (i) =>
    `${i.roomName} is unavailable from ${i.startTime} to ${i.endTime} because the requested time overlaps an existing booking.`,
  past_time: (i) =>
    `${i.roomName} is unavailable from ${i.startTime} to ${i.endTime} because the start time is in the past.`,
  invalid_interval: (i) =>
    `${i.roomName} is unavailable from ${i.startTime} to ${i.endTime} because the end time must be after the start time.`,
  duration_exceeded: (i) =>
    `${i.roomName} is unavailable from ${i.startTime} to ${i.endTime} because the requested duration exceeds the maximum allowed.`,
  blocked: (i) =>
    `${i.roomName} is unavailable from ${i.startTime} to ${i.endTime} because the room is currently blocked.`,
  invalid_input: (i) =>
    `${i.roomName} is unavailable for the requested time because the times are not valid whole minutes.`,
  out_of_range: (i) =>
    `${i.roomName} is unavailable for the requested time because the times are outside the valid range.`,
};

export function mockLLMExplain(input: ExplainInput): ExplainOutput {
  const templates = input.isAvailable
    ? AVAILABLE_TEMPLATES
    : UNAVAILABLE_TEMPLATES;

  const fn = templates[input.reasonCode];
  if (!fn) {
    return { explanation: '' };
  }
  return { explanation: fn(input) };
}

// ---------------------------------------------------------------------------
// Fallback
// ---------------------------------------------------------------------------

export const FALLBACK_EXPLANATION =
  'No explanation is available right now. The availability result above is still valid.';

export type ExplainResult =
  | { ok: true; explanation: string }
  | { ok: false; explanation: string };

// ---------------------------------------------------------------------------
// Public entry point — called by the UI
// ---------------------------------------------------------------------------

export function explainAvailability(input: unknown): ExplainResult {
  if (!validateInput(input)) {
    return { ok: false, explanation: FALLBACK_EXPLANATION };
  }

  let output: ExplainOutput;
  try {
    output = mockLLMExplain(input);
  } catch {
    return { ok: false, explanation: FALLBACK_EXPLANATION };
  }

  if (!validateOutput(output, input)) {
    return { ok: false, explanation: FALLBACK_EXPLANATION };
  }

  return { ok: true, explanation: output.explanation };
}
