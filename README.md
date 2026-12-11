# HACKUTSAV '27 — Team Ticket Preview

A standalone first-version playground for the participant-facing team gate-pass experience.

## Run locally

```bash
npm install
npm run dev
```

Create a production build:

```bash
npm run build
npm run preview
```

## Current first-version scope

- One team page displays every teammate's individual pass and QR code.
- Each pass has its own participant ID, ticket code, QR payload and registration status.
- Each QR can be downloaded as a high-resolution PNG.
- The full team pass can be printed or saved as PDF using the browser's print dialog.
- Responsive layout for desktop and mobile.
- Uses the supplied HACKUTSAV components, crimson/obsidian visual identity and animated background.

## Important preview boundary

The current app uses clearly marked sample data in `App.tsx`. These QR payloads are preview-only and **must not be used for event entry**. This repository does not implement registration, payment verification, ticket issuance, or scanner validation.

## Integration contract

The reusable page is `views/TeamTicketView.tsx`.

It accepts:
- `team: TeamInfo`
- `passes: TeamTicketMember[]`
- optional `demoMode: boolean`

Each `TeamTicketMember` pairs the existing `TeamMember` type with a `TeamTicketPass`. The production integration must supply the real unique participant ID, ticket code and scanner-approved QR payload for every teammate. Do not derive or invent production QR payloads in the frontend.

## Next integration work

1. Confirm the authoritative team-member ticket fields/API contract with the registration and scanner owners.
2. Replace the sample records in `App.tsx` with real dashboard data.
3. Verify QR payload format with the scanner implementation.
4. Test the printed/PDF pass on actual phones and printers.
5. Add a service-worker/offline strategy only after the production data and security model are confirmed.
