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

## New tools
TypeScript, React and Prisma were all new to me. I learned by setting up the project with Claude's guidance, running it and reading the main files. Prisma describes the database tables in `prisma/schema.prisma`, and `prisma/seed.ts` loads the sample orders. One thing that confused me: there is no database file in the repository, because `npm install` creates it.

## How I used AI
Claude wrote the code, tests and README draft. I installed and ran the project, confirmed that all 4 tests pass on a fresh clone, and checked that the order list opens with late and at-risk labels. Two things from the AI-guided setup did not work at first: the latest Vitest clashed with the project's Node types (fixed by using Vitest 3), and Next.js Cache Components clashed with the code (fixed by turning it off).

## Unfinished and next steps
There is no login, hosting or much styling, and tests cover only the business rules. Next I would test the API routes, add search, and ask the operations lead which stages she can act on.

## Time spent
About 3 hours so far, with a lot of AI help.
