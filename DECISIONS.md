## 1. Module System

Choice: commonjs
Why: Under commonjs imports doesn't needs file extension and support __dirname, tsconfig.json module will have nodenext for aligning with it along with verbatimModuleSyntax being off
Rejected: module. We will use the modern ESM syntax on the TS already, and the JS is just the output for us
Revisit If: Our JS Build is currently on commonjs module, in the future in case we require some package tat only supports ESM module, we may switch to it

## 2. Running TypeScript in dev

Choice: tsc + node with watch mode
Why: tsc with watch mode for compilation and restarting the node process for compiled output with node --watch mode, this options gives consistency across dev and prod sticking us with same .js migration through out
Rejected: ts-node, one more extra dependency, also this breaks the same JS migration consistency that we are looking across environments as we have to use typeorm-ts-node-commonjs package for running migrations

## 3. Restart on file change

Choice: node --watch
Why: built into Node, so one less package to install and update.
Rejected: nodemon. It has more options, but I don't need any yet.

## 4. Production build

Choice: Clear Previous Build Completely Before Generating New Build though Node's fs.rm
Why: compiling TS to JS doesn't clears previous build JS files, unwanted migrations which we deleted or reverted can executed through migration:run creating unwanted schemas, migration versioning conflicts. Using Node's fs.rm to have consistency
Rejected: Rejecting rimraf as its majorly for Windows and shell's recursive deletion is bind to environment

## 5. TypeScript Version

Choice: TypeScript 6
Why: Compatible for the packages we will use: ts-jest, typescript-eslint
Rejected: Typescript 7, not chosen even thought its latest and fast as it doesn't includes programmatic API and the plug-in connection for the packages we will use

## 6. TSConfig Inputs

Choice: target:esnext, module:nodenext, moduleResolution: (ignored), strict:true, rootDir: "./src", outDir: "./dist", emitDecoratorMetadata and experimentalDecorators true
Why: Choosing module as nodenext as it builds the output JS module according to the package.json type, targeting latest ECMAScript code through esnext, moduleResolution is automatically handled through nodenext so ignoring it, rootDir: "./src" and outDir "./dist" for maintaining proper structure, strict: true for turning on TypeScript's main safety checks, such as possible null or undefined handling, TS files always on the src/ and its output always landing on /dist, emitDecoratorMetadata and experimentalDecorators applying true as for TypeORM we have to enable to comply with it
Rejected: Rejected module: commonjs, as module:nodenext automatically targets the output module according to package.json

## 7. Express Version

Choice: Latest Express Version 5
Why: Its support for the async error handling
Rejected: Express v4 as we have to explicitly handle async errors

## 8. Env config

Choice: Node's Default --env-file
Why: Available on the core runtime itself
Rejected: dotenv package, one less package and this external feature is now available on the native itself

## 9. Node Version Pinning

Choice: v26 Major Version through NVM / package.json engines options along with .npmrc engine-strict option
Why: v26 is the latest LTS, and pinning to the major only to get minor and patch updates; also, the package.json engines option along with the .npmrc engine-strict option ensures dependencies get installed only when the specified Node version matches
Rejected: not pinning to latest LTS v26.13.0, as sticking to an exact version needs changing the version in the file itself for updates

## 10. PostgreSQL DB Version

Choice: v18 Major Version through plain Docker image
Why: v18 is the stable major version, and pinning to the major only for getting bug fixes
Rejected: Rejecting RC releases and latest releases, particularly ignoring latest, as it points to a major release version; any major version switch makes the old major version data inaccessible until transfer is done
Revisit if: Switch to PostgreSQL v19 in the future if so, we need to have an explicit feature available on v19, or v18 support is ending up

## 11. Database Schema Primary Key ID Type: UUID or sequential ID

Choice: UUIDv7 time-ordered UUIDs supported by Postgres 18
Why: UUIDs provide little randomness to guess the next resource over sequential IDs; UUIDv7 makes it index-effective, as the starting characters are timestamp-based
Accepted: Choosing UUIDs means we have to create bigger IDs for test scenarios & with UUIDv7 it shows visible marks of when it was created; also, UUIDs don't mean it is secure by default; a large random resource ID doesn't guarantee resource security; resource access policy does
Rejected: Sequential IDs are small, fast, and efficient, but guessing the next resource ID is easily predictable

## 12. TypeORM Version

Choice: Latest Major Version 1.x (1.1.3)
Why: Latest Major version, which removes long-deprecated APIs, ships pending fixes, and also has hardened security
Rejected: Legacy Version 0.3. Although it is the previous stable version with all available resources, npm audit found 3 moderate advisories in 0.3.31, fixed only in 1.x, and npm tags 0.3 as a legacy version

## 13. Who can see a race and register for it?

Choice: Making races open to all
Why: Races are created by clubs, and clubs have its members, but we chose not to make the races, only allowed for its club member. Any allowed user can register for the race, but only authorized club owners and organizers can update their own club's race details and not those of other clubs
Rejected: member-only races; even though a club creates races and it has members, we are not limiting participation to the club only, as it's the general trend for having open races

## 14. Club Role Ownership Access

