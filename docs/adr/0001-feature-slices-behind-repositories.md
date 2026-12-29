# ADR-0001: Feature slices behind repository interfaces

**Status:** Proposed
**Date:** 2026-12-29
**Deciders:** Project owner

## Context

ReliefLink began as a hackathon prototype: one file per page, up to 755 lines, holding its own data, rules, state and markup. Five pages mount their own donation dialog. Business rules, such as which badges are earned, are typed in as constants, so screens contradict each other. Writes go to `console.log` or `alert()`.

Forces at play:

- Every existing feature and URL has to survive.
- A real backend is on the README's roadmap, but none has been chosen, and there is no budget or account for one today.
- One maintainer. Whatever structure is chosen must be cheap to hold in your head.
- It handles subjects where mistakes hurt: money, identity documents, people in danger.

## Decision

Organise code by feature. Put business rules in a pure `domain` layer. Reach data only through repository interfaces in `services`, implemented for now on browser storage. Read and write through TanStack Query.

```
app       providers, router, layout
  |
features  auth  donations  campaigns  relief-requests  dashboard  profile
  |       leaderboard  badges  impact  support  marketing  legal
  |
services  repository interfaces  <-  browser adapter + seed data
  |
domain    types and pure rules

shared    design system and helpers (imports nothing above)
```

ESLint rejects imports that point upward.

## Options considered

### Option A: Restyle, keep the structure

| Dimension | Assessment |
|---|---|
| Complexity | Low |
| Cost | Lowest now, highest later |
| Scalability | Poor: adding a backend means editing every page |
| Team familiarity | High |

**Pros:** Fastest. Small diff.
**Cons:** Dead controls stay dead. Contradicting numbers stay. Nothing becomes testable.

### Option B: Feature slices, repositories, browser adapter (chosen)

| Dimension | Assessment |
|---|---|
| Complexity | Medium |
| Cost | One rebuild, no running cost |
| Scalability | Good: the backend swap is confined to `services` |
| Team familiarity | Medium: TanStack Query is new here |

**Pros:** Features really work today with no server. Rules are unit tested. Loading and error states are already handled when a network arrives.
**Cons:** More files. Async calls over local storage look like ceremony until a backend exists.

### Option C: Build on Supabase now

| Dimension | Assessment |
|---|---|
| Complexity | High |
| Cost | Account, secrets, row-level security, ongoing upkeep |
| Scalability | Best |
| Team familiarity | Unknown |

**Pros:** Real accounts and shared data.
**Cons:** A public demo would begin collecting national IDs and damage photos from real people, with nobody operating the service. Needs credentials and decisions that belong to the owner.

## Trade-off analysis

A and B differ in whether the app can be trusted by its own code. A keeps numbers that disagree because nothing owns them. In B a donation is one record, and the dashboard, receipts, badges and campaign totals are all computed from it.

B and C differ in who carries the risk. C is where this should go, but only once somebody is ready to run it. B gets the same shape with none of the exposure, and `services/repositories.ts` becomes the contract the backend has to meet.

Smaller choices that follow:

- **Recharts and Framer Motion removed.** The charts needed are bars and columns, and the motion is a handful of transitions. HTML and CSS do both, and they were most of the bundle.
- **Native `<dialog>`.** Focus trapping, Escape and stacking come from the browser.
- **No remote images.** The photos did not match their subjects, and hotlinking tells a third party who visits a relief site.

## Consequences

- Easier: adding a backend, testing rules, changing the look from one token file, finding code.
- Harder: a trivial new screen touches two or three files where it used to touch one.
- Revisit: storage is per browser, so nothing syncs across devices. Uploaded documents are checked and listed but never kept, because browser storage is the wrong place for identity papers.

## Action items

1. [x] Domain, services and shared layers with tests
2. [x] Migrate all 14 routes and 5 dialogs
3. [x] Lint rule for layer boundaries
4. [x] Choose a backend and implement `Repositories` against it: see [ADR-0002](0002-postgres-api-behind-the-same-contract.md)
5. [ ] Owner: get legal review before claiming tax-exempt status or any certification
