# ReliefLink re-engineering prompt

This is the brief the rebuild follows. It is self-contained: paste it into any capable coding agent with this repository checked out at `54edee3` and it should arrive at a comparable result.

---

## Role

You are a senior front-end engineer and product designer. Re-engineer ReliefLink, a disaster relief platform built in a Bolt hackathon, into something a professional team would be comfortable maintaining. Keep every feature. Fix the ones that only look like they work.

## What exists today (reverse engineered)

React 18, TypeScript, Vite, Tailwind, React Router. 14 routes, 5 dialogs, 3 contexts, no backend. One 896 kB JavaScript bundle.

| Area | What it does | What is wrong with it |
|---|---|---|
| Donation flow | Amount, cart, payment, success. Card or crypto. Frequency, anonymity. | Each page mounts its own copy. Donations vanish after checkout. `alert()` fires over the success step. Cart can't be opened, and items can't be removed. Payment fields accept nothing at all. |
| Campaigns | Search, category filter, 14 campaigns | Data lives in the component. Filters are lost on refresh. Photos are unrelated: puppies for a tsunami, a shark for a volcano. |
| Request help | Five-step form with uploads | Steps advance while empty. Submission goes to `console.log`. |
| Dashboard | Donor and recipient views | All numbers are fixed. Three recipient actions only `alert()`. |
| Profile | Personal, notifications, privacy, security, billing | Nothing is saved. Cancel does not revert. Password, 2FA and billing buttons do nothing. Personal details are hardcoded in source. |
| Leaderboard | Podium, ranks, period filter | The filter has no effect. "Anonymous Donor" shows a face. |
| Impact | Three charts, stories | The donations series never renders (`Bar` inside `LineChart`). Campaign counts share an axis with dollars. One story is a pasted campaign object. |
| Badges | 13 badges in 3 groups | Hardcoded. "Donated over $1,000" is locked for a donor with $1,250. |
| Receipts | List, download, yearly report | Downloads a link to `#` named `.pdf`. |
| Support | Live chat, FAQ, contact form | Chat replies are random. FAQ's "Contact Support" does nothing. |
| Accounts | Donor and recipient login, register | No route guard, no return path after login. |
| Legal | Privacy, terms, security | Claims certifications (SOC 2, ISO 27001) and 501(c)(3) status the project does not hold. |

## Rules

1. **No feature is dropped.** All 14 URLs keep working. Every row in the parity table at the end must pass.
2. **No dead controls.** A button does what its label says or it is not there.
3. **Be honest that it is a demo.** Say so on every page, at payment, and most clearly on the request form, where a person in danger might otherwise wait for help that is not coming. Do not claim certifications.
4. **Never store secrets or sensitive identifiers.** No passwords, card numbers, CVVs or full national IDs in browser storage.
5. **No `alert()`, no `any`, no data inside components.**

## Architecture

Organise by feature. Dependencies point one way: `app -> features -> services -> domain`, with `shared` usable by all and importing none of them. Enforce it with lint.

- `domain/` pure types and rules. No React, no storage. Unit tested.
- `services/` repository interfaces, plus a browser-storage implementation and its seed data. A real backend replaces this folder and nothing else.
- `features/<name>/` screens, components and query hooks for one capability.
- `shared/` design system components and helpers.
- `app/` providers, router, layout, error boundary.

Server-like data goes through TanStack Query. The donation dialog, live chat and toasts each have one instance, opened through a hook. Every page is loaded on demand.

## Design

**Subject.** A relief operation: tarpaulins, water tanks, consignments. **Audience.** Donors deciding whether to trust it, and people under stress asking for help. **Job.** Show where money is and move people to one of two actions: donate, or request help.

- **Signature.** The original has a card called "Grant Tank". Make it an actual tank: a graduated vessel, filled to the level raised. The same graduated scale becomes every progress meter in the product.
- **Colour.** Tarpaulin blue `#0D4F8B` for the brand. Hi-vis orange `#C2410C` only for giving and urgency. Field green `#17694A` only for verified and delivered. Cool paper `#F2F5F8`, ink `#0F2133`. No gradients.
- **Type.** Barlow Semi Condensed, drawn from road signs, for headings. Public Sans, drawn for government forms, for everything else.
- **Pictures.** No stock photos. Give every disaster its own illustrated scene (`src/features/campaigns/art`). Use initials for people.
- **Charts.** One axis per chart. Two measures means two charts. Every chart has a table view.
- **Dark mode** is chosen by token, not patched with per-element overrides.
- **Words.** Plain, specific, sentence case. An action keeps its name from button to confirmation.

## Quality bar

- WCAG 2.1 AA: contrast, keyboard, focus, labels, error messages tied to fields, reduced motion.
- Works from 360 px up with no sideways scroll.
- Type-check, lint and tests pass. Initial JavaScript under 150 kB gzipped.
- Domain rules and the donation, request and login flows have tests.

## Parity checklist

- [x] Home: hero, grant tank, four stats, four features, call to action
- [x] Campaigns: search, 16 categories, verified mark, days left, progress, donors, donate, empty state
- [x] Donate: 6 presets, custom amount, 4 frequencies, anonymous, cart, add more, card, crypto, success
- [x] Request help: 5 steps, 15 disaster types, 12 needs, 4 urgency levels, 3 upload types with removal
- [x] Login and register: both roles, show password, mismatch error, session survives refresh
- [x] Dashboard: 4 stats per role, recent activity, 3 quick actions per role
- [x] Profile: photo, edit, save, cancel, 5 tabs, 6 notification toggles, privacy, password, 2FA, cards, receipts
- [x] Leaderboard: 4 totals, podium, ranks 4 to 10, working period filter
- [x] Badges: 13 badges, rarity, earned state, completion
- [x] Impact: 4 stats, monthly, disaster types, regions, 3 stories
- [x] Receipts: totals, individual, yearly report
- [x] Support: live chat with minimise, 10 FAQs, contact form, contact details
- [x] Legal: privacy, terms, security
- [x] Dark mode persists
