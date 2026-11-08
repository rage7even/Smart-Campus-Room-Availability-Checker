import { checkAvailability } from '../src/lib/availability';
import { filterRooms, selectedMatchingRoom } from '../src/lib/filterRooms';
import { timeToMinutes } from '../src/lib/time';
import { rooms, DEFAULT_CURRENT_TIME } from '../src/data/sampleData';
import type { Room } from '../src/types';

let passed = 0;
let failed = 0;

function assert(
  condition: boolean,
  message: string,
): void {
  if (condition) {
    console.log(`  PASS: ${message}`);
    passed++;
  } else {
    console.log(`  FAIL: ${message}`);
    failed++;
  }
}

function findRoom(id: string): Room {
  const room = rooms.find((r) => r.id === id);
  if (!room) throw new Error(`Room not found: ${id}`);
  return room;
}

// Deep-clone a room to detect mutation
function cloneRoom(room: Room): Room {
  return JSON.parse(JSON.stringify(room));
}

const CT = timeToMinutes('09:00'); // 540

// --- T1: Touching endpoints ---
console.log('\nT1 — Touching endpoints (10:30–11:00, booking ends 10:30)');
{
  const room = findRoom('eng-204');
  const result = checkAvailability(
    timeToMinutes('10:30'), // 630 — touches booking b1 end
    timeToMinutes('11:00'), // 660
    CT,
    room,
  );
  assert(result.valid === true, 'Expected Available, got ' + JSON.stringify(result));
}

// --- T2: Overlapping interval ---
console.log('\nT2 — Overlapping interval (10:00–11:00 overlaps 09:00–10:30)');
{
  const room = findRoom('eng-204');
  const result = checkAvailability(
    timeToMinutes('10:00'), // 600
    timeToMinutes('11:00'), // 660
    CT,
    room,
  );
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && result.reason.includes('Overlaps'),
    'Reason should mention overlap',
  );
}

// --- T3: Blocked room ---
console.log('\nT3 — Blocked room (Library Study Room 3)');
{
  const room = findRoom('lib-3');
  const result = checkAvailability(
    timeToMinutes('12:00'), // 720
    timeToMinutes('13:00'), // 780
    CT,
    room,
  );
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /blocked/i.test(result.reason),
    'Reason should mention blocked',
  );
}

// --- T4: Exactly 120 minutes ---
console.log('\nT4 — Exactly 120 minutes (10:00–12:00)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(
    timeToMinutes('10:00'), // 600
    timeToMinutes('12:00'), // 720
    CT,
    room,
  );
  assert(result.valid === true, 'Expected Available, got ' + JSON.stringify(result));
}

// --- T5: Over 120 minutes ---
console.log('\nT5 — Over 120 minutes (12:00–14:01 = 121 min)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(
    timeToMinutes('12:00'), // 720
    timeToMinutes('14:01'), // 841
    CT,
    room,
  );
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /120/.test(result.reason),
    'Reason should mention 120 minute limit',
  );
}

// --- T6: Starts at current time ---
console.log('\nT6 — Starts at current time (09:00–09:30, current 09:00)');
{
  const room = findRoom('eng-204');
  const result = checkAvailability(
    timeToMinutes('09:00'), // 540
    timeToMinutes('09:30'), // 570
    CT,
    room,
  );
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /current time/i.test(result.reason),
    'Reason should mention current time',
  );
}

// --- Additional: Invalid intervals ---
console.log('\nA1 — Start >= end (11:00–10:00)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(660, 600, CT, room);
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /earlier than end time/i.test(result.reason),
    'Reason should mention start must be earlier than end',
  );
}

console.log('\nA2 — End after 24:00 (end = 1500)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(600, 1500, CT, room);
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /24:00|1440/i.test(result.reason),
    'Reason should mention 24:00 limit',
  );
}

console.log('\nA3 — Start before 00:00 (start = -30)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(-30, 60, CT, room);
  assert(result.valid === false, 'Expected Unavailable');
  assert(
    result.valid === false && /before 00:00/i.test(result.reason),
    'Reason should mention before 00:00',
  );
}

// --- Additional: Booking data never modified ---
console.log('\nA4 — Booking data is never modified');
{
  const room = findRoom('eng-204');
  const before = cloneRoom(room);
  checkAvailability(630, 660, CT, room);
  const after = cloneRoom(room);
  assert(
    JSON.stringify(before) === JSON.stringify(after),
    'Room data should be unchanged after checkAvailability',
  );
}

// --- Additional: T4 boundary — 120 min exactly is allowed, 121 is not ---
console.log('\nA5 — 120 min boundary (10:00–12:00 = exactly 120)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(600, 720, CT, room);
  assert(result.valid === true, '120 min exactly should be Available');
}

console.log('\nA6 — 121 min rejected (10:00–12:01 = 121)');
{
  const room = findRoom('sci-110');
  const result = checkAvailability(600, 721, CT, room);
  assert(result.valid === false, '121 min should be Unavailable');
}

