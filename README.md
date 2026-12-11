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
npm test
npm run preview
```

## Sample API

- `GET /api/health` — sample API health.
- `GET /api/team-tickets` — team roster and the individual passes currently issued in the sample dataset.

Edit `data/team-tickets.json` to change the sample team or simulate members who have not received a pass. The API reads the JSON file on each request, so a page refresh picks up edits without restarting the server.

The response shape is:

```json
{
  "currentParticipantId": "authenticated-participant-id",
  "paymentStatus": "Verified",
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

A roster member without a corresponding entry in `passes` has no ticket shown. The `paymentStatus` field must be `Verified` before any passes are displayed; `Pending`, `Failed`, `Rejected`, or `Refunded` shows a registration/payment-incomplete message instead. The sample backend is deliberately limited to reading seeded demo data: it does not register participants, verify payments, issue real tickets, authenticate users, or validate QR codes. `currentParticipantId` is a sample stand-in for the participant identity supplied by the real portal session.

## Production integration boundary

The reusable page is `views/TeamTicketView.tsx`. Its data is loaded through `services/ticketApi.ts`, keeping the frontend separate from the sample server.

When the real backend is ready, replace the API base/endpoint implementation in that service and map the authoritative response into `TeamTicketData`. Do not derive production QR payloads in the browser. The sample QR payloads are preview-only and **must not be used for event entry**.

### Ticket downloads and ordering

- `DOWNLOAD QR PASS` creates one framed PNG for the selected participant, with their name and ticket details.
- `SAVE TEAM PASSES / PDF` prepares one multi-page PDF containing every issued pass.
- If supplied, `currentParticipantId` places the logged-in participant's pass first. The team leader follows, then the remaining passes in their stable API roster order.
- QR generation retries automatically and offers a manual retry if it continues to fail.

### QR usage guide

The guide appears below the ticket stack and tells participants to present their QR at morning registration, breakfast, lunch, snacks, dinner, and midnight snacks.

### Authentication contract

The frontend sends `credentials: 'include'` with API requests so a same-origin portal session cookie can be reused. For a separately hosted API, the portal/backend must configure credentialed CORS and compatible cookie settings; do not create a second participant login for this page. The production API must derive the participant identity from its authenticated session and return that participant as `currentParticipantId`—never trust a client-supplied identity for authorization.

The production response must include the authenticated participant's `currentParticipantId`, the team's authoritative `paymentStatus`, the actual issued team passes, and each original `qrPayload`. The backend must set `paymentStatus` from its verified payment record; the frontend does not infer payment completion from missing tickets. A team roster alone is not enough to render teammate tickets. Members without issued passes are intentionally omitted from ticket downloads.

The official registration portal repository is not modified by this playground work.
