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
