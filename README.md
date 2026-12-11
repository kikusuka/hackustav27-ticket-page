# HACKUTSAV '27 — Team Ticket Preview

A standalone participant-facing team gate-pass playground with a local sample API.

## Run locally

```bash
npm install
npm run dev
```

The dev command starts both services:
- Vite frontend at `http://localhost:5173`
- Sample API at `http://localhost:3001`

Create a production frontend build:

```bash
npm run build
npm run preview
```

## Sample API

- `GET /api/health` — sample API health.
- `GET /api/team-tickets` — team roster and the individual passes currently issued in the sample dataset.

Edit `data/team-tickets.json` to change the sample team or simulate members who have not received a pass. The API reads the JSON file on each request, so a page refresh picks up edits without restarting the server.

The response shape is:

```json
{
  "team": { "id": "...", "members": [] },
  "passes": [
    {
      "member": { "id": "...", "name": "..." },
      "pass": {
        "participantId": "...",
        "ticketCode": "...",
        "qrPayload": "...",
        "passType": "...",
        "registrationStatus": "Confirmed"
      }
    }
  ]
}
```

A roster member without a corresponding entry in `passes` has no ticket shown. The sample backend is deliberately limited to reading seeded demo data: it does not register participants, verify payments, issue real tickets, authenticate users, or validate QR codes.

## Production integration boundary

The reusable page is `views/TeamTicketView.tsx`. Its data is loaded through `services/ticketApi.ts`, keeping the frontend separate from the sample server.

When the real backend is ready, replace the API base/endpoint implementation in that service and map the authoritative response into `TeamTicketData`. Do not derive production QR payloads in the browser. The sample QR payloads are preview-only and **must not be used for event entry**.

The official registration portal repository is not modified by this playground work.
