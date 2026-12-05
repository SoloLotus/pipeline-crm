# Pipeline — a B2B sales CRM

A working sales CRM built as a single-page application in plain HTML, CSS and
JavaScript. No framework, no build step, no dependencies: clone it and open
`index.html`.

**Live demo:** https://sololotus.github.io/pipeline-crm/

![Pipeline board](docs/01-board.png)

---

## What it does

| Area | Detail |
| --- | --- |
| **Pipeline board** | Deals as cards across six stages. Drag a card to move it; the stage total and share-of-pipeline bar update immediately. |
| **Deals table** | Every deal, sortable by company, stage, owner, close date or value. |
| **Companies** | Each account with its contact count, open deal count, open pipeline value and won revenue. |
| **Contacts** | People, their role, their company, and how many deals they are attached to. |
| **Deal detail** | A slide-over panel: edit stage, value, owner and close date, and keep an activity log of calls, emails, meetings and tasks. |
| **Insights** | Open pipeline, closed-won, win rate, average deal size; value by stage; pipeline by owner; stage-to-stage conversion; and a "needs attention" list of deals that are slipping. |
| **Search and filter** | One search box across deals, companies, industries and people, plus an owner filter. Both apply to every view including the analytics. |
| **Persistence** | All changes are saved to `localStorage`. "Restore demo data" resets to the seeded dataset. |

## Data model

Five tables, matching the structure used by HubSpot, Pipedrive and Zoho, so the
schema is familiar to anyone who has worked in a real CRM.

```
companies ──1:N──> contacts
    │                  │
    └──1:N──> deals <──┘        deals ──1:N──> activities
                 │
                 └── one stage, from a fixed pipeline of six
```

| Table | Key fields |
| --- | --- |
| `companies` | `id`, `name`, `industry`, `employees`, `country`, `website` |
| `contacts` | `id`, `companyId`, `name`, `role`, `email`, `phone` |
| `deals` | `id`, `companyId`, `contactId`, `title`, `value`, `stage`, `owner`, `closeDate`, `createdAt` |
| `activities` | `id`, `dealId`, `type`, `note`, `date`, `done` |
| `stages` | `id`, `name`, `criterion` |

### Pipeline stages

Each stage carries an **objective entry criterion**. A stage whose entry test is
a matter of opinion produces conversion numbers that cannot be trusted, so every
stage here is defined by something an outsider could verify.

| Stage | A deal enters when |
| --- | --- |
| Lead in | An inbound form or list import exists. No contact made yet. |
| Qualified | Budget, authority and a named problem are confirmed on a call. |
| Demo booked | A demo is in the calendar with a decision maker present. |
| Proposal sent | Written pricing has been sent and acknowledged. |
| Won | Contract signed and countersigned. |
| Lost | Declined, silent for 30 days, or lost to a competitor. |

## Design decisions

These were deliberate, and each one is arguable:

- **Money is the visual primitive.** Deal value is the most prominent number on
  every card, row and column header, because the user's job is forecasting
  rather than task management. Everything else is secondary type.
- **Colour means status, never decoration.** Stages are a neutral grey ramp that
  darkens as deals progress, so the eye reads progression. Green and red are
  reserved for won, lost and overdue. Most CRM boards give every stage its own
  hue, which makes the board loud and the status signals invisible.
- **The share-of-pipeline bar.** A thin bar under each column header shows that
  stage's value against the largest stage. Without it the reader has to add up
  cards to see the shape of the funnel.
- **Borders, not shadows.** This is a tool someone looks at for hours. Flat and
  quiet beats depth effects.
- **No framework.** At this size React would add a build step, a dependency tree
  and a layer of indirection without removing any real complexity. The whole
  application is one state object and a set of render functions.

## Architecture

```
index.html        markup and the static shell
css/styles.css    design tokens, layout, components
js/data.js        seed data and the stage definitions
js/app.js         state, persistence, rendering, events
```

`js/app.js` holds a single `state` object. Every view is a pure function of that
state, and any mutation calls `save()` then `render()`. Drag-and-drop, card
clicks and activity edits all use delegated listeners on `document`, so nothing
needs rebinding after a re-render.

## Running it

```bash
git clone https://github.com/SoloLotus/pipeline-crm.git
cd pipeline-crm
open index.html          # or: python3 -m http.server 8000
```

No install step. To deploy, push to GitHub and turn on Pages for the `main`
branch root.

## Keyboard

| Key | Action |
| --- | --- |
| `/` | Focus search |
| `Esc` | Close the deal panel or the new-deal dialog |
| `Enter` | Open the focused deal card |

## Testing

Manual test pass documented in [`docs/test-log.md`](docs/test-log.md).

## Roadmap

- SQLite database behind a small REST API, replacing `localStorage`
- SQL reporting queries for stage conversion and sales cycle length
- A Python analysis of the deal dataset with pandas

## Licence

MIT
