# @destiny-core/mcp-server

Official showcase: https://lchj.cc/ — live chart and destiny K-line experience: https://dkline.lchj.cc/.

Dual license: AGPL-3.0-only OR LicenseRef-DestinyCore-Commercial. Free use requires compliance with AGPL; closed-source SaaS and enterprise exemptions require a commercial agreement. See [commercial licensing](LICENSE-COMMERCIAL.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

Independent stdio MCP adapter for destiny-core 1.2.0. Native Mansion27 and Bazhai tools are documented in the [v1.2.0 API guide](../../docs/v1.2-api.md); see the [Phase 6B acceptance report](../../tasks/phase6b-acceptance.md) and [v1.2.0 acceptance gates](../../tasks/v1.2/gates.json) for current validation.

Build from the repository root with `corepack pnpm install && corepack pnpm build`.
Run `node packages/mcp-server/dist/bin.js`, or the installed `destiny-mcp` bin.
After publication, `npx @destiny-core/mcp-server` uses the same entry point. This package has not been published.

Claude Desktop / Cursor and clients accepting `mcpServers`:

```json
{
  "mcpServers": {
    "destiny": {
      "command": "node",
      "args": ["D:/AI/Github/mingli/destiny-core/packages/mcp-server/dist/bin.js"]
    }
  }
}
```

Codex uses its native TOML configuration:

```toml
[mcp_servers.destiny]
command = "node"
args = ["D:/AI/Github/mingli/destiny-core/packages/mcp-server/dist/bin.js"]
```

For Antigravity and other hosts, enter the same command and arguments using the host's MCP configuration interface.

Call `destiny_calculate_natal` with:

```json
{
  "time": {
    "localIso": "1990-06-15T12:00:00",
    "ianaTimeZone": "Asia/Shanghai",
    "latitudeDeg": 31.23,
    "longitudeDeg": 121.47
  },
  "gender": "male",
  "systems": ["bazi"],
  "mode": "full"
}
```

Use the returned `graphHash` for projections and verification. References expire after LRU eviction or disconnection; resubmit the natal input on `ERR_GRAPH_CACHE_MISS`. Graph tools also accept a `natal` object for stateless calculation. Each server connection owns a maximum of 64 cached graphs. CLI/Skill consumers can import `ToolHandlers`, `Envelope`, and `schemas` directly; `handle(name, input)` returns the same envelope as MCP text content.

Kline defaults to annual summaries without monthly trajectories. Detail requires `summaryOnly:false` and at most 10 `focusYears`. Candidate elections accept at most 64 times and 16 participants. These limits bound individual requests. Medical elections require an explicit clinician-approved medical window; traditional calculations never replace clinical decisions.

The official MIT SDK 1.32.2 uses permissively licensed dependencies admitted by the MIT/ISC/Apache-2.0/BSD production policy. All stdout is reserved for protocol frames; startup failures go to stderr.

## Current implementation limits (not a complete acceptance release)

- Casting and environment payloads and structured predicate payloads currently use generic object schemas; complete field descriptions and exhaustive union validation remain to be added.
- L3 synthesis currently returns the existing kernel's tagged-node synthesis as a companion result. It does not yet insert synthesis edges into the cached graph, nor provide all system-specific evidence adapters.
- Master workbench supports ledger and 12-hour comparison; the reverse-Bazi calendar search is not yet exposed.
- Synastry currently delegates to the core multi-system projector; the plugin Qizheng pair comparison is not yet wired.
- RAG currently reads public-domain Bazi/Liuren corpus rows and searches by graph reference. Direct RagFeatureSignature input and all plugin corpora remain to be integrated.
- Rule profile metadata includes the core profile dictionary and plugin defaults. Exhaustive metadata classification and nested field descriptions remain to be completed.
- Protocol tests cover all 12 tool names on normal paths, but do not yet cover every system branch or prove an explicit byte-by-byte stdout capture assertion.
