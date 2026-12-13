# SABAIDEE Toolkit — V33 review prototype

A read-only Solana distribution reconciliation and transparency prototype. It is independent, not a government-backed currency, token sale, or custody service. The demo uses synthetic records; it does not connect to a wallet, sign or send transactions. No grant has been awarded.

## Run locally

Requires Node.js 22 or later. No external package installation required.

```sh
node --test tests/*.test.mjs
node tools/serve-v33.mjs
```

Open http://127.0.0.1:8765/ and run the sample, then export CSV. The `docs/` directory is the static GitHub Pages candidate. `site/` retains the tested sources and legacy modules needed for regression tests.

## Evidence and limitations

The supplied founder Windows test log recorded 92 passes, 0 failures. A single public Devnet RPC observed and parsed 6 of 7 historical signatures; one remained unavailable. This does not prove the intended purpose of those transactions. No new transactions were submitted. Original V26 source has not been recovered. Live semantic verification, independent audit, legal eligibility, user validation and public deployment are not established. The proposed grant is USD 25,000 over 16 weeks, not approved funding. No token purchase, price support or liquidity is funded by this proposed public-good scope.

The optional read-only verifier accepts public Devnet Explorer transaction links placed in `evidence/devnet-references.json`; the included list is empty for privacy. Its output is not an audit. Do not commit private data, wallet secrets, or personal reports. The browser demo requires no RPC.

## License status

Private review candidate. No open-source license has yet been granted; confirm rights and approve a license before public release. No implied permission to redistribute. Security review pending.
## License

The SABAIDEE Toolkit is licensed under the MIT License.

Copyright (c) 2026 Soysangkhom Keola.

This license applies to the Toolkit software and its associated documentation in this repository.

SABAIDEE COIN and separate commercial SABAIDEE AI products are not included.

Independent security review is pending. See the LICENSE file for details.
