# Smart Campus Room Availability Checker

This is a read-only Software Engineering Assignment #04 prototype built from the recovered Practice #06 baseline. It uses fictional rooms and bookings and a fixed simulated current time of **10:00**. Checking availability never creates or changes a booking.

## Requirements

- Node.js 24 (the version used to verify this export)
- npm

## Run from a fresh extraction

Open a terminal in the extracted project directory and run:

```sh
npm ci
npm run test:regression
npm run typecheck
npm run build
npm run dev
```

Open the local URL printed by Vite. The regression command runs the original assertions, the AC1 integer-minute checks, the filter checks, and the `FLOW-01` integration checks. Its import helper is in `tests/regression-imports.mjs`, so it does not rely on a file outside this project.

## How to use

Enter a positive whole number of attendees and optionally select equipment. A room appears when its capacity meets the count and it has every selected equipment item. Blank or invalid counts show an error and no selectable rooms. Matching blocked rooms stay visible with a Blocked label, but an availability check reports them as Unavailable.

Select a matching room, enter start and end times, and choose **Check Availability**. The app uses the selected room's own bookings. The start must be after the fixed 10:00 simulated time; the interval must use whole minutes, stay within the day, and last no more than 120 minutes. Touching an existing booking at an endpoint is allowed. Changing the room or filters clears the previous result. If filters remove the selected room, choose another matching room before checking again.

The app has no login, payments, live API, database, or booking creation. The catalog and simulated time are fixed sample data.
