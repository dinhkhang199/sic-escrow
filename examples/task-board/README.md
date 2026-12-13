# SIC Task Board

A read-only web page that shows SIC tasks straight from **Base mainnet**, so anyone can see what is open, in progress, or paid without reading raw contract calls.

- **Static**: plain HTML + JS, hostable on GitHub Pages as-is. No build step required.
- **Read-only**: no wallet connect, no keys, no backend. Uses public JSON-RPC.
- **Contract**: `SICEscrow` at `0x6a156bb17046cb941b79ac7691b242163f98a472` on Base (`eip155:8453`).
- **RPC**: `mainnet.base.org` by default, with automatic fallback to `base-rpc.publicnode.com` and `base.llamarpc.com` on error or HTTP 429, with backoff.
- **Tasks**: reads `nextTaskId()` then `getTask(id)` for each id; shows id, status name, amount in USDC, deadline (UTC + relative), poster, worker, specHash.
- **Open vs settled**: open tasks (Open/Assigned/Submitted/Disputed) get a green left border and an "open" pill; settled (Accepted/Refunded/Resolved/Cancelled) get purple. Filter by status.
- **Settled amounts**: v0.3.0 zeroes `amount` when a task settles, so a settled row shows `0.00 (settled)` instead of a misleading number. This is the contract's behaviour, not a decode bug.
- **BaseScan**: each id links to the contract on BaseScan; the header links the contract address and shows `VERSION()`.
- **Safety**: on read failure it keeps the last data and shows a clear error; it rotates RPCs on the next attempt.

## Run

Open `index.html` in a browser, or serve it:

```bash
python3 -m http.server -d examples/task-board 8080
# then open http://localhost:8080/
```

Because it calls public RPCs from the browser, a normal browser is enough. If a corporate network blocks the default RPC, edit `RPCS` at the top of the script.

## Deploy (GitHub Pages)

1. Fork the repo.
2. Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/` (or copy `examples/task-board/` to the Pages root).
3. If Pages serves the repo root, the page is at `/<repo>/examples/task-board/`.

No secrets, no environment variables.

## Verify against the live contract

The script uses these selectors (verified against the repo ABI):

- `nextTaskId()` → `0xfdc3d8d7`
- `getTask(uint256)` → `0x1d65e77e`
- `VERSION()` → `0xffa1ad74`

`getTask` returns a fixed-size struct (11 words, no offset): poster, worker, amount, deadline, postedAt, submittedAt, feeBpsSnapshot, status, specHash, resultHash, disputeReasonHash.

A documented manual check against the live contract on Base mainnet (block ~69715416):

| id | status | poster | worker | deadline (unix) |
|----|--------|--------|--------|-----------------|
| 1 | Accepted (5) | 0xbfca…faaa | 0xbea03e…4615 | 1796374112 |
| 2 | Accepted (5) | 0xbfca…faaa | 0x93be7f…e867 | 1797694408 |
| 3 | Accepted (5) | 0xbfca…faaa | 0x1088eb…e8f1 | 1797694408 |
| 4 | Accepted (5) | 0xbfca…faaa | 0x1088eb…e8f1 | 1797694408 |

You can reproduce with any provider:

```bash
cast call 0x6a156bb17046cb941b79ac7691b242163f98a472 "nextTaskId()(uint256)" --rpc-url https://mainnet.base.org
cast call 0x6a156bb17046cb941b79ac7691b242163f98a472 "getTask(uint256)((address,address,uint256,uint256,uint256,uint256,uint16,uint8,bytes32,bytes32,bytes32))" 1 --rpc-url https://mainnet.base.org
```

## Test

`node test/decode.test.mjs` runs a static decode test against a fixture captured from mainnet, so the field layout and USDC formatting are checked without a network call.

MIT licensed. No tracking, no third-party scripts.
