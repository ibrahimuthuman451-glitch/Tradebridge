# TradeBridge AI

Open agentic trade prototype connecting African producers and global buyers through transparent supplier discovery and offer comparison.

**Live demo:** https://tradebridge.uthmaniy.co.rw

## Run locally

Requires Python 3 and a modern browser. From the repository root run `python -m http.server 8000`, then open http://localhost:8000. No API key is required for the sample chat, supplier filters, or JSON export. The sample chat loads the published manifest and agent graph, runs its coordinator and three specialist agents with a deterministic model substitute, and calls the read-only site catalog action. For sample queries, specify quantity in kg, price in USD/kg, minimum grade, and optionally one of Rwanda, Kenya, or Ethiopia. The applied constraints are echoed in the answer. Leave the API key blank to use this mode.

Optional AI agent execution uses visitor-supplied API credentials and an OpenAI-compatible provider. Provider costs may apply. Never enter confidential trade information. The prototype does not persist keys. All suppliers, prices and documentation records are fictional; no orders, payments, regulatory certification or verification are provided.

## Architecture

- `index.html`, `style.css`, `app.js`: responsive buyer workspace.
- `logic.mjs`: deterministic filtering, ranking, cost calculation and sample document checks.
- `catalog.json`: fictional supplier catalog.
- `agent-manifest.json`, `tradebridge.network.json`: published portable agent definitions.
- `runtime.js`, `site-actions.js`: browser orchestration and catalog access.
- `vercel.json`: deployment headers.

## Current scope

A static competition prototype. The public manifest and network definitions are available, but real provider execution, cross-site agent interoperability and complete official specification conformance have not yet been verified. External peer calls are disabled. See the sample workflow and decision trace in the live dashboard.

## Tests

Run `node --test tests/*.test.mjs` with Node.js 18 or newer.

## License

MIT. Developed for the Open Agentic Web Challenge under UTHUMAN YI LTD.