// --- AC1: candidate times must be finite integer minutes ---
console.log('\nA7 — Fractional start rejected in a free interval');
{
  const result = checkAvailability(600.5, 660, CT, findRoom('sci-110'));
  assert(
    result.valid === false && /finite integer minutes/i.test(result.reason),
    'Fractional start should be Unavailable for an integer-minute reason',
  );
}

console.log('\nA8 — Fractional end rejected in a free interval');
{
  const result = checkAvailability(600, 660.5, CT, findRoom('sci-110'));
  assert(
    result.valid === false && /finite integer minutes/i.test(result.reason),
    'Fractional end should be Unavailable for an integer-minute reason',
  );
}

console.log('\nA9 — Non-finite end rejected in a free interval');
{
  const result = checkAvailability(600, Number.POSITIVE_INFINITY, CT, findRoom('sci-110'));
  assert(
    result.valid === false && /finite integer minutes/i.test(result.reason),
    'Non-finite end should be Unavailable for an integer-minute reason',
  );
}

// --- Room catalog filtering ---
console.log('\nFILTER-01 — Exact capacity includes a room');
{
  const ids = filterRooms(rooms, 40, []).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['eng-204', 'sci-110']), 'Expected exact-capacity room and larger room in catalog order');
}

console.log('\nFILTER-02 — Insufficient capacity excludes a room');
{
  const ids = filterRooms(rooms, 41, []).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['sci-110']), 'Expected rooms below 41 seats to be excluded');
}

console.log('\nFILTER-03 — All selected equipment is required');
{
  const ids = filterRooms(rooms, 1, ['Projector', 'Whiteboard']).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['eng-204', 'arts-305']), 'Expected rooms with both Projector and Whiteboard');
}

console.log('\nFILTER-04 — Having only some selected equipment is insufficient');
{
  const ids = filterRooms(rooms, 1, ['Projector', 'Audio system']).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['sci-110']), 'Expected rooms missing Audio system to be excluded');
}

console.log('\nFILTER-05 — No equipment selected applies capacity alone');
{
  const ids = filterRooms(rooms, 8, []).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['eng-204', 'sci-110', 'lib-3', 'arts-305']), 'Expected all rooms with at least eight seats in catalog order');
}

console.log('\nFILTER-06 — No matching rooms');
{
  const ids = filterRooms(rooms, 1, ['Audio system', 'Whiteboard']).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify([]), 'Expected no rooms when no room has every selected item');
}

console.log('\nFILTER-07 — Matching blocked room remains in filter results');
{
  const ids = filterRooms(rooms, 8, ['Whiteboard']).map((room) => room.id);
  assert(JSON.stringify(ids) === JSON.stringify(['eng-204', 'lib-3', 'arts-305']), 'Expected matching blocked room to remain visible in catalog order');
}

console.log('\nFILTER-08 — Filtering does not modify input data');
{
  const before = JSON.stringify(rooms);
  filterRooms(rooms, 8, ['Whiteboard']);
  assert(JSON.stringify(rooms) === before, 'Expected room catalog and bookings to remain unchanged');
}

// --- Integration: filter selection and check each selected room's own bookings ---
console.log('\nFLOW-01 — Filter, select, check, and remove a selection');
{
  const fixedNow = timeToMinutes(DEFAULT_CURRENT_TIME);
  const atForty = filterRooms(rooms, 40, ['Projector']);
  assert(JSON.stringify(atForty.map((room) => room.id)) === JSON.stringify(['eng-204', 'sci-110']), 'Expected two matching rooms at 40 attendees with Projector');

  const engineering = selectedMatchingRoom(atForty, 'eng-204');
  assert(engineering !== null && checkAvailability(660, 720, fixedNow, engineering).valid === false, 'Expected Engineering Hall to be Unavailable at 11:00–12:00');

  const science = selectedMatchingRoom(atForty, 'sci-110');
  assert(science !== null && checkAvailability(660, 720, fixedNow, science).valid === true, 'Expected Science Building to be Available at 11:00–12:00');

  const withWhiteboard = filterRooms(rooms, 40, ['Projector', 'Whiteboard']);
  assert(JSON.stringify(withWhiteboard.map((room) => room.id)) === JSON.stringify(['eng-204']) && selectedMatchingRoom(withWhiteboard, 'sci-110') === null, 'Expected Science Building selection to disappear when Whiteboard is added');

  const atSixtyOne = filterRooms(rooms, 61, []);
  assert(atSixtyOne.length === 0 && selectedMatchingRoom(atSixtyOne, 'eng-204') === null, 'Expected no selectable room at 61 attendees');

  const blocked = selectedMatchingRoom(filterRooms(rooms, 1, []), 'lib-3');
  assert(blocked !== null && checkAvailability(660, 720, fixedNow, blocked).valid === false, 'Expected matching blocked library to be Unavailable');
}

// --- Summary ---
console.log(`\n=== Results: ${passed} passed, ${failed} failed ===\n`);
if (failed > 0) {
  process.exit(1);
}
