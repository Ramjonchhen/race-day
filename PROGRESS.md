# Race Day progress

## Step 0: Skeleton (done 27 Nov 2026)

**Built:** An Express 5 API in TypeScript 6, compiled by tsc to CommonJS and run from dist/ in dev and production. Env config is split into server, database and Node environment, and validated at startup. TypeORM 1.1.3 DataSource: synchronize off, logging in dev only, 7 s connect timeout, migrations loaded from dist via __dirname. First migration in raw SQL: clubs, users, races, registrations (UUIDv7 keys), with a down migration. Postgres 18 in Docker. The README takes a fresh clone to a healthy /health.

**Decisions:** 12 in DECISIONS.md. Key ones: CommonJS output, one JavaScript route for dev and production, TypeScript 6 (7.0 has no library API for ts-jest and typescript-eslint), Node 26 enforced by engine-strict, TypeORM 1.x after npm audit flagged 0.3.

**Bugs caused or found, and the proof** (no automated tests yet; each was proved by running the command and reading the output):

- Deleted the migration's row: "relation already exists", and the whole migration rolled back. The migrations table is a record, not a lock.
- Reverted with a club inside: the club was gone after re-running. A down migration restores structure, not data.
- Ran the CLI from src/: "No migrations are pending" on an empty database. Fixed with path.join(__dirname, ...).
- Migrations demanded PORT: importing a config file ran its checks. Fixed by moving the validators into their own file.
- engines typo with engine-strict: EBADENGINE on the right Node version. Fixed the range.
- Found after merge: with the port busy, Express 5 passes the error to the listen callback, which ignores it and logs "listening". Fix it early in Step 1.

**Weak spots:** writing SQL by hand (constraints, CHECK, indexes), knowing my own schema, predicting concurrency, long answers, typos in names and numbers.

**Start Step 1 with:** lint and format (with the floating-promise rule), the listen-callback fix, then OWASP API item 1 (BOLA). Every Break starts with a written question.

**Full Step 0 report** (grades, corrections, knowledge base): https://claude.ai/artifact/1t9qZhARosJtQYXT43Pbs5

## Step 1: Authorization (done 31 Dec 2026)

**Built:** Login with a JWT in an HttpOnly, SameSite=Lax cookie. Memberships with three roles: owner, organizer, runner. One reusable Zod middleware. `requireRaceRole`, which reads a user's role for a race with one join. Jest and Supertest on a real test database: 31 tests.

**Decisions:** 23 in DECISIONS.md. Key ones: 404 when it isn't yours, 403 when it is your club's but your role can't do it (23); races are public (13); migrations run and tables are emptied once before the tests (22). Order on every route: login, validation, role.

**Bugs caused, each with a red test first:**

- An owner could rename another club's race. Fixed with the role middleware: 404.
- A runner could edit a race and list its registrations, emails included. Same fix: 403.
- Any user could open any registration. Fixed with the user id inside the query: 404.

**Bugs found on the way:**

- `next()` inside a loop: the owner got 403, but the race was still renamed.
- Role middleware on the wrong route: everybody got 404. Only the owner's 200 test showed it.
- `res.send(200).json()`: the body was `200`.
- `&&` instead of `||` in the test cleanup guard: it could empty the development database.

**Prove:** an unknown race and another club's race give the same status and the same body.

**Weak spots:** SQL joins (start from the columns, not the diagram), cookies and CSRF, mixing up 401, 403 and 404, answers without their limit.

**Still open:** the IDOR step in auth-journey, as the fourth post.

**Start Step 2 with:** a fast read of the Transactions chapter in Designing Data-Intensive Applications. Then answer in writing: 100 runners register for 50 places at the same moment. What happens, and why?
