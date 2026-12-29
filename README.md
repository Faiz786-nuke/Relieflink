# Relieflink

A front-end prototype for a disaster relief platform. Donors can browse campaigns and go through a donation flow, and people affected by a disaster can fill in a request for help. Built for a Bolt hackathon.

![Relieflink home page](docs/home.png)

**This is a demo.** There's no backend. Login accepts anything, payments and the blockchain step are simulated with a delay, and every campaign, donor and total is sample data. Please don't enter real card details.

## What's in it

- Campaign list with search and filters
- Donation flow: amount, cart, payment, success
- Five-step form for requesting assistance
- Separate donor and victim logins, kept in the browser's local storage
- Leaderboard, badges and an impact page with charts
- Dark mode

## Stack

React 18, TypeScript, Vite, Tailwind CSS, React Router, Framer Motion, Recharts

## Run it

You need Node 20 or newer.

```bash
git clone https://github.com/Faiz786-nuke/Relieflink.git
cd Relieflink
npm install
npm run dev
```

Then open http://localhost:5173. `npm run build` type-checks and builds, `npm run lint` runs ESLint.

## Where things are

```
src/
  pages/        one file per route
  components/   layout and modals
  contexts/     auth, donation cart, theme
```

## Next

- A real backend for accounts and campaigns
- Load pages on demand. The bundle is about 900 kB right now.
- Tests for the donation flow