Choice: Higher-level roles can have lower-level privileges but not vice versa
Why: It's common to have higher-level ownership with lower-level access. A run club owner can do what its organizer can, but the organizer does not have privilege of owner, similarly organizer can run on the clubs race, but runner can't edit any details of own club's race.
On the membership table, only one membership row per user per club, UNIQUE(club_id,user_id); no multiple role options are present; a higher role will already have access to the lower roles.
Revisit If: Product Rules like Owner who organizes the race can't take part in it are not maintained; currently focusing on the core backend and product features can be revisited later on.

## 15. Postgres Fixed Text Options Representation: Check Constraint vs ENUM

Choice: ENUM will be chosen for fixed text representation values
Why: Even though ENUM options are not removable, as we have a fixed set of text values, the issue may not arise.
Rejected: A CHECK is just as safe and easier to change, but our three roles won't change.

## 16. Linters & Formatters

Choice: ESLint for Linting & Prettier for Formatting
Why: typescript-eslint's floating-promise rule uses the real TypeScript compiler, and also we stuck to TypeScript v6 specifically so that typescript-eslint could be compatible.
Rejected: Biome; It provided both linter and formatter in a single tool and is faster compared to ESLint + Prettier, but Biome's floating-promise rule is still experimental.

## 17. Prettier Config

Choice: Prettier v3.10.2 / Default 2 Spaces / eslint-config-prettier
Why: Sticking to exact versioning instead of a caret version, as Prettier docs say even a patch release can format slightly differently. Sticking to defaults as it ends the formatting debate choices. Also adding eslint-config-prettier to the ESLint config, as it turns off rules that conflict with Prettier formatting rules.

## 18. Password Hashing Algorithm

Choice: Argon2id through Argon2 Package
Why: OWASP suggests Argon2id as the first hashing algorithm; we are choosing the package version over the native one for ease of use
Rejected: Node's built-in crypto.argon2 module. Using it would have resulted in one less package, but it still provides the hash and salt differently, and we would have to write a separate verifying function. To remove overhead, we used the package Argon2 instead.

## 19. Can staff read their races' registrations?

Choice: Yes. Owners and organizers of a race's club can read that race's registrations. A runner can always read their own registrations.
Why: Organizers need the list of registered runners to run their race. They only see their own club's races, never another club's. Runners need to see their own entries.
Rejected: Hiding registrations from organizers. It would block one of the most common tasks they do.

## 20. JWT Library

Choice: jsonwebtoken
Why: It does only JWTs, with a simple API: one plain call to sign and one to verify, using the secret string as it is.
Rejected: jose. It has 0 dependencies (jsonwebtoken has 10), built-in types and more active releases, but every call is async and the secret must be turned into bytes first. We only need to sign and verify, so the simpler API wins for now.
Revisit If: We want fewer third-party packages in the app (less supply-chain risk), or we need something only jose does, such as encrypted tokens (JWE) or keys fetched from another service (JWKS).

## 21. Test stack

Choice: Jest + ts-jest + Supertest
Why: Jest is one tool for finding and running tests, with expect, fakes and coverage built in. ts-jest turns each TypeScript test, and every file it imports, into JavaScript in memory using the real TypeScript compiler and our tsconfig.json, so type errors fail the test and TypeORM's decorator metadata is kept. Supertest sends requests to our Express app on a free port, so we never manage ports.
Rejected:

- Mocha: only runs tests; we would add Chai, Sinon and a coverage tool.
- Vitest: needs an extra plugin (SWC) to keep the decorator metadata TypeORM needs.
- node:test: Node only strips types, so no type checks and no decorator metadata without a build step.
- Babel: strips types without checking them, and drops the decorator metadata.
- plain fetch: works, but we would start and stop the test server ourselves.
  Revisit If: we move to TypeScript 7, because ts-jest needs the TypeScript compiler API (see Decision 5), or we drop TypeORM's decorators, which would make Vitest or node:test simple options.

## 22. How the test database gets its tables

Choice: Jest's globalSetup runs our migrations with AppDataSource.runMigrations(), once before all test files.
Why: The test tables come from the same migrations as dev and production, so a broken migration stops the test run. It needs no build: ts-jest translates the .ts migrations in memory, and database.ts looks for .ts or .js files depending on which one it is running as.
Rejected:

- synchronize: true: builds the tables from the entities and ignores the migrations, so our migrations would never be tested.
- TypeORM CLI before Jest: needs a fresh dist/ build every time. One run took 2.92 s, against 1.40 s for Jest alone.

Revisit If: needing a database for every run starts to hurt. Every run now needs Postgres and raceday_test, even the JWT tests. Then we split Jest into two projects, unit and integration.

## 23. When do we send 404 and when 403?

Choice: 404 when the thing isn't yours or your club's. 403 when it is your club's, but your role can't do this.
Why: A 403 says "this exists, but not for you". For a private thing, like a registration, that is already a leak. A runner knows their own club's races, so there a 403 is honest and hides nothing.
Races are public (Decision 13), so a 404 on another club's race hides no secret. We still use it, so that every staff route follows one rule.
Rejected:

- 403 for everything: it confirms which ids are real.
- 404 for everything: a runner would think their own club's race is missing.

Revisit If: a club needs staff from another club to help with its race.
