<img src="nodes/CrossSeed/crossSeed.svg" width="90" align="right" alt="cross-seed" />

# n8n-nodes-cross-seed

[![npm version](https://img.shields.io/npm/v/n8n-nodes-cross-seed.svg)](https://www.npmjs.com/package/n8n-nodes-cross-seed)
[![License: MIT](https://img.shields.io/npm/l/n8n-nodes-cross-seed.svg)](./LICENSE)

Community node for n8n to drive a [cross-seed](https://www.cross-seed.org/) daemon
through its HTTP API.

## Installation

In n8n: **Settings → Community Nodes → Install** and enter `n8n-nodes-cross-seed`.

## Operations

| Operation | Endpoint | Description |
|---|---|---|
| **Ping** | `GET /api/ping` | Check the daemon is running |
| **Trigger Search** | `POST /api/webhook` | Search for cross-seeds of a torrent by info hash, name, or data path |

Trigger Search options: `Include Single Episodes`, `Include Non-Videos`.

## Credentials

Create a **cross-seed API** credential:
- **Base URL** — e.g. `http://cross-seed:2468` (from another container on the same
  Docker network) or `http://<host>:2468`.
- **API Key** — get it by running `cross-seed api-key` in your cross-seed environment.

The key is sent as the `apikey` query parameter. The credential test hits `/api/ping`.

## Example

Trigger a cross-seed search whenever a torrent finishes: feed the finished torrent's
info hash into **Trigger Search** (Search By = *Info Hash*).

## Build

```bash
npm install --ignore-scripts
npm run build
```

## Usage example

Trigger a cross-seed search for an item you own:

1. Add the node after a trigger (e.g. *When clicking 'Test workflow'*).
2. Select your credential.
3. **Search** → *Search By* = Path, *Value* = `/data/Movies/Inception (2010)`.
4. Execute the node — example output:

```json
{ "ok": true }
```

## Disclaimer

This project isn't affiliated with or endorsed by the cross-seed project. cross-seed is
the property of its respective authors.
