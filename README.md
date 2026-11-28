# Room Status Floor Grid

A runnable, self-contained demo of the `/sales/space-status` workbench page: floor selector, date picker, occupancy summary cards, CSS Grid floor plan, status legend, hover tooltips, unit drawer and reservation stub.

## Stack

- Node 22, Express 4 (in-memory mock API)
- React 18 + Vite 6 (built static bundle served by Express)
- Node's built-in test runner for data/domain tests
- Playwright with the locally installed Microsoft Edge channel (no browser download)

## Honest scope notes

- The wider programme uses Python/FastAPI and TDesign. This ticket is delivered as a standalone mock integration: the API is an Express in-memory layer and the UI uses hand-written CSS instead of TDesign components. No production backend, database or client deployment is included.
- All companies, leads and units are fictional data. No real personal or company information and no client name appear in this repository.
- Interface stubs are used where other tickets would supply APIs. Integration points are listed below.
- The end-to-end suite writes screenshots to the OS temporary directory (`os.tmpdir()/room-grid-evidence`) so the source tree stays clean: `floor-view.png`, `floor-view-grayscale.png`, `drawer-view.png`, `drawer-reserved.png`.

## Run locally

```bash
npm install
npm run build
npm start
```

Open `http://127.0.0.1:4173/sales/space-status`.

To install without fetching Playwright browsers:

```bash
PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm install
```

Microsoft Edge must already be installed on the machine; Playwright uses `channel: 'msedge'`.

## Test

```bash
npm test
```

This runs, in order: `npm run build`, `node --test tests/grid.test.js`, and `playwright test`. Playwright starts the Express server automatically.

## Mock API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Service readiness |
| GET | `/api/meta` | Clubs, buildings, floors, leads, date bounds |
| GET | `/api/grid?clubId=&buildingId=&floor=&date=` | Units with computed status and occupancy summary |
| POST | `/api/reservations` | `{ unitId, leadId, days, date }` → reservation record |

The date picker accepts today plus the next 180 days. Unit status is derived per selected date, so the expiring-within-30-days stripe and the pending-start badge change with the date.

## Integration points for the core team

- Replace `/api/meta` and `/api/grid` with the future FastAPI read endpoints; the response shape is documented in `mock-server/grid.js` (`getGrid`, `computeUnit`).
- Replace `POST /api/reservations` with the reservation API; the request/response shape is in `mock-server/index.js`.
- `buildTooltipLines(view, viewerRole)` is the privacy boundary: counterparty names for reservations owned by others are never returned to the advisor view.
- `buildQuoteUrl(unitId)` produces `/sales/quote?unitId=<id>`; `src/App.jsx` contains a quote editor stub for that route.
- Money fields are not used in this ticket; when added, store integer cents per programme convention.
