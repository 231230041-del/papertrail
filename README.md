# PaperTrail order tracking

## Run
    npm install
    npm test
    npm run dev
Open http://localhost:3000. "Today" is set in `lib/rules.ts`.

## Choices where rules or data were unclear
- A hold does not pause the due date, because the customer is still waiting.
- PT-1009 is on hold with no reason: kept and shown as missing.
- PT-1007 and PT-1008 look like duplicates: flagged, not merged.
- Emails are trimmed and lowercased (PT-1003).
- Weekend orders (PT-1006) start counting on Monday.
- History times are real clock times; stage dates use the fixed "today".

## Which 10 orders
Open orders sorted by the earlier of our due date and the customer's needed-by date, then by most stages left. This protects promises and customer plans. It picks badly when a Submitted order is waiting on an outside office: it takes a slot although she can do nothing. A long-late order can also outrank one that could still be saved. Before building more I would ask: which stages can you act on, how long does each take, and is missing a needed-by date worse than missing our target?

## New tool
TODO: what was new, how I learned it, one thing that confused me.

## How I used AI
Claude wrote the first version of the code, tests and this README draft.
TODO: what I checked, and one thing it got wrong or I changed.

## Unfinished, next steps, time spent
No login, hosting or styling polish. TODO: next steps and hours spent.
