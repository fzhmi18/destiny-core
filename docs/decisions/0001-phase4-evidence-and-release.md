# ADR-0001: Keep case provenance and overlay content in reproducible identities

Accepted, 2026-12-11.

Classical cases often provide pillars or a lunar month/day without a unique historical instant.
Reverse-inventing dates would create false luck-start and astronomy evidence. The case package
therefore computes only the facts supported by each input discriminator, records storage-anchor
limitations, and keeps summaries and provenance outside the zero-corpus numeric engine.
Modern ephemeris reconstructions and printed plates remain distinct evidence categories.

Overlays previously affected graph identity only through hits. Two versions with no hits could
share a graphHash. Each application now binds canonical overlay content, semver and the parent
graph hash, including private clause definitions. Conflicting node/edge writes fail atomically;
theme additions and multipliers compose in explicitly ordered actions.

An npm version label is not release approval. The requested three-license policy excludes
ordinary BSD/BlueOak/Python-licensed development dependencies already in the locked toolchain.
The release audit must fail and retain the complete inventory, while continuing independent checks.
Widening the policy or changing the toolchain requires an explicit future decision; changing the
whitelist to make an audit green would erase the acceptance requirement.

Full test suites run against compiled native ESM and a browser-target IIFE in an isolated VM worker
global. Test orchestration may use Node; core computation in that worker has no Node globals.
This tests the requested simulated Worker contract and cannot certify actual browsers or every Edge host.
