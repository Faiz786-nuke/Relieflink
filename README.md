# ReliefLink

A disaster relief platform. Donors browse campaigns, give, and see where the money went. People affected by a disaster fill in a request for help. Started at a Bolt hackathon, then rebuilt with its own API and database.

![ReliefLink home page](docs/home.png)

**This is a demo.** Payments are simulated, the campaigns and totals are sample data, and nobody reads the requests for help. Please don't enter real card details or upload real identity documents.

<!-- TODO: write this in your own words, then delete these two comment lines. Nothing in here shows on GitHub until you do.
## Why I built this

Why this idea? What happened at the hackathon, and who did what?

What was the hardest part, and how did you solve it?

What would you do differently next time?

Which tools did you use, AI included, and which decisions were yours?
-->

## What's in it

- Campaigns with search, 15 disaster types and sorting. Filters live in the URL, so they can be shared.
- Donations by card or crypto wallet, one-time or repeating, named or anonymous, with a cart you can edit
- A five-step request for help, with document checks
- Donor and aid recipient accounts, each with a dashboard and profile
- Receipts, badges and a leaderboard. Receipts and badges are worked out from your own donations.
- Impact charts, each with a table view
- Live chat, FAQ and contact form
- Light and dark themes, from 360 px phones up

## Run it

You need Node 20 or newer.

```bash
git clone https://github.com/Faiz786-nuke/Relieflink.git
cd Relieflink
npm install
npm run dev
```

Then open http://localhost:5173. This starts the web app and the API together, with an embedded database in `server/.data`, so there is nothing else to install. Create an account, or open a sample one from the sign-in page. API reference: http://localhost:3001/api/docs.

| Command | What it does |
|---|---|
| `npm run dev:browser` | Runs the web app alone, keeping data in the browser |
| `npm run build` | Type-checks, then builds the web app and the server |
| `npm test` | Runs the web and server tests |
| `npm run lint` | Runs ESLint, including the layer rules below |
| `npm run db:generate` | Writes a migration after you change `server/src/db/schema.ts` |

## Run it in production

One server answers both the site and the API. It needs PostgreSQL and two settings, `DATABASE_URL` and `PUBLIC_ORIGIN`. The rest are in [server/.env.example](server/.env.example).

```bash
docker compose up --build
```

That runs the production build at http://localhost:8080. Without Docker: `npm run build`, then `node server/dist/migrate.js` once per release, then `NODE_ENV=production npm start`.

To host the demo as static files with no server, use `npm run build:browser` and publish `dist/`.

## How it's organised

```
src/                    the web app
  app/                  providers, router, layout
  features/             one folder per capability: campaigns, donations, support...
  services/             the data contract, met by api/ (server) and browser/ (no server)
  sample/               made-up campaigns, donors and history
  domain/               types and rules, used by the web app and the server
  shared/               design system components and helpers
server/                 the API
  src/modules/          one folder per capability: auth, donations, relief...
  src/http/             errors, sessions, request and response shapes
  src/db/               tables, connection, sample data
  migrations/           SQL, applied in order
```

In the web app, imports go one way: `app -> features -> services -> domain`. The server may use `domain` and `sample`, and nothing that draws screens. ESLint reports an error if code reaches the wrong way.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query. Fastify, PostgreSQL, Drizzle, Zod. Vitest.

## Docs

- [Rebuild notes](docs/REBUILD_NOTES.md): what was wrong with the hackathon version, and what changed
- Architecture decisions: [the web app](docs/adr/0001-feature-slices-behind-repositories.md) and [the API and database](docs/adr/0002-postgres-api-behind-the-same-contract.md)
- [Accessibility checks](docs/ACCESSIBILITY.md): what was tested, what was fixed, and what wasn't covered

## Next

- Choose hosting, and set up database backups
- An email provider, for address checks and password reset
- A payment provider, behind `PaymentGateway`
- Staff accounts to review requests for help
- Legal review before claiming tax-exempt status or any certification
- Test with a screen reader and with real users

## License

[MIT](LICENSE)
