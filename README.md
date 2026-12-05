# Klav Atlas

[![Docs](https://github.com/OmarAlex24/klav-atlas/actions/workflows/docs.yml/badge.svg)](https://github.com/OmarAlex24/klav-atlas/actions/workflows/docs.yml)

Auto-generated architecture atlas and reference for [`OmarAlex24/klav`](https://github.com/OmarAlex24/klav), a polyglot Rust + TypeScript + Swift monorepo, built by [Everdoc](https://github.com/OmarAlex24/everdoc). No page here is written by hand.

**Live site: <https://omaralex24.github.io/klav-atlas/>**

Klav is spread across 13 Rust crates (core, protocol, daemon, server, CLI, proxy, FFI, WASM, …), a TypeScript browser extension and SDK, and a Swift iOS/macOS app. One static-analysis pass with no LLM maps all of it and follows calls across language boundaries: Swift → Rust over UniFFI, TypeScript → Rust over wasm-bindgen, the CLI → the daemon over its Unix-socket RPC, and HTTP clients → `klav-server`. Every box, arrow, flag and type links to the line it came from at a pinned commit.

| | |
| --- | --- |
| [Overview](https://omaralex24.github.io/klav-atlas/) | system diagram, counts, a **Start here** reading order, and pinned key flows covering each layer of the stack |
| [Architecture](https://omaralex24.github.io/klav-atlas/stable/architecture) | swimlane map of entrypoints, apps, Rust runtimes and the FFI/WASM adapters, with bundled RPC, HTTP, MCP and process-spawn edges |
| [Flows](https://omaralex24.github.io/klav-atlas/stable/flows) | step-through sequence diagrams that cross languages, with source permalinks |
| [CLI](https://omaralex24.github.io/klav-atlas/stable/reference/cli) · [HTTP](https://omaralex24.github.io/klav-atlas/stable/reference/http) · [MCP](https://omaralex24.github.io/klav-atlas/stable/reference/mcp) · [RPC](https://omaralex24.github.io/klav-atlas/stable/reference/rpc) | every `klav` command and flag, `klav-server`/`klav-proxy` route, MCP tool, and daemon/UniFFI/WASM method, with input and output shapes |
| [**Insights**](https://omaralex24.github.io/klav-atlas/stable/insights) | bug hotspots, hidden co-change coupling, orphan contracts and layer violations, taken from git history |
| [**Suggested rules**](https://omaralex24.github.io/klav-atlas/stable/rules) | engineering rules derived from the code and its history, with evidence, exportable as `AGENTS.md`, `SKILL.md` or Cursor rules |
| [**Compare stable…main**](https://omaralex24.github.io/klav-atlas/compare/stable...main) | what has landed on `main` since the last release: a structural diff with breaking changes flagged, plus release notes |

Press <kbd>⌘K</kbd> to search. Press <kbd>c</kbd> to switch between `stable` and `main` on the same page.

## For LLMs and agents

- [`/llms.txt`](https://omaralex24.github.io/klav-atlas/llms.txt): site index in the [llms.txt](https://llmstxt.org) format
- [`/stable/llms-full.txt`](https://omaralex24.github.io/klav-atlas/stable/llms-full.txt) · [`/main/llms-full.txt`](https://omaralex24.github.io/klav-atlas/main/llms-full.txt): a whole channel in one Markdown file
- [`/stable/rules.md`](https://omaralex24.github.io/klav-atlas/stable/rules.md) · [`/stable/skill.md`](https://omaralex24.github.io/klav-atlas/stable/skill.md): the suggested rules as an `AGENTS.md` section and as a `SKILL.md`
- [`/everdoc.json`](https://omaralex24.github.io/klav-atlas/everdoc.json): the site manifest (channels, pinned commits, comparisons)
- Every page has a `.md` sibling, e.g. [`/stable/architecture.md`](https://omaralex24.github.io/klav-atlas/stable/architecture.md), advertised in its `<head>` as `<link rel="alternate" type="text/markdown">` (Markdown for Agents), next to a clean `<link rel="canonical">` and an `og.png` social card

An MCP server (stdio) backed by the live site, with `search`, `get_entity`, `find_usages`, `get_flow`, `diff_channels`, `get_architecture`, `get_hotspots`, `get_rules` and `get_impact`:

```sh
everdoc mcp --remote https://omaralex24.github.io/klav-atlas
```

```jsonc
{ "mcpServers": { "klav": { "command": "everdoc", "args": ["mcp", "--remote", "https://omaralex24.github.io/klav-atlas"] } } }
```

## The entire configuration

```ts
// everdoc.config.ts
import { defineConfig } from "@everdoc/sdk";

export default defineConfig({
  repo: "OmarAlex24/klav",
  site: {
    title: "Klav Atlas",
    description: "Living, auto-generated architecture atlas and reference for Klav (Rust + TypeScript + Swift).",
    baseUrl: "https://omaralex24.github.io/klav-atlas",
  },
  channels: {
    stable: { tag: /^v\d+\.\d+\.\d+$/, label: "Stable" },
    main: { branch: "main", label: "Main" },
  },
  compare: [{ base: "stable", head: "main", title: "What's landed on main since the last release" }],
  docs: {
    include: ["README.md", "AGENTS.md", "CLAUDE.md", "CONTRIBUTING.md", "SECURITY.md", "docs/**/*.{md,mdx}", "skill/**/*.md"],
  },
  groups: {
    core: { label: "Core & Protocol", match: ["crates/klav-core", "crates/klav-proto", "crates/klav-client", "crates/klav-import"] },
    daemon: { label: "Daemon & Server", match: ["crates/klav-daemon", "crates/klav-server"] },
    cli: { label: "CLI & Proxy", match: ["crates/klav-cli", "crates/klav-proxy", "crates/klav-forward"] },
    bridges: { label: "Bridges & SDK", match: ["crates/klav-ffi", "crates/klav-wasm", "crates/klav-sdk", "crates/klav-touchid", "packages/sdk"] },
    apps: { label: "Apps", match: ["apps/*"] },
  },
  flows: {
    // One flow per layer so Key Flows spans the whole polyglot stack, not only the FFI hot path.
    pin: [
      "cli-command:klav:unlock", // Rust CLI → daemon over the Unix socket
      "rpc:Request.resolve", // daemon Unix-socket RPC behind `klav run` / `klav inject`
      "http-route:GET:/v1/agents", // klav-server HTTP API
      "mcp-tool:get_totp", // MCP tool served by the Rust SDK
      "rpc:klav_wasm.generate", // TypeScript extension → Rust via wasm-bindgen
      "rpc:DaemonEngine.unlock", // Swift app → Rust via UniFFI
    ],
    maxKeyFlows: 6,
  },
  llm: { mode: "off" },
});
```

That's everything specific to Klav. The rest comes from Everdoc's generic extractors: Rust/Cargo (including Swift UniFFI and wasm-bindgen call sites) and JS/TS.

## How it regenerates

[`.github/workflows/docs.yml`](.github/workflows/docs.yml) runs at :12 and :42 past every hour, on every push to `main`, and on demand (with a `force` input):

1. **`check`** (a few seconds): `git ls-remote` resolves Klav's newest `v*.*.*` tag, the head of Klav's `main`, and Everdoc's `HEAD`. It hashes them together with this config and looks the hash up in the Actions cache. If that combination is already deployed, the run stops here and costs nothing.
2. **`build`**: runs Everdoc's GitHub Action (`uses: OmarAlex24/everdoc@main`), which builds the CLI, restores the fact cache in `.everdoc/cache` (per-file analysis keyed by git blob SHA, so unchanged files are never re-parsed), and runs `everdoc build` with `everdoc.config.ts`. It then checks both snapshots with `everdoc doctor` and uploads `dist` as the Pages artifact.
3. **`deploy`**: publishes the artifact with `actions/deploy-pages`. `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` and `GEMINI_API_KEY` are passed through only if they exist, for optional cached AI summaries (`llm: { mode: "surgical" }`).

## Run it locally

```sh
git clone --depth 1 https://github.com/OmarAlex24/everdoc .everdoc-fw
pnpm -C .everdoc-fw install --frozen-lockfile && pnpm -C .everdoc-fw build
alias everdoc="node $PWD/.everdoc-fw/packages/cli/bin/everdoc.js"
everdoc build                                  # reads ./everdoc.config.ts; base /klav-atlas/, output dist/
everdoc doctor dist/stable/snapshot.json dist/main/snapshot.json
everdoc serve --dir dist --base /klav-atlas/   # http://127.0.0.1:4321/klav-atlas/
```

## See also

- [Everdoc](https://github.com/OmarAlex24/everdoc): the engine behind this site
- [T3 Code Atlas](https://github.com/OmarAlex24/t3code-atlas): the same approach applied to a TypeScript/Effect monorepo

## License

[MIT](LICENSE) for the contents of this repository. Klav itself is licensed by its authors; see [OmarAlex24/klav](https://github.com/OmarAlex24/klav).
