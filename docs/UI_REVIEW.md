# UI review

**Date:** 2026-12-29. **Scope:** all 14 routes, the not-found page and the dialogs, at 360 px and 1280 px, light and dark. **Standard:** WCAG 2.1 AA.

Done with the design plugin's critique and accessibility checklists, axe-core 4.14, and real mouse and keyboard input in Chromium.

## Design critique

**Overall.** The blue hero and the filling tank say what the product is about: money going somewhere you can measure. Orange appears only on giving and urgent actions, so the next step is easy to find.

| Finding | Severity | Status |
|---|---|---|
| Tank figures unreadable while the tank was filling | Moderate | Fixed: it starts partly full |
| Tank caption left "goal" alone on a line | Minor | Fixed |
| Tank scale labels were cramped | Minor | Fixed |
| National ID field didn't say what to enter in a demo | Moderate | Fixed: asks for a made-up number and says it isn't saved |
| The earthquake filter has no campaigns, as in the original | Minor | Open: needs content. The empty state offers a way back |

**What works.** One graduated scale serves the tank and every progress meter. Each disaster has its own illustrated scene, replacing photos that didn't match. Forms, dialogs and empty states behave the same everywhere.

## Accessibility

Final axe scan: 68 states (every route, plus the donation dialog and live chat), 4,750 contrast checks passed, no violations, no sideways scrolling. The remaining dialogs, error states and recipient pages were scanned in an earlier pass, and what it found is fixed below. axe couldn't measure a few chips and headings, so those colours were measured directly:

| Element | Light | Dark | Needed |
|---|---|---|---|
| Heading on card | 16.3 | 13.7 | 4.5 |
| Muted text on card | 6.8 | 7.4 | 4.5 |
| Verified chip | 5.7 | 6.2 | 4.5 |
| Days-left chip | 5.7 | 7.1 | 4.5 |
| Danger notice | 5.6 | 6.4 | 4.5 |
| Primary button | 8.4 | 8.3 | 4.5 |

Fixed during the review:

| Issue | Criterion |
|---|---|
| Demo notice sat outside any landmark | 1.3.1 |
| Account menu's name didn't match its visible text | 2.5.3 |
| Long dialogs couldn't be scrolled by keyboard | 2.1.1 |
| Contact links were too small to tap comfortably | 2.5.8 (WCAG 2.2) |

Keyboard: Enter opens the donation dialog, Escape closes it, and focus returns to the button that opened it. After payment, focus moves to "Donation complete".

The screens added with the server (sample account button, password change, account deletion) were scanned on 2026-12-30 with the sign-in, registration, request and privacy pages: 24 states, no violations.

## Not covered

- No screen reader session (VoiceOver or NVDA), and no testing with disabled users. Automated checks find only part of what matters.
- Safari and Firefox were not tested, nor was a physical phone.
- 200% zoom was not tested on its own. The 360 px layout is the closest check.
