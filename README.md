# Tinfoil + Cloudflare Workers Repro

Minimal Cloudflare Worker that calls:

```js
const client = new TinfoilAI({ apiKey: process.env.TINFOIL_API_KEY });
await client.chat.completions.create({ model: "llama3-3-70b", messages: [...] });
```

…and reproduces:

```
CompileError: WebAssembly.instantiate(): Wasm code generation disallowed by embedder
```

## Prerequisites

* Node.js 20+
* Wrangler 4+

## Quick start

```bash
# 1) Install deps
npm install

# 2) (Local dev) Create a .dev.vars file with your key (optional for the repro)
#    echo 'TINFOIL_API_KEY=tk_************************************************' > .dev.vars

# Or store it as a secret (recommended for real keys):
# npx wrangler secret put TINFOIL_API_KEY

# 3a) Run in the Workers runtime locally (should trigger same error)
npx wrangler dev
# 3b) Run in the real Workers runtime using CF account (will definitely trigger error)
npx wrangler dev --remote
```

Open: [http://127.0.0.1:8787/](http://127.0.0.1:8787/)

**Expected:** HTTP 500 JSON with:

```json
{
  "ok": false,
  "name": "CompileError",
  "message": "WebAssembly.instantiate(): Wasm code generation disallowed by embedder",
  "stack": "CompileError: WebAssembly.instantiate()... at tinfoil/dist/esm/verifier.js:..."
}
```

## Notes

* For testing of real CF servers, use `--remote`; the local simulator may not enforce the Wasm restriction.
* A real API key isn’t required to trigger the error (the failure occurs during Wasm init, before any network call).
