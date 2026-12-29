# Rebuild notes

ReliefLink started as a hackathon prototype. It looked complete, but a lot of it only looked like it worked. These notes list what was wrong at `54edee3` and what replaced it.

## What changed

| Area | Hackathon version | Now |
|---|---|---|
| Donations | Vanished after checkout. The cart couldn't be opened or edited. | Saved, and shown on the dashboard, receipts, badges and campaign totals |
| Payments | The form accepted an empty card number | Fields are checked, and repeating a checkout can't charge twice. Payments are still simulated. |
| Campaigns | Filters reset on refresh. The tsunami photo was of puppies, and the volcano was a shark. | Filters live in the URL, and each disaster has its own illustration |
| Request for help | Steps could be skipped while empty, and submitting wrote to `console.log` | Each step is checked and the request is saved |
| Accounts | Any email and password worked | Real accounts, plus sample ones for looking around |
| Dashboard | Every number was fixed | Worked out from your own records |
| Profile | Nothing was saved, and Cancel didn't undo | Saves, cancels, changes the password and deletes the account |
| Leaderboard | The period filter did nothing | It works |
| Badges | "Donated over $1,000" stayed locked for a donor who had given $1,250 | Earned from real donations |
| Impact | The donations line never appeared, and campaign counts shared an axis with dollars | One measure per chart, each with a table |
| Receipts | Downloaded a link to `#` | Downloads a real receipt |
| Legal pages | Claimed SOC 2, ISO 27001 and 501(c)(3) status | Claims removed, because the project has none of them |

## Rules the rebuild kept to

- No feature is dropped, and every old URL still works.
- A button does what it says, or it isn't there.
- Every page says this is a demo. That matters most on the request form, where someone in danger might wait for help that isn't coming.
- ID numbers, documents and card numbers are never stored.

## Design

The original had a card called "Grant Tank", so the home page now shows the relief fund as a water tank, filled to the level raised. Progress bars use the same scale. Blue is the main colour, and orange is kept for giving and urgent actions.

Headings are set in Barlow Semi Condensed, which is based on road signs. Everything else is in Public Sans, which was made for government sites.
