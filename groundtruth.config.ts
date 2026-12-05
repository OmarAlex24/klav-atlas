import { defineConfig } from "@groundtruth/sdk";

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
