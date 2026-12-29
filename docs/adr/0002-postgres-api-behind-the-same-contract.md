# ADR-0002: One API on PostgreSQL, behind the same contract

**Status:** Proposed
**Date:** 2026-12-30
**Deciders:** Project owner

## Context

[ADR-0001](0001-feature-slices-behind-repositories.md) put every read and write behind the interfaces in `src/services/repositories.ts`, and left the backend for later. This is that backend.

Forces at play:

- The screens must not change shape. The contract already exists.
- Donations are money. A retry must not charge twice, and a total must never disagree with the records under it.
- One maintainer, no hosting account yet, and nothing beyond Node on the development machine.
- It is still a demo: no payment provider, and no team reading requests for help.

## Decision

Build **one deployable API** in TypeScript with Fastify, divided into modules, storing everything in **PostgreSQL**.

```
browser --/api/v1--> Fastify --> module (routes -> service) --> PostgreSQL
                        |                    |
                 session, validation,   same src/domain rules
                 rate limits, errors    the screens use
```

| Module | Owns |
|---|---|
| `auth` | accounts, passwords, sessions, sample accounts |
| `profiles` | personal details, preferences, saved cards |
| `campaigns` | campaigns and their totals |
| `donations` | checkout, payments, receipts, repeating donations |
| `relief` | requests for help, aid payments |
| `community` | leaderboard, engagement, impact report, support messages |

The details that matter:

- **Rules are shared.** The server imports `src/domain`, so a limit or a list of disaster types is written once.
- **Checkout is one transaction with an idempotency key.** The database holds a unique key per payment. Sending the same checkout twice returns the first result.
- **Totals are added up, not stored.** A campaign's raised amount is its opening balance plus its donations.
- **Money is integer cents.** Constraints in the database reject zero and negative amounts.
- **Sessions are random tokens in an HttpOnly, SameSite cookie.** Only a hash of the token is stored, so a leaked table can't be used to sign in, and signing out really ends the session. Passwords use scrypt.
- **The server decides who you are.** Every private query is filtered by the session's user, never by an id the browser sends.
- **Payments sit behind an interface** with a simulated provider. Card numbers never leave the browser.

### What is deliberately not stored

National ID numbers and uploaded documents stay out. The browser doesn't send them. Nobody is there to review them, and holding identity papers without that is all risk. They need an operator, encrypted object storage and a retention policy first. The rest of the request, including contact details, is stored.

## Options considered

### Option A: Fastify modules on PostgreSQL (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | Medium |
| Cost | One small server and one database |
| Scalability | Good: the API is stateless, so add copies behind a load balancer |
| Team familiarity | High: same language and rules as the web app |

**Pros:** Shares `src/domain`. No vendor lock-in. Runs and tests anywhere Node does.
**Cons:** You own sign-in, upgrades and hosting.

### Option B: Hosted backend (Supabase or Firebase)

| Dimension | Assessment |
|---|---|
| Complexity | Low |
| Cost | Free tier, then usage-based |
| Scalability | Good |
| Team familiarity | Unknown |

**Pros:** Sign-in, email and file storage come ready made.
**Cons:** Needs an account and keys only the owner can create. Checkout rules move into database policies or functions, away from the shared rules.

### Option C: Microservices

| Dimension | Assessment |
|---|---|
| Complexity | High |
| Cost | Several services, a queue, tracing |
| Scalability | Highest |
| Team familiarity | Low |

**Pros:** Teams can release parts on their own.
**Cons:** There is one maintainer and no load. A donation would span services and lose its single transaction.

## Trade-off analysis

A and C differ in where the boundaries are. A keeps them in folders, where moving one is cheap. If a module ever needs its own service, its folder is the starting point.

A and B differ in who owns sign-in. B is less work and better at account recovery. A was chosen because the checkout logic stays testable beside the rules it depends on, and because it runs today without anyone opening an account. The database is plain PostgreSQL, so Supabase or Neon can still host it.

Smaller choices:

- **Drizzle, not a heavier ORM.** Queries read like SQL, and migrations are plain SQL files you can review.
- **PGlite for development and tests.** It is PostgreSQL compiled to run inside Node, so there is nothing to install. It uses the same migrations as production. CI also runs the tests on a real server, because PGlite has one connection and can't show locking problems.
- **Services query the database directly.** A second layer that only renames Drizzle calls would add files and no safety.
- **The browser-only version stays**, for hosting the demo as static files. `npm run build:browser` makes it.

## Consequences

- Easier: accounts follow people across devices, donors see each other's donations in the totals, and a real payment provider is one new file.
- Harder: there is now a server and a database to run, back up and update.
- Changed: signing in needs a real account. "Any email works" is replaced by a button that opens a private sample account.
- Revisit when it matters: rate limits are counted in memory, so several copies need a shared store such as Redis. Totals are added up on every read, so a very large donations table needs a stored summary.

## Action items

1. [x] Schema, migrations and sample data
2. [x] API modules with tests, including on real PostgreSQL
3. [x] API adapter for the web app
4. [ ] Owner: choose hosting, and set `DATABASE_URL` and `PUBLIC_ORIGIN`
5. [ ] Owner: email provider, then address verification and password reset
6. [ ] Owner: payment provider, implementing `PaymentGateway`
7. [ ] Owner: before real use, staff accounts and tools to review requests for help
