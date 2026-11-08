import type { Room } from '@/types';

export const rooms: Room[] = [
  {
    id: 'eng-204',
    name: 'Engineering Hall 204',
    building: 'Engineering Hall \u00b7 Floor 2',
    capacity: 40,
    features: ['Projector', 'Whiteboard', 'Power outlets'],
    blocked: false,
    bookings: [
      { id: 'b1', start: 540, end: 630, title: 'Intro to Algorithms', bookedBy: 'Prof. Chen' },
      { id: 'b2', start: 660, end: 720, title: 'Faculty Meeting', bookedBy: 'Dept. Office' },
      { id: 'b3', start: 840, end: 930, title: 'Data Structures Lab', bookedBy: 'Prof. Lin' },
      { id: 'b4', start: 960, end: 1020, title: 'Study Group: Algorithms', bookedBy: 'Student Union' },
    ],
  },
  {
    id: 'sci-110',
    name: 'Science Building 110',
    building: 'Science Building \u00b7 Floor 1',
    capacity: 60,
    features: ['Projector', 'Audio system', 'Tiered seating'],
    blocked: false,
    bookings: [
      { id: 'b5', start: 510, end: 600, title: 'Physics 101 Lecture', bookedBy: 'Prof. Garcia' },
      { id: 'b6', start: 780, end: 870, title: 'Chemistry Lab Session', bookedBy: 'Prof. Park' },
    ],
  },
  {
    id: 'lib-3',
    name: 'Library Study Room 3',
    building: 'Central Library \u00b7 Floor 3',
    capacity: 8,
    features: ['Whiteboard', 'Quiet study'],
    blocked: true,
    blockedReason: 'Room blocked: scheduled maintenance until 18:00.',
    bookings: [],
  },
  {
    id: 'arts-305',
    name: 'Arts Center 305',
    building: 'Arts Center \u00b7 Floor 3',
    capacity: 30,
    features: ['Projector', 'Whiteboard', 'Video conferencing'],
    blocked: false,
    bookings: [
      { id: 'b7', start: 750, end: 810, title: 'Design Workshop', bookedBy: 'Prof. Rivera' },
      { id: 'b8', start: 900, end: 960, title: 'Studio Critique', bookedBy: 'Prof. Malik' },
    ],
  },
];

export const DEFAULT_CURRENT_TIME = '10:00';
