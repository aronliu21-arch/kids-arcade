# Baba Bank integration (MacBook)
This is a tested ledger and parent UI scaffold, **not a live migration**. The production
shop is outside this repository. Do not deploy until its current source and saved
wallets are inspected. The current local paths are
`~/Documents/Claude Files/Cards/_server/serve.py` and
`~/Documents/Codex/2026-12-04/new-chat/work/card-opener/`.
 
1. Back up all existing server and wallet/collection data. Locate the actual game
   root and all devices' existing cpo.* records. Reconcile cumulative earned and
   spent per child with the parent; no guessed opening amounts or automatic sum
   of duplicate cumulative counters.
2. Install these files beside serve.py. Initialize Wallet with a persistent SQLite
   path outside the served directory. Seed each approved opening balance once
   (opening mode, unique migration ID).
3. Route GET /baba-wallet to admin.html; POST /api/baba-wallet to admin_request.
   Use a strong private password from environment or restricted config, never
   the public repo. Reject foreign Origin/Host, require JSON, limit request size,
   rate-limit failed authentication, no wildcard CORS, no public port forwarding.
   Use TLS if accessible beyond trusted local network.
4. Replace the game wallet reads with server snapshots and purchase operations with
   server-authorized atomic debits. Derive price from server catalog, never trust
   client amounts. Make purchase and persisted collection grant atomic (or use a
   recoverable purchase receipt), including retries. Do not enable spending until
   this works. Keep binder data and assets intact.
5. Replace cp.earned cumulative query transfer with authenticated/reconciled unique
   reward event IDs across devices, deduplicated by server. Ignore untrusted earned
   query values in the new wallet. Preserve the rule: $1 per question answered right on the first try, nothing after a wrong first answer.
6. Only after local tests and migration, link the Baba dashboard to the local
   parent page and display offline status when MacBook is closed.
7. Verify Nora/Lucas/Milo/Tester isolation, earn from two devices, simultaneous
   purchases, duplicate retries, add/deduct/set, invalid authorization, no negative
   balances, reload persistence, offline behavior and collection recovery.
   Run python -m unittest -v in this folder.
