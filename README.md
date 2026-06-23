# CrewProof

> a flight crew verification platform where the authority to assign a qualified pilot to seat 1A becomes a cryptographic proof

## Why use it

Every day, 300 flights are delayed or cancelled because a crew member doesn't show — and the airline can't legally fly without a full, credentialed crew. The global industry loses $25 billion a year to crew-scheduling failures. But the money isn't the scary part.

The scary part is that every fix runs through a single human dispatcher who holds god-mode authority to assign, reassign, and verify crew credentials. That dispatcher can make an honest mistake under fatigue. They can be coerced. They can be hacked. In 2023, Pakistan International Airlines dispatchers were bribed to roster unqualified relatives onto flights — they falsified crew-qualification records, and the system had no way to detect it because the dispatcher WAS the system.

The industry's answer has been more trust on top of trust: audits, database replicas, regulator spot-checks. None of it addresses the root cause: someone has to be TRUSTED to be the authority on who is qualified and who is assigned. That someone is the single point of failure.

We built CrewProof — a flight crew verification platform where the authority to assign a qualified pilot to seat 1A becomes a cryptographic proof. Issuable only under the rules — the pilot must hold a current type rating, a valid medical, and rest compliance. Verifiable by anyone — the captain, the regulator, the gate agent. And un-forgeable — even by the airline's own operations center. There is no longer a gatekeeper who CAN forge or override a crew assignment.

Here's why only TideCloak makes this possible. CrewProof's core operation — sealing a crew assignment — uses Tide's `doEncrypt` primitive. When a dispatcher assigns a crew, the assignment payload is self-encrypted under the dispatcher's Tide identity. That ciphertext can only be decrypted by someone presenting that exact blob to `doDecrypt` with a valid doken — which means only an authenticated, Tide-verified user can even attempt verification. The server physically cannot read the assignment plaintext. There is no database admin who can silently alter it.

But that's just the foundation. The verification flow — a gate agent checking "is this crew legal?" — is where Tide's architecture becomes the only plausible answer. The gate agent calls `doDecrypt` on the sealed ciphertext. If it decrypts, the assignment is authentic. If it fails, the assignment was forged. This works because Tide self-encryption is identity-bound at the cryptographic level — not at the application level. There is no shared key to leak, no custodian to compromise, no admin override to exploit.

And then there's the break-glass — our M-of-N emergency override. In today's world, a single chief dispatcher can override any assignment. In CrewProof, overriding a sealed assignment requires cryptographic approval from multiple senior officers. We model this with a mock Forseti contract — in production, the policy would be enforced IN the token itself, with ORKs validating that at least 2 of N authorized approvers signed off before the override decrypt succeeds. No single officer — not even the CEO — can unilaterally override. This isn't a feature we bolted on. It's what Tide was built for.

The world this unlocks is one where every gate agent, at every airport, can verify — instantly, on a tablet — that the person boarding the cockpit has a proof-of-assignment that was cryptographically valid at pushback. No one is in charge — yet everyone can verify. That's not crew scheduling software. That's flight-safety integrity that no dispatcher, no database admin, and no regulator can silently corrupt.

CrewProof. Because the authority to say "this crew is legal" should never belong to a single person.

## What it is

A [Next.js](https://nextjs.org) app secured with [TideCloak](https://tidecloak.com) — decentralized identity where keys are split across a network, so **no single server (not even this app) ever holds a usable copy**. Login, sessions, and the app's sensitive data are protected by that model.

## Prerequisites

- **Node.js 20+**
- **Docker** (to run TideCloak locally)
- **`jq`** and **`curl`** (used by the init script)

## Run it locally

**1. Start TideCloak** (the public dev image — has a pre-configured entrypoint, do *not* append `start-dev`):

```bash
docker run -d --name tidecloak -p 8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=password \
  tideorg/tidecloak-dev:latest

# wait until it answers:
until curl -sf http://localhost:8080 >/dev/null; do sleep 3; done
```

**2. Install and initialise** (the init script wires up TideCloak — see below):

```bash
cd app
npm install
npm run init
```

**3. Start the app:**

```bash
npm run dev
```

Open **http://localhost:3000**.

## Initialising TideCloak (what `npm run init` does)

`npm run init` runs [`init/tcinit.sh`](app/init/tcinit.sh) against your local TideCloak and:

- creates the **`nextjs-test`** realm and the **`myclient`** client,
- enables the **Tide IdP** and **IGA** (identity governance),
- creates an **`admin`** user and prints an account-link invite,
- writes the adapter config to **`tidecloak.json`**, which the app reads.

TideCloak admin console: **http://localhost:8080** (`admin` / `password`).

## Using it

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

---

Built on [TideCloak](https://tidecloak.com). The product story is in **[pitch.md](pitch.md)**.
