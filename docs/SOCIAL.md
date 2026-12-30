# Optional connected architecture

## Current status

The personal app does not contact a backend or create a social identity. social-mock.js and the standalone demo are isolated, in-memory specification examples. Anyone with the mock object can inspect it: it is not a security boundary or authentication implementation.

Executed mock tests demonstrate explicit friend acceptance, two circles for two people, access denial before friendship, stale snapshots, blocking, deletion, leaving, one-use invitations and revoked sharing. They do not establish the security of a real service.

The proposed SQL is not provisioned or database-integration-tested. It is intentionally deny-by-default for client writes. Trusted endpoints and their tests are still required. Do not present it as a deployable social backend.

## Candidate evaluation

Supabase is a plausible optional provider because its Auth supports identities without conventional registration and Postgres RLS can limit access per person. Static frontend hosting remains separate. Anonymous Auth users are still authenticated users; the public application key is not an identity.

Its standard anonymous flow loses access after sign-out, clearing browser data or moving to another device. It does not, by itself, satisfy Glint’s identity-transfer/recovery requirement. Client-side session persistence also exposes tokens to same-origin script, so preventing XSS and minimizing script dependencies remain important.

Anonymous signup can be abused and needs provider limits plus abuse controls. Provider prices, quotas and operational policies can change. No forever-free assumption underpins the personal app. A managed provider also sees operational metadata: “no email” does not mean anonymity from infrastructure.

Recommendation: keep connected mode deferred until an explicit prototype budget and security-review scope are approved. Supabase reduces routine backend work, but secure invitations, recovery, revocation and abuse prevention still require maintained server logic. A self-hosted backend increases maintenance rather than removing those obligations.

Reference documentation reviewed December 30, 2026:

- https://supabase.com/docs/guides/auth/auth-anonymous
- https://supabase.com/docs/reference/javascript/auth
- https://supabase.com/docs/guides/auth/sessions
- https://supabase.com/docs/guides/getting-started/api-keys
- https://supabase.com/docs/guides/observability/advisors
- https://supabase.com/docs/guides/auth/rate-limits

## Data model and authorization

| Model | Meaning | Read authorization | Write authority |
| --- | --- | --- | --- |
| Profile | Opaque auth ID, display name | Self, accepted friend, or accepted shared-circle member; blocks excluded | Verified owner via trusted endpoint |
| Friend request | Sender/recipient, expiry | Participants only, excluding blocked pairs | Sender can request; recipient alone accepts/declines |
| Friendship | One normalized, accepted pair | Participants only | Acceptance transaction; either person removes |
| Block | Directional denial | Blocker only | Blocker; immediately removes friendship/requests |
| Circle | Private shared membership, owner | Current members | Owner manages invitations; members can leave |
| Membership | Explicitly accepted circle entry | Current members’ names, excluding blocked people | Valid invite acceptance or membership removal |
| Snapshot | Allowlisted fields, timestamp, expiry, revision | Self or accepted friend without a block | Verified owner only |
| Invitation | Hashed opaque secret, issuer, kind, expiry, consumed/revoked timestamp | Trusted service only | Trusted endpoint only |

Shared circles and private friend-list folders are separate concepts. This version does not implement private list folders. Joining a circle shares the membership/name required to understand that circle. It does not create friend relationships or grant access to status, atmosphere, intentions or puzzle results. Two people can belong to multiple circles and have independent friendships.

An owner leaving dissolves their circle in the mock; a production UI must state this before confirmation. A future ownership-transfer feature requires explicit acceptance, not silent promotion.

Blocking denies reads/requests in both directions. Existing circle membership records do not bypass blocking. Backend operations should deny new invitations across blocked pairs, hide blocked people’s member details, and permit leaving or deleting a circle without forcing contact.

## Identity and invitation flows

1. Personal mode remains identity-free.
2. An optional connected setup explains the data boundary, asks for a display name and creates an anonymous Auth identity.
3. The service issues an unpredictable, revocable friend code. The code identifies an invitation target; it is not a login credential.
4. Requesting by code never reveals a public user directory. The recipient explicitly accepts.
5. Private circle invitations are distinct from friend invitations, single-use, short-lived and revocable. A join preview names the circle, inviter and membership visibility.
6. Sharing stays off until the user previews the exact selected fields and recipients.

Production tokens should come from established platform CSPRNG facilities, contain at least 128 bits of entropy (prefer 256), be stored server-side only as digests and have enforced expiration. Do not shorten them to easy-to-guess six-digit permanent codes. Codes must not appear in analytics, referrers or routine logs. Use uniform unavailable responses and server rate limits. The UUIDs in the local mock are convenient demo tokens, not a complete production invitation protocol.

## Recovery / device transfer

Do not export bearer refresh tokens as an improvised recovery file.

