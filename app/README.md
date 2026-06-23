# CrewProof

## What it is

CrewProof is a flight crew verification platform powered by TideCloak threshold cryptography. It replaces the trusted-human-dispatcher model with cryptographic proofs: crew assignments are sealed under the dispatcher's Tide identity, verifiable by any gate agent, and un-forgeable even by the airline's own operations center.

## How to run

```bash
cd app
npm install
npm run dev
```

Open `http://localhost:3000`. Authenticate via TideCloak (running at `http://192.168.1.144:8080`). You'll land on the Crew Operations Center dashboard.

## Pages & features

| Route | Feature | Tide primitive |
|---|---|---|
| `/` | Login page — CrewProof brand, "Continue with Tide" CTA | `useTideCloak()` auth |
| `/home` | Crew Operations Center dashboard — 4 feature cards | `useTideCloak()` identity |
| `/seal` | Seal a crew assignment — dispatcher encrypts flight + crew data | `doEncrypt(data, ['crew'])` |
| `/verify` | Verify crew — gate agent searches flight, decrypts assignment | `doDecrypt(blob, ['crew'])` |
| `/log` | Assignment log — immutable audit trail with per-entry verification | `doDecrypt` verification |
| `/break-glass` | M-of-N emergency override — 2 senior officers required | `doEncrypt` + `doDecrypt` round-trip (mock Forseti) |

## What's mocked vs real

**Real (working end-to-end)**:
- TideCloak OIDC authentication with threshold PRISM
- DPoP-bound sessions (default, not disabled)
- `doEncrypt` / `doDecrypt` self-encryption with `crew` tag
- localStorage persistence across pages
- Cross-page data flow: seal → verify → log audit

**Mocked / declared**:
- **Forseti contract for break-glass**: The M-of-N policy is simulated client-side (validate 2 distinct approvers, encrypt/decrypt round-trip). In production, this would use `IAMService.doEncrypt(data, policyBytes)` with a deployed Forseti contract that ORKs validate before producing a decryption.
- **Server-side persistence**: All data stored in `localStorage`. In production, ciphertexts would be stored server-side behind JWT-verified API routes. The server cannot read them (self-encryption is identity-bound).
- **IGA change-set workflows**: Role assignment approvals are not implemented in the app UI.
- **Credential verification (type rating, medical, rest)**: The app seals crew names; in production, it would also cryptographically verify type ratings, medical certificates, and rest-compliance data against regulatory databases before allowing a seal.