Preferred first connected prototype: an authenticated old device initiates a short-lived, one-use transfer. The new device receives an invitation bound to its pending transfer, and the old device explicitly approves the handoff before the server issues a new session. Rotate transfer material and allow cancellation/revocation. Implement with established provider session mechanisms and reviewed libraries; no custom cryptography.

Durable recovery when the old device is gone remains unresolved. Options include a separately reviewed recovery secret flow or optional passkeys where supported, without requiring a Google/Apple identity. Both require actual provider integration and security testing. Until one exists, clearly warn that anonymous identity may be lost if browser data is cleared; never label an unsafe workaround “recovery.”

## Snapshot semantics

Snapshots are deliberate, persistent asynchronous updates. They are never labeled “online,” “currently studying” or “live” merely because somebody last selected Studying.

Show “Last shared Studying · 5 hours ago,” and “May no longer apply” after four hours. Stop exposing the snapshot after 24 hours unless the user shares again. These are product freshness rules, not inferences about behavior. Timestamps and expiry must be server-assigned.

Only allowlisted fields: selected status, selected primary atmosphere, one explicitly shared intention, optional Chicago shared-day puzzle date/completion/time. No metric blob, notes, focus history or entire day object. There is no health or work leaderboard. Puzzle competition is a future recreational option, off by default.

The mock has no sharing outbox, live presence, notifications or online sync. Its revocation affects subsequent reads, not previously seen information.

## Required trusted endpoints

Verify the access token and derive actor ID server-side for every operation. Never accept a client-supplied owner/actor as authentication. The service key stays only on the trusted server; it bypasses RLS and must never ship to static hosting.

Implement atomic transactions for:

- Invite creation/revocation/consumption with expiry and one-use checks.
- Friend request rate limiting, normalized-pair duplicate suppression, recipient acceptance and current-block checks.
- Circle creation/join/leave, membership caps and owner dissolution.
- Snapshot replacement with field validation, server timestamps, expiry and optimistic expected revision.
- Sharing revocation, block/remove and identity deletion with cascade cleanup.
- Transfer requests, approval, redemption, expiry and audit-safe metadata.

Proposed initial abuse budgets: 10 friend requests/day, 20 code lookups/hour/person plus IP limits, 10 circles/person, 30 members/circle and 10 snapshot writes/minute/person. These are reviewable product constraints, not observed provider quotas. Apply limits transactionally server-side and return accessible retry guidance.

No durable offline social writes initially. While offline, personal features continue; friend reads are unavailable or clearly stale and not cached indefinitely. A queued share must never overwrite a later revocation or block. For future sync, include operation IDs, expected revisions and permission checks at execution; drop pending shares on unshare/block. Revocations have priority over stale queued updates.

## Real-backend security release gates

Run actor-separated database and endpoint integration tests: unrelated reads, spoofed owners, unauthorized acceptance, code guessing limits, reused/expired/revoked invites, membership reads after leaving, status reads after block/remove, late outbox replay after revocation, concurrent updates, malformed/oversized payloads, snapshot expiry, deleted identities and session transfer.

Client UI tests and local object tests do not replace RLS tests under anon/authenticated roles. Verify schema grants, helper ownership and search paths, exposed schemas and provider session behavior before any connected deployment.

## RC2: manually reported circle recreation

Implemented only in the isolated in-memory demonstration: owner-created circle challenges, explicit participation, manual result submission, date-specific views and withdrawal. The personal Today screen contains none of these controls.

A challenge has an opaque ID, owner, private circle, name, result type (attempt count / score points / time seconds / completion only), and preference (lower / higher / no ordering). Completion-only challenges cannot be ranked. Each result has actor, challenge, Chicago shared-content date, policy chicago-0330-v1, completion, optional numeric result and optional elapsed milliseconds.

Joining a circle does not automatically join its challenges. A participant explicitly permits their manual results to be seen by other participating members of that circle. No external service is contacted, no credentials are requested, and results use an honor system. This is not anti-cheat verification.

Validation rejects nonfinite/negative values, fractional attempt counts, wrong result fields and arbitrary private-data blobs. No health/effort metric exists in the challenge schema. Free-form challenge names should be used for recreation, not a route to ranking sleep, hydration, mood, work hours or completed intentions.

Withdrawal removes that person's results; leaving a circle removes participation and prior results so rejoining does not expose old submissions without a new choice. Blocking filters visibility and denies interactions with a blocked challenge owner. Identity deletion cleans participation/results and owned-circle challenges. Tests exercise these behaviors.

Shared personal status is still limited to accepted friends. Circle challenge participation is a separate authorization relationship; it does not grant access to personal status or wellbeing.

The server design must derive actor ID from verified auth, verify current membership/participation/block state on every read/write, assign/validate the Chicago content day and handle expected revisions/deletion transactionally. Result import from game websites, scraping, APIs and automated monitoring are not planned. SQL remains a design artifact until database integration tests and trusted endpoints are implemented.
