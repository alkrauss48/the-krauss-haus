# The Bar, On The Website

**Integration guide for `the-krauss-haus` against the `ask-eddie` API.**

This document is written to be dropped into the `the-krauss-haus` repository and handed
to whoever (or whatever) builds the chat UI there. It is two things at once:

1. **A contract.** Exactly what the API accepts, exactly what it sends back, and the
   handful of behaviours that look like bugs but are deliberate.
2. **A UX specification.** What the chat should feel like — how a guest starts one, how
   they always know who they are talking to, how they are never left wondering whether
   anything is happening, and what happens on screen when Sasha picks up the phone and
   calls Eddie.

Everything in Part 1 is verified against the API source. Everything in Part 2 is a
proposal — opinionated, but yours to move around.

---

## Table of contents

- [Part 0 — The short version](#part-0--the-short-version)
- [Part 1 — The API contract](#part-1--the-api-contract)
  - [Prerequisites on the API side](#prerequisites-on-the-api-side)
  - [Environment variables](#environment-variables)
  - [Authentication](#authentication)
  - [`GET /api/bartenders`](#get-apibartenders)
  - [`POST /api/ask`](#post-apiask)
  - [The SSE event contract](#the-sse-event-contract)
  - [Conversations (tabs)](#conversations-tabs)
  - [Failure modes](#failure-modes)
  - [Rate limiting — read this one](#rate-limiting--read-this-one)
  - [`POST /api/search`](#post-apisearch-debug-only)
  - [`POST /api/house/refresh`](#post-apihouserefresh-server-only-on-boot)
- [Part 2 — Client architecture](#part-2--client-architecture)
  - [Why there must be a server proxy](#why-there-must-be-a-server-proxy)
  - [The proxy route](#the-proxy-route)
  - [Reading SSE over `fetch`](#reading-sse-over-fetch)
  - [The conversation store](#the-conversation-store)
  - [Refreshing Sasha's menus on boot](#refreshing-sashas-menus-on-boot)
- [Part 3 — The experience](#part-3--the-experience)
  - [The way in](#the-way-in-subtle-on-purpose)
  - [The panel](#the-panel)
  - [Who's pouring](#whos-pouring)
  - [Never wonder: the status line](#never-wonder-the-status-line)
  - [Tool labels, and what to do with them](#tool-labels-and-what-to-do-with-them)
  - [The consult: the set piece](#the-consult-the-set-piece)
  - [Rendering an answer](#rendering-an-answer)
  - [Errors, limits and dead ends](#errors-limits-and-dead-ends)
  - [Persistence, privacy and fresh tabs](#persistence-privacy-and-fresh-tabs)
  - [Accessibility, motion and mobile](#accessibility-motion-and-mobile)
- [Part 4 — File plan, tests, runbook](#part-4--file-plan-tests-runbook)
- [Part 5 — Decisions left to you](#part-5--decisions-left-to-you)
- [Part 6 — For `ask-eddie`: cocktail collections](#part-6--for-ask-eddie-cocktail-collections)
  - [What a collection is](#what-a-collection-is)
  - [The export changed, and the checksum with it](#the-export-changed-and-the-checksum-with-it)
  - [`collections.json`](#collectionsjson)
  - [Ship the API first](#ship-the-api-first)
  - [The changes, file by file](#the-changes-file-by-file)
  - [What Sasha should do with them](#what-sasha-should-do-with-them)
  - [Done when](#done-when)
- [Part 7 — For `ask-eddie`: alcohol content and volume](#part-7--for-ask-eddie-alcohol-content-and-volume)
  - [What changed in the export](#what-changed-in-the-export)
  - [The changes, file by file](#the-changes-file-by-file-1)
  - [What Sasha should do with them](#what-sasha-should-do-with-them-1)
  - [Done when](#done-when-1)

---

## Part 0 — The short version

- The API is a Laravel app running locally at **`http://localhost:9000`**.
- Four endpoints, all behind a shared secret in an **`X-Bar-Key`** header:
  `GET /api/bartenders`, `POST /api/ask`, `POST /api/search` (debug only), and
  `POST /api/house/refresh`, which the SvelteKit server calls **once as it boots** so a
  redeploy of the site also refreshes what Sasha knows about it.
- `POST /api/ask` answers with **Server-Sent Events**. Nine event types, listed below.
  There are no other event types, ever.
- There are two bartenders: **`sasha`** (the house bartender, grounded in the Krauss
  Haus's own menus — **this is the default**) and **`eddie`** (a 1930s uptown bartender,
  grounded in a shelf of public-domain manuals).
- They can **call each other over** mid-answer. When they do, you get a `tool` frame
  (`"calling Eddie over"`), then the consult **live**: a `consult_open` frame with the
  question one bartender put to the other, `consult_tool` frames as the other reaches for
  their own tools, `consult_text` deltas as they reply, and finally a `consult` frame
  carrying their finished prose. This is the thing worth building a small animation for.
- **The API key must never reach the browser.** It buys model inference and costs real
  money. It lives on the SvelteKit Node server; the browser talks to a same-origin proxy
  route that adds the header.

---

## Part 1 — The API contract

### Prerequisites on the API side

Before anything below works, the `ask-eddie` `.env` needs a key list. **It is currently
unset, which means the door is closed to everybody** — `VerifyBarKey` fails closed on an
empty list, by design, so a deployment that forgot the variable is a door nobody can open
rather than one standing wide.

```dotenv
# ask-eddie/.env
BAR_API_KEYS=some-long-random-string
BAR_API_RATE_LIMIT=60      # see "Rate limiting" below — the default of 12 is too low
                           # for a shared proxy key
PHP_CLI_SERVER_WORKERS=4   # see the warning below — do not skip this locally
```

> **Local concurrency warning.** The dev container runs `php artisan serve`, which is
> **single-threaded by default**. A streamed answer holds that one worker for its entire
> duration — thirty seconds or more with a consult — and every other request to the API
> queues behind it, including your own second browser tab. Set
> `PHP_CLI_SERVER_WORKERS=4` (it is commented out in `.env.example`) and restart, or you
> will spend an afternoon debugging "streaming is broken" that is really "the server is
> busy". Production behind php-fpm or Octane does not have this problem.

`BAR_API_KEYS` is comma-separated and is a **list** so a key can be rotated without
downtime: add the new one, move the site over, remove the old one.

```bash
# generate one
php -r 'echo bin2hex(random_bytes(24)), PHP_EOL;'
```

Bring the API up with `./vendor/bin/sail up -d` (or `composer run dev`) in the `ask-eddie`
checkout, and confirm with:

```bash
curl -s http://localhost:9000/up            # health, no key needed
curl -s http://localhost:9000/api/bartenders -H 'X-Bar-Key: some-long-random-string'
```

### Environment variables

Add to `the-krauss-haus`:

```dotenv
# .env  (server-side only — no PUBLIC_ prefix, ever)
BAR_API_URL=http://localhost:9000
BAR_API_KEY=some-long-random-string

# optional, with the defaults the client should assume
BAR_REQUEST_TIMEOUT_MS=120000   # an answer with two tool calls and a consult is slow
BAR_CLIENT_RATE_PER_MIN=8       # per-visitor cap enforced in the proxy (see below)
```

Read them with `$env/dynamic/private` rather than `$env/static/private`: the production
image is built once and configured at runtime, and dynamic env avoids baking a key into
the bundle at build time.

**Never** prefix these `PUBLIC_`. If `BAR_API_KEY` reaches a browser bundle it is public,
and anyone who reads it can spend the AI budget.

In production the same two variables point at wherever the API is deployed. Nothing else
about the client changes.

### Authentication

Every `/api/*` route requires:

```
X-Bar-Key: <one of the keys in BAR_API_KEYS>
```

A missing key, a wrong key, an empty key and "the server has no keys configured" all
produce the **identical** response, deliberately — a caller learns nothing about which
failure they hit:

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json

{"message":"Sorry, friend — the door's locked, and that's not the key."}
```

A 401 from the upstream API is a **configuration problem on your side**, never something
a guest did. Do not surface that sentence to a guest; log it and show the generic "the
bar's not answering" state from Part 3.

### `GET /api/bartenders`

The roster. Free, no throttle, asks no model. Call it to build the bartender picker
rather than hard-coding names, so a third bartender hired in `config/bar.php` shows up
without a deploy here.

```http
GET /api/bartenders
X-Bar-Key: …
```

```json
{
  "bartenders": [
    {
      "key": "eddie",
      "name": "Eddie",
      "blurb": "a 1930s uptown bartender, grounded in a shelf of public-domain manuals"
    },
    {
      "key": "sasha",
      "name": "Sasha",
      "blurb": "the house bartender, grounded in the Krauss Haus's own menus"
    }
  ]
}
```

Three fields, and only three — the underlying registry also holds agent classes,
retriever classes, providers and model names, and those are deliberately not published.

**Order is registry order (`eddie` first) and is not a UI ordering.** Sasha is the
default and should be presented first; sort client-side.

Cache this in a `+layout.server.ts` load or a module-level memo with a short TTL. If the
call fails, fall back to a hard-coded pair rather than showing an empty picker — the
roster is a convenience, not a dependency.

### `POST /api/ask`

```http
POST /api/ask
X-Bar-Key: …
Content-Type: application/json
Accept: text/event-stream

{
  "question": "what's bright and gin-forward, but not a Martini?",
  "bartender": "sasha",
  "conversation_id": "0199a3…"      // optional; omit or null to start fresh
}
```

| field | rules |
| --- | --- |
| `question` | required, string, **max 2000 characters**, must not be blank/whitespace |
| `bartender` | required, must be `"sasha"` or `"eddie"` (validated against the live roster) |
| `conversation_id` | optional, nullable string. Anything the server does not recognise is silently treated as "no id" |

A request that fails validation is answered as **ordinary JSON with a 422**, not as a
stream — the stream starts only once there is an answer coming, and nothing is billed:

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/json

{"message":"The question field is required.","errors":{"question":["The question field is required."]}}
```

A successful call answers **200** with `Content-Type: text/event-stream` and
`Cache-Control: no-cache`, and streams frames until `done`.

> **Enforce the 2000-character limit in the UI** with a `maxlength` and a counter that
> appears in the last 200 characters. A 422 for a too-long question is a bad guest
> experience for something the textarea could have prevented.

### The SSE event contract

Nine event types. **This list is the whole protocol** — the API source states plainly that
a tenth invented anywhere would be a frame the site was never told to expect. Parse
unknown events defensively (ignore them) but do not design for them.

Wire format is standard SSE, one event per frame, `data` always a single-line JSON
object, frames separated by a blank line:

```
event: meta
data: {"conversation_id":"0199a3c0-1f2e-7a4b-9c6d-2b1f8e0a5d33"}

event: text
data: {"delta":"That one's "}

```

| event | payload | when |
| --- | --- | --- |
| `meta` | `{"conversation_id": string}` | **always the first frame.** The id to send back on a follow-up |
| `text` | `{"delta": string}` | one piece of the answer, as the model produces it |
| `tool` | `{"label": string}` | an in-character note that a tool has *started* |
| `consult_open` | `{"bartender": string, "question": string}` | a consult has started; the question put to `bartender` |
| `consult_tool` | `{"bartender": string, "label": string}` | the consulted bartender reached for one of their own tools |
| `consult_text` | `{"bartender": string, "delta": string}` | one piece of the consulted bartender's reply, as it is written |
| `consult` | `{"bartender": string, "answer": string}` | the other bartender's finished reply, attributed. **Authoritative** |
| `error` | `{"message": string}` | the answer failed; a sentence naming the bartender |
| `done` | `{}` | **always the last frame**, whether the answer succeeded or failed |

Guarantees you can build on:

- **`meta` is first, always** — including when the answer fails half a sentence in. Store
  the conversation id the moment it arrives, not at the end.
- **`done` is last, always, unconditionally.** You have exactly one thing to wait for; a
  closed socket without `done` is an abnormal termination, not a normal ending.
- **Text deltas are already trimmed at the front** and multi-step answers are separated
  by a literal `"\n\n"` delta. Concatenate deltas verbatim; do not trim or collapse
  whitespace as you go.
- **A `tool` frame has no matching "tool finished" frame.** The tool is done when the
  *next* frame of any kind arrives. Your status line should be replaced, not cleared by a
  timer.
- **`error` is the only status code a stream has.** A 200 is already on the wire by the
  time anything can fail, so a provider failure arrives as an `error` frame on a
  successful response, followed by `done`.
- **The `error` message is guest-safe copy** ("Eddie could not answer that one, friend.")
  and never the provider's exception, host, model or key. The real exception goes to the
  API's log. You may render this message as-is.
- **In every `consult_*` frame and in `consult`, `bartender` is whoever is *answering*.**
  The asker is the bartender you sent the question to.
- **`consult` always closes a consult, and its `answer` wins.** After a live consult it is
  normally the `consult_text` deltas joined; replace the streamed text with it rather than
  appending. It differs only when the other bar went dead half way ("The line to the
  house bar is dead tonight…"). A **refused** consult (the limit was spent) never sends
  `consult_open` or `consult_text`: you get a `consult` frame alone, so render one that
  arrives with no open consult as a finished quote.
- **The `consult_*` frames are additive.** A client that ignores them still works: it
  shows the quote when `consult` arrives, as before.
- **Retrieval payloads never reach the wire.** The API filters tool *results* out of the
  stream on purpose; the consult is the single, deliberate exception, because it is prose
  written for a human. Do not go looking for citations as structured data — Eddie speaks
  his citations inside the text ("that's out of the Savoy, 1930, page 42").

Expected frame sequences:

```
happy path, no tools:
  meta → text × n → done

Eddie looking something up:
  meta → tool("reaching for the books") → text × n → done

Sasha calling Eddie, mid-answer:
  meta
  → tool("checking the house pages")
  → text × n            ("Let me see what Eddie's books say…")
  → tool("calling Eddie over")
  → consult_open(bartender: "Eddie", question: "Where does the Sazerac come from?")
  → consult_tool(bartender: "Eddie", label: "reaching for the books")
  → consult_text × n    (Eddie's reply, as he writes it)
  → consult(bartender: "Eddie", answer: "…")   (the finished reply)
  → text × n            (Sasha picking it back up, attributing him)
  → done

a failure:
  meta → error → done
```

Up to **two consults per answer** (`BAR_CONSULT_LIMIT`, default 2), and a consult can
never nest — the guard is server-side and absolute.

### Conversations (tabs)

- The server issues the id. **A caller cannot name their own conversation.** The id is an
  opaque UUID and is the *only* thing that gets a caller back into their conversation —
  there is no other lock on it.
- Send it back in `conversation_id` on the next question to continue. Memory is about
  12 stored messages (six exchanges), and the tab goes cold after **120 minutes** of
  quiet (`BAR_TAB_IDLE`).
- **Tabs are per bartender and never shared.** An id issued while talking to Eddie cannot
  be replayed against Sasha. Keep two ids client-side, one per bartender key.
- **Reuse never errors.** An id that does not exist, one issued for the other bartender,
  and one that has gone cold all produce exactly the same thing: a brand-new conversation
  with a fresh id in the `meta` frame, and no error frame anywhere. This is deliberate —
  an error would confirm that somebody else's conversation exists.

  **The practical consequence for the UI:** always overwrite your stored id with whatever
  the latest `meta` frame said. If the id changes when you did not expect it to, the
  server has quietly started a new conversation and the bartender no longer remembers the
  earlier exchange. You may (see Part 3) mark that in the transcript with a quiet divider
  — *"fresh tab"* — rather than letting a guest wonder why they were forgotten.

### Failure modes

| what happened | how it arrives | what the guest should see |
| --- | --- | --- |
| Bad/missing key | `401` JSON, before the stream | Generic "the bar's not answering right now" + retry. Log loudly; this is a config bug |
| Question empty, too long, bad bartender | `422` JSON, before the stream | Inline form validation. Prevent it in the textarea instead |
| Over the per-minute cap | `429` JSON with `Retry-After` | "One at a time, friend" copy + a countdown from `Retry-After` |
| Provider/model failed or timed out mid-answer | `error` frame then `done`, on a 200 — possibly **after** some `text` frames | Keep any partial text; put the frame's own sentence under it in the bartender's bubble, with a "try again" affordance |
| Answer hit the output-token cap | a normal `done`, no `error` — the text simply stops | Nothing to do: indistinguishable from a finished answer by design. The cap is a backstop the API logs, not a state the UI has |
| Upstream API down / connection refused | `fetch` rejects in the proxy | Same generic "not answering" state |
| Guest navigated away / hit stop | you abort the reader | Stop cleanly; keep the partial text, mark it "cut short" |
| Stream ended without `done` | reader closes, no `done` seen | Treat as an error. Never leave the UI in a "thinking" state |

### Rate limiting — read this one

`POST /api/ask` and `POST /api/search` share one throttle bucket, and **the bucket is
keyed on the `X-Bar-Key` header**. Your proxy sends the same key for every visitor, which
means:

> **Every visitor to thekrausshaus.com shares a single per-minute allowance.**

With the default `BAR_API_RATE_LIMIT=12`, thirteen questions in a minute across the whole
site returns 429 to the thirteenth guest. Two things to do about it, and do both:

1. **Raise it on the API.** `BAR_API_RATE_LIMIT=60` or higher, sized to what you are
   willing to spend per minute at the provider. This is a frequency cap, not a budget.
2. **Add a per-visitor cap in the proxy**, keyed on `getClientAddress()`, so one visitor
   cannot eat the shared allowance. A small in-memory token bucket is enough for a
   single-instance Node deployment; there is a sketch below.

A 429 from upstream carries `Retry-After` (seconds) and `X-RateLimit-Limit` /
`X-RateLimit-Remaining`. Pass `Retry-After` through to the browser so the UI can count
down instead of guessing.

### `POST /api/search` (debug only)

Same auth, same throttle bucket, same 2000-character cap. Returns the raw retrieval
passages with no model involved.

```json
{ "passages": [ { /* eight-key passage payloads */ } ] }
```

**It answers `404` whenever `APP_DEBUG` is false**, so it does not exist in production.
Useful for tuning retrieval from a terminal; **do not build UI on it.**

### `POST /api/house/refresh` (server only, on boot)

Sasha answers from the API's own copy of the site's menus, cocktails and flights. That
copy is pulled from the live site's committed export (`/data/manifest.json` plus the
datasets beside it) by `php artisan house:refresh`: fetch, import, verify, embed. This
endpoint runs that command, so **the site tells the API when it has changed** rather than
anyone remembering to run it after a deploy.

Call it from the SvelteKit **server** as it starts. It never comes from a browser, and it
uses the same `X-Bar-Key` as everything else.

```http
POST /api/house/refresh
X-Bar-Key: <key>
Content-Type: application/json
Accept: application/json

{"checksum": "e0d2b9faa3984632a35c7c18f1d053773eb9fe39d34de512943b6a210f7130b2"}
```

| field | type | notes |
| --- | --- | --- |
| `checksum` | 64-char lowercase hex, optional | the `checksum` from **this build's** `static/data/manifest.json` — send it |

**Response, immediately:**

```http
HTTP/1.1 202 Accepted
Content-Type: application/json

{"message":"Refreshing the house catalog."}
```

The work happens **after** the response is sent. 202 means "a refresh is running". You
get no completion callback, and nothing on this response depends on how the refresh
goes. A failed refresh is logged on the API side and leaves the previous catalog in place.

**Why send the checksum.** The site calls this while it is booting, and during a rollout
the public URL can still reach the **old** pod. A refresh run right away would download
the export being replaced. With a checksum, the API polls `/data/manifest.json` (every
15 seconds, for up to 5 minutes) until the site serves that checksum, and only then
refreshes. If the checksum never appears, it refreshes from whatever the site serves by
then. At worst that run changes nothing. If another deploy has superseded this one, the
API picks up the newer export instead. Without a checksum it refreshes straight away.

**Behaviours worth knowing:**

- **Calling it twice is safe.** At most one refresh runs at a time. A call that arrives
  while one is in flight still gets `202`, and the refresh already running absorbs it.
  Several replicas booting together, or a crash-looping pod, cost nothing extra.
- **A refresh against an unchanged site does nothing.** Every step is idempotent.
  If the checksum matches what the API already has, nothing is downloaded, written or
  embedded. Calling it on every boot is cheap. Re-embedding only happens when content
  actually changed (minutes when it does).
- **Not throttled**, and not on the `/api/ask` rate-limit bucket. It never spends the
  guests' allowance.
- **No model is called.** Embedding runs on the API's own TEI server and costs nothing
  per call.

| status | when | what to do |
| --- | --- | --- |
| `202` | accepted | nothing; you're done |
| `401` | missing/wrong key, or the API has no keys configured | configuration problem: log it, don't retry |
| `422` | `checksum` present but not 64 lowercase hex chars | a bug in how you read the manifest: log it, don't retry |
| `5xx` / network error | the API is down or mid-deploy itself | retry with backoff (the sketch below does) |

---

## Part 2 — Client architecture

```
browser                      SvelteKit node server              ask-eddie (Laravel)
───────                      ─────────────────────              ───────────────────
BarPanel.svelte
  fetch POST /api/bar/ask ──▶ +server.ts
  (same origin, no key)         • per-IP token bucket
                                • adds X-Bar-Key            ──▶ POST /api/ask
                                • streams body straight          (SSE, 200)
  ◀── text/event-stream ──────    through, unbuffered       ◀──
  parse frames → store
```

### Why there must be a server proxy

The key spends money. Anything the browser can read, a visitor can read. `the-krauss-haus`
already runs on `@sveltejs/adapter-node`, so it has a real server to keep the secret in —
this costs one route file.

The proxy also gives you three things worth having: a per-visitor rate limit, one place
to log failures, and the freedom to move the API's address without touching the client.

### The proxy route

`src/routes/api/bar/ask/+server.ts`:

```ts
import { env } from '$env/dynamic/private';
import { json, type RequestHandler } from '@sveltejs/kit';

const MAX_QUESTION = 2000;

/** Per-visitor cap. In-memory is fine for a single node process. */
const buckets = new Map<string, number[]>();
const PER_MIN = Number(env.BAR_CLIENT_RATE_PER_MIN ?? 8);

function allowed(ip: string): boolean {
	const now = Date.now();
	const recent = (buckets.get(ip) ?? []).filter((t) => now - t < 60_000);
	recent.push(now);
	buckets.set(ip, recent);
	if (buckets.size > 5_000) buckets.clear(); // crude, but this is a home bar
	return recent.length <= PER_MIN;
}

export const POST: RequestHandler = async ({ request, getClientAddress }) => {
	if (!env.BAR_API_URL || !env.BAR_API_KEY) {
		console.error('[bar] BAR_API_URL / BAR_API_KEY are not configured');
		return json({ message: 'closed' }, { status: 503 });
	}

	if (!allowed(getClientAddress())) {
		return json({ message: 'slow down' }, { status: 429, headers: { 'Retry-After': '20' } });
	}

	const body = await request.json().catch(() => null);
	const question = typeof body?.question === 'string' ? body.question.trim() : '';
	const bartender = body?.bartender === 'eddie' ? 'eddie' : 'sasha';
	const conversationId = typeof body?.conversation_id === 'string' ? body.conversation_id : null;

	if (question === '' || question.length > MAX_QUESTION) {
		return json({ message: 'bad question' }, { status: 422 });
	}

	const upstream = await fetch(`${env.BAR_API_URL}/api/ask`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			Accept: 'text/event-stream',
			'X-Bar-Key': env.BAR_API_KEY
		},
		body: JSON.stringify({ question, bartender, conversation_id: conversationId }),
		signal: AbortSignal.timeout(Number(env.BAR_REQUEST_TIMEOUT_MS ?? 120_000))
	}).catch((error: unknown) => {
		console.error('[bar] upstream unreachable', error);
		return null;
	});

	if (!upstream) return json({ message: 'no answer' }, { status: 502 });

	if (!upstream.ok || !upstream.body) {
		// 401 here means OUR key is wrong — never a guest's fault. Log it, and hand the
		// browser a shape it can render without leaking the upstream sentence.
		console.error('[bar] upstream refused', upstream.status);
		const status = upstream.status === 429 ? 429 : 502;
		return json({ message: status === 429 ? 'slow down' : 'no answer' }, {
			status,
			headers: upstream.headers.has('retry-after')
				? { 'Retry-After': upstream.headers.get('retry-after')! }
				: {}
		});
	}

	return new Response(upstream.body, {
		headers: {
			'Content-Type': 'text/event-stream',
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			// Belt and braces if nginx or any proxy ever sits in front of the node server.
			'X-Accel-Buffering': 'no'
		}
	});
};
```

**Streaming gotchas, all of them real:**

- Return `upstream.body` directly. Do not `await upstream.text()` anywhere in the path —
  that buffers the whole answer and turns a live stream into a thirty-second blank screen.
- If a reverse proxy fronts the Node server in production, it must have
  `proxy_buffering off;` and a read timeout above your longest answer
  (`proxy_read_timeout 300s;`). The `X-Accel-Buffering: no` header above handles nginx
  specifically. *(The `docker/nginx.conf` in this repo serves a static root and appears
  to predate `adapter-node` — worth confirming what actually fronts production before
  shipping.)*
- Do not add compression to this route. Gzip with buffering defeats streaming.
- `AbortSignal.timeout()` above bounds the **whole** exchange, not just the time to first
  byte — it will cut a stream that is still producing text at the deadline. 120 seconds is
  generous for an answer with two tool calls and a consult, but if you ever see answers
  truncating at exactly the timeout, that is why.
- The API's own timeout (`BAR_ANSWER_TIMEOUT`, 60s) is **per provider call**, not per
  answer — one answer is several calls, so the server will happily run past 120 seconds
  in the worst case. Your `AbortSignal.timeout()` is therefore the real wall clock on
  what a guest waits for; when it fires, the stream ends without `done`, which the
  failure table already treats as an error. Raising the API's timeout does not change
  what a guest sees — raising this one does.

### Reading SSE over `fetch`

`EventSource` cannot be used: it is GET-only and cannot set headers. Parse the stream by
hand — the format is simple and the API never sends multi-line `data`, but the parser
below is tolerant anyway.

`src/lib/bar/stream.ts`:

```ts
export type BarEvent =
	| { type: 'meta'; conversationId: string }
	| { type: 'text'; delta: string }
	| { type: 'tool'; label: string }
	| { type: 'consult_open'; bartender: string; question: string }
	| { type: 'consult_tool'; bartender: string; label: string }
	| { type: 'consult_text'; bartender: string; delta: string }
	| { type: 'consult'; bartender: string; answer: string }
	| { type: 'error'; message: string }
	| { type: 'done' };

/** Yields one BarEvent per SSE frame, in order, as they arrive. */
export async function* readBarStream(body: ReadableStream<Uint8Array>): AsyncGenerator<BarEvent> {
	const reader = body.pipeThrough(new TextDecoderStream()).getReader();
	let buffer = '';

	try {
		for (;;) {
			const { value, done } = await reader.read();
			if (done) break;

			buffer += value;

			let split: number;
			while ((split = buffer.indexOf('\n\n')) !== -1) {
				const frame = buffer.slice(0, split);
				buffer = buffer.slice(split + 2);

				const parsed = parseFrame(frame);
				if (parsed) yield parsed;
			}
		}
	} finally {
		reader.releaseLock();
	}
}

function parseFrame(frame: string): BarEvent | null {
	let event = '';
	const data: string[] = [];

	for (const line of frame.split('\n')) {
		if (line.startsWith('event:')) event = line.slice(6).trim();
		else if (line.startsWith('data:')) data.push(line.slice(5).trimStart());
	}

	if (event === '') return null;

	let payload: Record<string, unknown> = {};
	try {
		payload = data.length > 0 ? JSON.parse(data.join('\n')) : {};
	} catch {
		return null;
	}

	switch (event) {
		case 'meta':
			return { type: 'meta', conversationId: String(payload.conversation_id ?? '') };
		case 'text':
			return { type: 'text', delta: String(payload.delta ?? '') };
		case 'tool':
			return { type: 'tool', label: String(payload.label ?? '') };
		case 'consult_open':
			return {
				type: 'consult_open',
				bartender: String(payload.bartender ?? ''),
				question: String(payload.question ?? '')
			};
		case 'consult_tool':
			return {
				type: 'consult_tool',
				bartender: String(payload.bartender ?? ''),
				label: String(payload.label ?? '')
			};
		case 'consult_text':
			return {
				type: 'consult_text',
				bartender: String(payload.bartender ?? ''),
				delta: String(payload.delta ?? '')
			};
		case 'consult':
			return {
				type: 'consult',
				bartender: String(payload.bartender ?? ''),
				answer: String(payload.answer ?? '')
			};
		case 'error':
			return { type: 'error', message: String(payload.message ?? '') };
		case 'done':
			return { type: 'done' };
		default:
			return null; // a frame type we were never told to expect
	}
}
```

### The conversation store

Svelte 5 runes, in a `.svelte.ts` module so the state is reactive outside a component.
This is a working sketch, not gospel — the shape matters more than the lines.

`src/lib/bar/bar.svelte.ts`:

```ts
import { browser } from '$app/environment';
import { readBarStream, type BarEvent } from './stream';

export type BartenderKey = 'sasha' | 'eddie';

export type Consult = {
	id: string;
	bartender: string;
	/** what the asking bartender put to them; absent on a refused consult */
	question?: string;
	answer: string;
	/** true while the reply is still streaming in */
	live: boolean;
	/** the consulted bartender's current tool, while they're using it */
	label?: string;
};

export type Turn = {
	id: string;
	role: 'guest' | 'bartender';
	bartender: BartenderKey;
	text: string;
	consults: Consult[];
	/** set when the answer was cut short or failed */
	note?: 'failed' | 'stopped';
};

export type Activity =
	| { kind: 'idle' }
	| { kind: 'thinking' }
	| { kind: 'tool'; label: string }
	| { kind: 'consulting'; label: string; other: BartenderKey }
	| { kind: 'overhearing'; other: string }
	| { kind: 'answering' }
	| { kind: 'error' };

const IDLE_MS = 120 * 60 * 1000; // the server's own tab window
const STORAGE = 'tkh-bar-tabs';

export class BarChat {
	open = $state(false);
	bartender = $state<BartenderKey>('sasha'); // Sasha is the default. Everywhere.
	draft = $state('');
	turns = $state<Turn[]>([]);
	activity = $state<Activity>({ kind: 'idle' });
	/** milliseconds since the current activity started; drives the escalation copy */
	waiting = $state(0);
	retryAfter = $state<number | null>(null);

	#ids: Record<BartenderKey, { id: string; at: number } | null> = { sasha: null, eddie: null };
	#abort: AbortController | null = null;
	#tick: ReturnType<typeof setInterval> | null = null;

	constructor() {
		if (browser) this.#restore();
	}

	get busy(): boolean {
		return this.activity.kind !== 'idle' && this.activity.kind !== 'error';
	}

	switchTo(next: BartenderKey) {
		if (this.busy || next === this.bartender) return;
		this.bartender = next;
		// Keep the transcript. A divider marks the handover — see Part 3.
		this.turns = [...this.turns];
	}

	async send(question: string) {
		const trimmed = question.trim();
		if (trimmed === '' || this.busy) return;

		const bartender = this.bartender;
		const answer: Turn = { id: crypto.randomUUID(), role: 'bartender', bartender, text: '', consults: [] };

		this.turns = [
			...this.turns,
			{ id: crypto.randomUUID(), role: 'guest', bartender, text: trimmed, consults: [] },
			answer
		];
		this.draft = '';
		this.#enter({ kind: 'thinking' });

		this.#abort = new AbortController();

		try {
			const response = await fetch('/api/bar/ask', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					question: trimmed,
					bartender,
					conversation_id: this.#liveId(bartender)
				}),
				signal: this.#abort.signal
			});

			if (response.status === 429) {
				this.retryAfter = Number(response.headers.get('Retry-After') ?? 20);
				answer.note = 'failed';
				answer.text = '';
				this.#enter({ kind: 'error' });
				return;
			}

			if (!response.ok || !response.body) {
				answer.note = 'failed';
				this.#enter({ kind: 'error' });
				return;
			}

			let sawDone = false;

			for await (const event of readBarStream(response.body)) {
				this.#apply(event, answer, bartender);
				if (event.type === 'done') sawDone = true;
			}

			// A closed socket with no `done` is abnormal. Never leave the UI thinking.
			if (!sawDone && answer.note === undefined) answer.note = 'failed';
		} catch (error) {
			if ((error as Error)?.name === 'AbortError') answer.note = 'stopped';
			else answer.note = 'failed';
		} finally {
			this.#abort = null;
			this.#enter({ kind: 'idle' });
		}
	}

	stop() {
		this.#abort?.abort();
	}

	freshTab() {
		this.#ids = { sasha: null, eddie: null };
		this.turns = [];
		this.#persist();
	}

	#apply(event: BarEvent, answer: Turn, bartender: BartenderKey) {
		switch (event.type) {
			case 'meta':
				this.#remember(bartender, event.conversationId);
				break;
			case 'tool': {
				const other = otherBartenderFrom(event.label);
				this.#enter(other ? { kind: 'consulting', label: event.label, other } : { kind: 'tool', label: event.label });
				break;
			}
			case 'consult_open':
				this.#openConsult(answer, {
					id: crypto.randomUUID(),
					bartender: event.bartender,
					question: event.question,
					answer: '',
					live: true
				});
				this.#enter({ kind: 'overhearing', other: event.bartender });
				break;
			case 'consult_tool': {
				const live = answer.consults.at(-1);
				if (live?.live) live.label = event.label;
				break;
			}
			case 'consult_text': {
				const live = answer.consults.at(-1);
				if (live?.live) {
					live.answer += event.delta;
					live.label = undefined;
				}
				break;
			}
			case 'consult': {
				const live = answer.consults.at(-1);
				if (live?.live) {
					// The finished answer is authoritative: replace, never append.
					live.answer = event.answer;
					live.live = false;
					live.label = undefined;
				} else {
					// A refusal: no consult_open came first.
					this.#openConsult(answer, { id: crypto.randomUUID(), ...event, live: false });
				}
				answer.consults = [...answer.consults];
				this.#enter({ kind: 'answering' });
				break;
			}
			case 'text':
				answer.text += event.delta;
				this.#enter({ kind: 'answering' });
				break;
			case 'error':
				answer.text = event.message; // already guest-safe copy
				answer.note = 'failed';
				break;
			case 'done':
				break;
		}
		this.turns = [...this.turns];
	}

	#openConsult(answer: Turn, consult: Consult) {
		answer.consults = [...answer.consults, consult];
		// Mark where the quote belongs in the flowing text.
		answer.text += `\u0000consult:${answer.consults.length - 1}\u0000`;
	}

	#enter(next: Activity) {
		this.activity = next;
		this.waiting = 0;
		if (this.#tick) clearInterval(this.#tick);
		if (next.kind === 'idle' || next.kind === 'error') return;
		const started = Date.now();
		this.#tick = setInterval(() => (this.waiting = Date.now() - started), 500);
	}

	#liveId(bartender: BartenderKey): string | null {
		const tab = this.#ids[bartender];
		if (!tab) return null;
		return Date.now() - tab.at < IDLE_MS ? tab.id : null;
	}

	#remember(bartender: BartenderKey, id: string) {
		if (id === '') return;
		this.#ids[bartender] = { id, at: Date.now() };
		this.#persist();
	}

	#persist() {
		if (!browser) return;
		try {
			sessionStorage.setItem(STORAGE, JSON.stringify(this.#ids));
		} catch {
			/* private mode, quota — the chat still works, memory just won't survive a reload */
		}
	}

	#restore() {
		try {
			const raw = sessionStorage.getItem(STORAGE);
			if (raw) this.#ids = JSON.parse(raw);
		} catch {
			/* ignore */
		}
	}
}

/** The two consult labels, matched loosely so a copy change upstream degrades gracefully. */
function otherBartenderFrom(label: string): BartenderKey | null {
	const lower = label.toLowerCase();
	if (!lower.includes('calling')) return null;
	if (lower.includes('sasha')) return 'sasha';
	if (lower.includes('eddie')) return 'eddie';
	return null;
}

export const bar = new BarChat();
```

Three notes on that sketch:

- **The `\u0000consult:n\u0000` marker** is one way to keep a consult quote positioned
  correctly inside the flowing answer. The alternative — rendering all consults in a
  footer — loses the "he said, then she picked it back up" rhythm that makes the set
  piece work. Use whatever mechanism you prefer; just keep the quote *inline and in
  order*.
- **`waiting`** exists purely to drive the escalation copy in Part 3. It is the mechanism
  behind "never let a guest wonder".
- **A new answer's `Turn` is pushed empty, immediately.** The guest's message and the
  bartender's (still blank) bubble appear in the same frame, so there is never a moment
  where the guest's question is on screen alone.

### Refreshing Sasha's menus on boot

`src/hooks.server.ts` (there isn't one yet). SvelteKit's `init` hook runs once when the
Node server starts, which covers a redeploy, a restart and a scale-up alike. Do **not**
`await` the refresh inside `init`: `init` blocks the server from taking requests until it
resolves, and the site shouldn't wait for the bar.

```ts
import { building, dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import type { ServerInit } from '@sveltejs/kit';
// Bundled at build time, so it is the checksum of the export *this* build serves.
import manifest from '../static/data/manifest.json';

const RETRY_DELAYS_MS = [5_000, 15_000, 30_000, 60_000, 120_000];

async function refreshHouse(): Promise<void> {
	if (!env.BAR_API_URL || !env.BAR_API_KEY) return;

	for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
		try {
			const res = await fetch(`${env.BAR_API_URL}/api/house/refresh`, {
				method: 'POST',
				headers: {
					'X-Bar-Key': env.BAR_API_KEY,
					'Content-Type': 'application/json',
					Accept: 'application/json'
				},
				body: JSON.stringify({ checksum: manifest.checksum }),
				signal: AbortSignal.timeout(10_000)
			});

			if (res.status === 202) return;

			// 401/422 are configuration bugs: retrying will not fix them.
			if (res.status < 500) {
				console.error(`[bar] house refresh refused: ${res.status} ${await res.text()}`);
				return;
			}
		} catch (error) {
			// The API may be redeploying too; fall through to the retry.
		}

		const delay = RETRY_DELAYS_MS[attempt];
		if (delay === undefined) break;
		await new Promise((resolve) => setTimeout(resolve, delay));
	}

	console.error('[bar] house refresh: the API never accepted the request');
}

export const init: ServerInit = () => {
	// `building` is true while prerendering, when there is no server to speak of;
	// `dev` because `npm run dev` restarts on every config change.
	if (building || dev) return;

	void refreshHouse();
};
```

Notes:

- **The checksum comes from the build, not from a request.** Import
  `static/data/manifest.json` (as above) so the value is whatever `npm run export:data`
  committed for this build. Don't fetch the site's own `/data/manifest.json` over the
  public URL: mid-rollout, that's the old pod answering, which is the very problem the
  checksum solves.
- If TypeScript complains about the JSON import, make sure `resolveJsonModule` is on (it
  is in SvelteKit's generated tsconfig).
- To trigger it by hand, from anywhere that holds the key:

  ```bash
  curl -s -X POST "$BAR_API_URL/api/house/refresh" \
    -H "X-Bar-Key: $BAR_API_KEY" -H 'Accept: application/json'
  ```

---

## Part 3 — The experience

Three rules govern everything below.

> **1. It is always obvious who is behind the bar.**
> **2. It is never unclear whether something is happening.**
> **3. When the two of them talk to each other, you can see it happen.**

### The way in (subtle, on purpose)

The site already has a top-right search button. The bar gets a **matching affordance in
the bottom-right**: a small circular button, same glass/backdrop treatment, holding a
coupe-glass or service-bell icon.

```
                                          ┌──────────────────────┐
                                          │ (page)               │
                                          │                      │
                                          │                      │
                                          │            ╭───────╮ │
                                          │            │  🍸   │ │  ← 44px, bottom-right
                                          │            ╰───────╯ │
                                          └──────────────────────┘
```

- Resting state is quiet: `opacity-70`, no badge, no pulse, no auto-open, no "Hi! 👋"
  bubble. It brightens on hover/focus.
- `aria-label="Ask the bartender"`, tooltip on hover: **"Pull up a stool"**.
- Keyboard: **`b`** when not typing in a field (matches the existing `/` convention), plus
  `Cmd/Ctrl+J`. Escape closes.
- **One gentle tell, once per session**: two seconds after first paint, a single line
  fades in beside the button — *"Sasha's behind the bar."* — and fades out after four
  seconds. Never again that session, and never at all for `prefers-reduced-motion`.
- On a cocktail detail page, the tooltip can be contextual: *"Ask Sasha about this one"*,
  and opening from there pre-fills the draft with the drink's name. Cheap, and it makes
  the feature discoverable where it is most useful.

### The panel

Desktop: a right-hand **drawer**, ~420px, full height, backdrop blur over the page.
Mobile: a **bottom sheet** at ~85vh with a drag handle.

```
┌────────────────────────────────────────────┐
│  THE BAR                              ✕    │
│  ┌──────────────┐  ┌──────────────┐        │  ← nameplates / coasters
│  │ ● SASHA      │  │   EDDIE      │        │    active one is lit
│  │ the house    │  │ uptown, 1936 │        │
│  └──────────────┘  └──────────────┘        │
├────────────────────────────────────────────┤
│                                            │
│                    ┌──────────────────────┐│
│                    │ something bright, gin ││  ← guest, right-aligned
│                    └──────────────────────┘│
│  ┌──────────────────────────────────────┐  │
│  │ SASHA                                │  │  ← bartender, left-aligned,
│  │ Bright and gin-forward — the Bees…   │  │    their accent colour
│  └──────────────────────────────────────┘  │
│                                            │
│  ┌────────────────────────────────────────┐│
│  │ 📖  reaching for the books             ││  ← the status line: ALWAYS present
│  └────────────────────────────────────────┘│    while anything is happening
├────────────────────────────────────────────┤
│  ┌──────────────────────────────┐  ┌────┐  │
│  │ Ask Sasha…                   │  │ ▲  │  │
│  └──────────────────────────────┘  └────┘  │
│  Sasha's listening.              1847/2000 │
└────────────────────────────────────────────┘
```

- The header is a **bar top**: warm wood/brass texture, low contrast, not a chrome
  toolbar.
- The composer's placeholder always names the current bartender: `Ask Sasha…` /
  `Ask Eddie…`. It is one more place the answer to "who am I talking to" is free.
- Enter sends, Shift+Enter newlines. While busy, the send button becomes a **stop**
  square — a guest can always get out.
- Autoscroll to the bottom as text streams, **unless** the guest has scrolled up; then
  show a "new answer ↓" pill instead of yanking them back.

### Who's pouring

**Sasha is the default. Always.** First open, after a fresh tab, after a reload — the
panel opens on Sasha.

Give each bartender a full identity kit and apply it in at least four places at once, so
the answer is never a single small label:

| | **Sasha** | **Eddie** |
| --- | --- | --- |
| role line | *the house bartender* | *uptown, 1936* |
| accent | warm amber / copper (`amber-600`) | deep green + brass (`emerald-900` / `amber-400`) |
| type | the site's Montserrat | a deco display face for his name only |
| bubble | light, rounded, modern | slightly warmer paper tone, squarer corners, thin gold rule |
| grounded in | the Krauss Haus's own menus | a shelf of public-domain manuals |
| avatar | coaster with a house mark | coaster with a deco monogram |

Applied to: the lit nameplate, the bubble styling, the name above every answer, the
composer placeholder, and the status line's voice. A guest who glances at any one of them
knows.

**Switching.** Tapping the other nameplate switches, and it is not silent. A divider drops
into the transcript:

> ─── *Sasha wipes down the bar and steps away. Eddie takes over the well.* ───

Rules:
- Switching is disabled while an answer is streaming (the nameplate dims; a tooltip says
  *"one at a time"*).
- The transcript is **kept**, not cleared — the guest can still read what Sasha said.
- Conversation memory is **not** shared. The new bartender genuinely has not heard the
  earlier exchange; the divider is what makes that legible rather than surprising. If a
  guest asks a follow-up that plainly refers to the other's answer, that is fine — the
  bartenders can call each other.

### Never wonder: the status line

One persistent element, directly beneath the last message, that is **always in exactly one
known state**. It is the single most important piece of this UI.

| state | copy (Sasha) | copy (Eddie) | visual |
| --- | --- | --- | --- |
| idle, empty chat | "Sasha's behind the bar." | "Eddie's polishing a glass." | static, muted |
| idle, after an answer | "Sasha's listening." | "Eddie's all ears, friend." | static, muted |
| question sent | "Sasha's thinking it over…" | "Eddie's thinking it over…" | three dots rising like bubbles |
| tool running | *the label from the frame, verbatim* | *ditto* | per-label icon + animation |
| consulting | "Sasha's calling Eddie over…" | "Eddie's calling Sasha over…" | **the set piece — see below** |
| answering | *hidden;* a soft caret trails the text | *ditto* | — |
| stopped | "Cut short. Ask again whenever." | "Said no more of it." | static |
| failed | the `error` frame's own sentence | ditto | muted red rule |

**The escalation ladder.** A tool call can take fifteen seconds. Silence for fifteen
seconds reads as broken, so the line keeps talking — same state, evolving copy, driven by
`waiting`:

| elapsed | thinking | reaching for the books | checking the house pages |
| --- | --- | --- | --- |
| 0s | "Sasha's thinking it over…" | "reaching for the books" | "checking the house pages" |
| 8s | "…still thinking." | "…it's on the high shelf." | "…she's got the binder open." |
| 16s | "…this one's worth getting right." | "…he's got the ladder out." | "…flipping past the syrups." |
| 25s | "…a good answer takes a minute." | "…dust everywhere back here." | "…nearly there." |
| 45s | "…still going. Nobody's forgotten you." | ditto | ditto |

Write one ladder per label, in that bartender's voice, and rotate **forward only** — never
loop back to step one, which reads as a stuck spinner. The copy is the product here;
spend the twenty minutes on it.

Beyond 90 seconds with no frame at all, offer an out: *"This one's gone long. Keep
waiting, or start over?"* with a **Stop** button. Do not auto-cancel.

### Tool labels, and what to do with them

The `label` string is **server-side copy** (`config('bar.labels')` in the API). Render it
verbatim — it is already in character and already lowercase — and decorate it client-side
by matching the known strings. The current set:

| label (exact) | who runs it | icon | suggested animation |
| --- | --- | --- | --- |
| `reaching for the books` | Eddie | 📖 book | a spine slides out of a shelf and opens |
| `counting what's on the shelf` | Eddie | tally marks | four strokes and a diagonal, drawn |
| `checking the house pages` | Sasha | index card | cards shuffle, one lifts |
| `running an eye down the menus` | Sasha | menu | a scan line sweeps a menu card |
| `calling Sasha over` | Eddie → Sasha | rotary phone | **the set piece** |
| `calling Eddie over` | Sasha → Eddie | rotary phone | **the set piece** |

**Match defensively.** Keep a lookup keyed on the exact strings, and fall back to a
generic shaker icon plus the label rendered as-is for anything unrecognised. A tool added
to the API next year will arrive here as an unknown label, and the right behaviour is to
show it, not to swallow it. Detect a consult by `label.includes('calling')` plus a name,
not by exact equality.

The same label can arrive twice in one answer (Eddie searching twice). Do not queue them —
replace the line, and let the animation restart.

### The consult: the set piece

This is the moment worth over-building. Sasha, mid-answer, picks up the phone and calls a
bartender in 1936.

**The sequence you will receive:**

```
tool          { label: "calling Eddie over" }         ← the phone comes off the hook
consult_open  { bartender: "Eddie", question: "…" }   ← what Sasha asks him
consult_tool  { bartender: "Eddie", label: "reaching for the books" }
consult_text  { bartender: "Eddie", delta: "That one's " } × n   ← he answers, live
consult       { bartender: "Eddie", answer: "…" }     ← he's done; this text wins
text          …                                       ← Sasha picks it back up
```

**What it should look like:**

1. **The line opens.** The *other* bartender's nameplate in the header wakes from dim to
   lit, and an animated dotted line draws itself between the two coasters. A small rotary
   dial spins in the status line. The status reads *"Sasha's calling Eddie over…"*, and
   escalates: 6s *"…it's ringing."* · 14s *"…the line's crackly — it's 1936 over
   there."* · 24s *"…he's putting a glass down."*

   ```
   ┌────────────────────────────────────────────┐
   │  ┌──────────────┐ ·  ·  ·  ┌─────────────┐ │
   │  │ ● SASHA      │ ☎ ringing│ ○ EDDIE     │ │   both plates lit,
   │  └──────────────┘ ·  ·  ·  └─────────────┘ │   a dotted line between
   ```

2. **She asks.** On `consult_open`, show the question Sasha put to him: a small line in
   *her* voice above the card ("☎ Sasha: Where does the Sazerac come from?"). A
   `consult_tool` frame is a status inside the card ("Eddie's reaching for the books…").

3. **He answers.** The dotted line goes solid for a beat, then the consult lands as a
   **note passed across the bar** — an inset card *nested inside Sasha's answer*, indented
   with a left rule in Eddie's accent colour, not a separate message in the transcript:

   ```
   │  ┌──────────────────────────────────────┐  │
   │  │ SASHA                                │  │
   │  │ Let me get Eddie on the phone.       │  │
   │  │                                      │  │
   │  │  ┃ ☎ EDDIE SAYS — from uptown, 1936  │  │  ← Eddie's colours,
   │  │  ┃ "That one's out of the Savoy,     │  │    deco type, quoted
   │  │  ┃  1930, page 42 — gin, apricot…"   │  │
   │  │                                      │  │
   │  │ So: the house doesn't pour that one, │  │  ← Sasha, picking it
   │  │ but here's what I'd build…           │  │    back up
   │  └──────────────────────────────────────┘  │
   ```

   The card fills in from the `consult_text` deltas as he actually writes them, so there's
   no fake typing effect to add. When `consult` arrives, swap the card's text for its
   `answer`. A refused consult comes as `consult` alone, with no deltas before it; that
   card can type itself in quickly (~15ms/char, or instantly under reduced motion).

4. **The line closes.** The dotted line fades, the other nameplate dims back down, and the
   status returns to *"Sasha's taking it from here…"* while her remaining text streams.

**Details that matter:**

- The consult card must be **visibly a quotation, not the answer.** The whole architecture
  on the API side exists to keep one bartender from passing off the other's drinks as
  their own; the UI should say the same thing visually. Indentation, their colour, their
  name, quote marks.
- **A refusal arrives as a consult frame too.** If the other bartender is busy or the line
  is dead, the `answer` is prose like *"The line to the house bar is dead tonight and
  Sasha cannot be raised."* — in character, already written for a guest. You cannot
  distinguish it from a real answer, and you should not try. Render it in the same card;
  it lands beautifully as-is.
- **Two consults maximum per answer.** Two cards in one bubble is the ceiling.
- **Sound is opt-in only.** A single soft phone-ring at 20% volume is a lovely touch and
  an instant annoyance if it is on by default. Ship it muted behind a small speaker toggle
  in the panel header, remembered in `localStorage`.

### Rendering an answer

- **Plain text, escaped.** Use `{turn.text}` with `white-space: pre-wrap`. Never `@html` —
  the text comes from a language model and is the last thing that should reach `innerHTML`.
- **Double newlines are real** and mark step boundaries in a multi-step answer. `pre-wrap`
  handles them; do not collapse them.
- **Linkify URLs.** Sasha is instructed to hand guests links to the house's own pages, and
  they arrive as absolute `https://thekrausshaus.com/...` URLs. Detect them, and turn
  anything on this origin into an **internal SvelteKit navigation** (`goto(resolve(path))`)
  that also closes the panel — a guest following Sasha's recommendation should land on the
  cocktail page, not reload the site. Off-site URLs get `target="_blank" rel="noopener"`.
  Do this with a small tokenizer over the text, not a regex `@html` replacement.
- **Eddie's citations are prose**, not metadata — "that's out of the Savoy, 1930, page 42".
  There is nothing structured to style. If you want to make them shine, match a
  conservative pattern and set the book title in italics; if it does not match, leave it
  alone.
- **A streaming caret** (a thin blinking rule after the last character) is the cheapest
  possible answer to "is this still going?" while text is arriving. Keep it.

### Errors, limits and dead ends

| situation | copy | affordance |
| --- | --- | --- |
| `error` frame | the frame's own sentence, in the bartender's bubble — **under** any partial text already streamed, never replacing it | "Ask again" button that resends the same question |
| 429 from the proxy (per-visitor) | "Easy, friend — one at a time. Back in {n}s." | send disabled, live countdown from `Retry-After` |
| 429 from upstream (shared key) | same copy | same; and it should be rare once the API limit is raised |
| 502/503 (API down or unconfigured) | "The bar's not answering right now. Try again in a minute." | "Try again" |
| aborted by the guest | "Cut short." under the partial text | partial text **stays** |
| stream died without `done` | treat as `error` | "Ask again" |
| empty answer (no text frames at all) | "…Sasha's gone quiet. Ask again?" | "Ask again" |

Never show a raw status code, a stack trace, or the word "fetch". And never leave the
status line in a busy state after a failure — the `finally` in `send()` is what guarantees
that.

### Persistence, privacy and fresh tabs

- **Conversation ids belong in `sessionStorage`,** keyed per bartender. The id is the only
  lock on a conversation — anyone holding it can read that conversation's memory — so it
  should not go in the URL, or in a query string, or anywhere shareable.
- **The transcript may live in memory only.** Reopening the panel in the same page session
  keeps it; a reload starting clean is acceptable and arguably correct for a bar. If you
  do persist it, `sessionStorage` again, never `localStorage`.
- **Offer "start a fresh tab"** in the panel's overflow menu: clears the transcript and
  both ids. One click, no confirmation dialog.
- **Expire client-side at 120 minutes** to match the server's own idle window, so a stale
  id is dropped before it is sent rather than silently replaced.
- If a `meta` frame returns an id that differs from the one you sent, the server started a
  new conversation. Drop a quiet divider — *"─ fresh tab ─"* — so a guest understands why
  the bartender no longer remembers.

### Accessibility, motion and mobile

- The panel is `role="dialog" aria-modal="true" aria-label="Ask the bartender"`, with a
  focus trap and focus returned to the launcher on close — the same pattern
  `SearchModal.svelte` already implements. Reuse it.
- The transcript is an `aria-live="polite"` region. **Announce the whole answer once, when
  it completes** — do not announce every delta, which turns a screen reader into a stutter.
  The status line is its own `aria-live="polite"` region and *should* announce each state
  change; that is exactly the information a sighted guest is getting from the animation.
- The bartender picker is a radio group (`role="radiogroup"`), not two buttons — it is one
  choice with two states, and Sasha is checked by default.
- **`prefers-reduced-motion`**: no typing animation, no dotted-line draw, no bubbling dots.
  The consult card still fills in as deltas arrive (that's the data, not an animation), the status line still changes text, and the escalation
  ladder still runs. **The information survives; only the movement stops.**
- Every animation is decoration over a text state. If CSS fails to load, the chat is still
  fully legible.
- Mobile: bottom sheet, composer pinned above the keyboard (`dvh` units, not `vh`),
  nameplates shrink to a two-chip row, consult cards indent by 12px rather than 24.
- Touch targets ≥ 44px. The stop button included — it is the one a frustrated guest reaches
  for.

---

## Part 4 — File plan, tests, runbook

### Suggested files

```
src/hooks.server.ts                      init: POST /api/house/refresh on boot
src/routes/api/bar/ask/+server.ts        proxy: adds the key, streams through
src/lib/bar/stream.ts                    SSE-over-fetch parser + BarEvent types
src/lib/bar/bar.svelte.ts                the BarChat runes store
src/lib/bar/bartenders.ts                identity kit: names, roles, colours, copy ladders
src/lib/bar/copy.ts                      status lines, escalation ladders, label decorations
src/lib/components/bar/BarLauncher.svelte    the bottom-right button + keyboard shortcut
src/lib/components/bar/BarPanel.svelte       drawer/sheet shell, focus trap, header
src/lib/components/bar/BartenderPlates.svelte  the two coasters + the calling animation
src/lib/components/bar/BarTranscript.svelte    turns, autoscroll, dividers
src/lib/components/bar/BarMessage.svelte       one turn: text, linkify, consult slots
src/lib/components/bar/ConsultCard.svelte      the note passed across the bar
src/lib/components/bar/BarStatusLine.svelte    the "never wonder" line + escalation
src/lib/components/bar/BarComposer.svelte      textarea, counter, send/stop
```

Mount `BarLauncher` + `BarPanel` once in `src/routes/+layout.svelte`, beside the existing
`SearchModal`.

### Tests worth writing (vitest + @testing-library/svelte, both already installed)

**Parser (`stream.ts`)** — pure, fast, and the highest-value tests here:
- frames split correctly when a chunk boundary lands **mid-frame** and **mid-JSON**
- a delta containing `\n` survives (the API escapes it inside the JSON, so it arrives as
  one frame — assert it)
- unicode passes through intact (`Curaçao`)
- an unknown event type is ignored, not thrown
- `done` with `{}` parses

**Store (`bar.svelte.ts`)** with a stubbed `fetch` returning a canned `ReadableStream`:
- `meta` → the id is stored per bartender and sent on the next question
- an id belonging to Eddie is never sent while asking Sasha
- a stream that ends without `done` leaves `activity.kind === 'idle'` and marks the turn
  failed — **the "never stuck thinking" test**
- an `error` frame renders its sentence and still finishes cleanly
- abort keeps the partial text and marks it stopped
- two consults in one answer land in order, inline

**Components:**
- the panel opens on Sasha every time
- the bartender name is on screen in at least two places while a bartender is active
- the status line is never empty while `busy`
- switching bartenders is blocked mid-answer

### Local runbook

```bash
# terminal 1 — the API
cd ask-eddie && ./vendor/bin/sail up -d       # http://localhost:9000
curl -s localhost:9000/up

# terminal 2 — the site
cd the-krauss-haus && npm run dev             # http://localhost:5173
```

Watch the raw stream while you build, so you can see exactly what the UI has to handle:

```bash
curl -N -s http://localhost:9000/api/ask \
  -H 'X-Bar-Key: some-long-random-string' \
  -H 'Content-Type: application/json' \
  -H 'Accept: text/event-stream' \
  -d '{"question":"what did they call a Gin Fizz before this?","bartender":"sasha"}'
```

`-N` disables curl's buffering; without it you will see the whole answer arrive at once
and conclude, wrongly, that streaming is broken.

To force a consult (the set piece), ask one bartender something squarely in the other's
territory:

- to **Sasha**: *"where did the Aviation come from, and how did the old books build it?"*
- to **Eddie**: *"what would a bar pour today for someone who doesn't drink whiskey?"*

To force an error while building the failure states, point `BAR_API_URL` at a dead port.

---

## Part 5 — Decisions left to you

1. **Sound.** A soft phone-ring on a consult is the single biggest smile-per-byte in this
   document. Muted by default, or off entirely?
2. **Where the launcher lives.** Bottom-right (proposed, matches the chat convention
   guests already know) or beside the existing top-right search button (tidier, less
   discoverable).
3. **Does the transcript survive a reload?** In-memory only is simpler and reads as "a
   conversation at a bar". Persisting reads as "a chat app".
4. **Contextual entry on cocktail pages.** Pre-filling *"Tell me about the Bee's Knees"*
   from a drink page is a small amount of work and probably the feature's best on-ramp.
5. **Eddie's display face.** A deco display font for his name only is a strong, cheap
   identity cue — but it is another webfont. Worth the bytes?
6. **`BAR_API_RATE_LIMIT`.** Pick a number you are happy to pay for. 12/min (the default)
   is too low for a shared key; 60 is a reasonable start for a home bar's traffic.

---

## Part 6 — For `ask-eddie`: cocktail collections

**This part runs the other way.** Everything above was written by the API for the site.
This part is written by the site for the API. Hand it to `ask-eddie` as-is. The site has
a new kind of record, and Sasha should know about it. The export that `house:refresh`
pulls now carries an eighth dataset, and **that alone breaks `house:fetch` until the API
is updated**. Read [the export changed](#the-export-changed-and-the-checksum-with-it)
before anything else.

### What a collection is

A **collection** is a handpicked set of cocktails that belong together, published at
`/collections/<slug>` and listed at `/collections`. There are two today:

| slug | title | shape |
| --- | --- | --- |
| `old-fashioneds` | Old Fashioneds | 11 drinks in three groups, by base spirit: *Whiskey*, *Whiskey & Other Spirits*, *Other Spirits* |
| `tiki-mugs` | Tiki Mugs | 9 drinks in three groups, by season: *Year-round*, *Halloween*, *Christmas* |

A collection is either **one flat list** or **split into headed groups**. The page shows
each group as its own section under its heading. Order is authored and meaningful in both
shapes: it is the order the page shows the drinks in.

Structurally a collection is very close to what the API already calls a menu. It has a
title, a description, an ordered list of cocktail slugs and optional section headings, but
no featured list and no subtitle. It differs from a menu and a flight in what it is *for*.
A menu is what's pouring this season. A flight is a guided walk. A collection is a set:
*every drink we serve in a tiki mug*, *every Old Fashioned riff we make*.

> **Naming clash.** The API already uses "collection" for *any* curated list: the
> `house_collections` table, `HouseCollection`, `HouseCollectionKind`, `importCollections()`.
> The site's collection is one specific kind of curated list. The suggestion below adds it
> as a third `kind` beside `menu` and `path`, named `collection` because that is the site's
> URL and the word a guest uses ("the tiki mug collection"). Expect
> `HouseCollection::where('kind', 'collection')` to read a little oddly, and leave a comment
> where it does.

### The export changed, and the checksum with it

The site's exporter (`src/lib/data/export.ts`, `DATASET_NAMES`) now writes **eight**
datasets, with `collections` appended **last**:

```
cocktails, ingredients, recipes, bartenders, paths, tags, menus, collections
```

The manifest checksum is still sha256 over the raw bytes of every dataset file,
concatenated in that order. **It now covers `collections.json` too.** The manifest's
`counts` also gains a `collections` key:

```json
{
	"generated_at": "2026-10-14T16:11:28.056Z",
	"counts": {
		"cocktails": 146,
		"ingredients": 132,
		"recipes": 31,
		"bartenders": 31,
		"paths": 10,
		"tag_categories": 9,
		"tags": 49,
		"menus": 3,
		"collections": 2
	},
	"checksum": "…"
}
```

`HouseExport::DATASETS` still lists seven names, so today's API would do the following
against the new export:

| step | what happens |
| --- | --- |
| `house:fetch` | downloads seven files, hashes seven, and fails with *"The downloaded files do not reproduce the manifest checksum … Nothing was written."* |
| `RefreshHouse` | logs `house:refresh failed.` and returns. The previous catalog stays in place |
| `house:import --verify` (local bind mount) | reports *"the export's manifest records checksum … but the files on disk hash to …"* |
| `counts` check | silent. `actualCounts()` has no `collections` key, so the `null` guard skips it |

Nothing crashes and no guest sees an error. Sasha keeps answering from the last good
export. She also stops learning anything new, including new cocktails, until the API
hashes eight files.

### `collections.json`

An array, sorted by `slug` (code-unit order, as every other dataset is). One record:

```json
{
	"slug": "old-fashioneds",
	"title": "Old Fashioneds",
	"description": "Spirit, sugar, and bitters: the original cocktail, and the riffs that build on it.",
	"url": "/collections/old-fashioneds",
	"image_url": null,
	"cocktail_slugs": [
		"old-fashioned",
		"godfather",
		"toronto",
		"american-trilogy",
		"conference",
		"sazerac",
		"carajillo-old-fashioned",
		"oaxaca-old-fashioned",
		"improved-holland-gin-cocktail",
		"corn-n-oil",
		"ti-punch"
	],
	"groups": [
		{ "heading": "Whiskey", "cocktail_slugs": ["old-fashioned", "godfather", "toronto"] },
		{
			"heading": "Whiskey & Other Spirits",
			"cocktail_slugs": ["american-trilogy", "conference", "sazerac", "carajillo-old-fashioned"]
		},
		{
			"heading": "Other Spirits",
			"cocktail_slugs": ["oaxaca-old-fashioned", "improved-holland-gin-cocktail", "corn-n-oil", "ti-punch"]
		}
	]
}
```

*(The real file is tab-indented, one slug per line. It is reformatted here for reading.
The checksum is over the real bytes, never over a re-encoding.)*

| field | type | notes |
| --- | --- | --- |
| `slug` | string | lowercase kebab-case, unique among collections |
| `title` | string | never empty |
| `description` | string | never empty. One sentence of what holds the set together |
| `url` | string | site-relative, always `/collections/<slug>`. Make it absolute with `HouseUrl`, as for every other record |
| `image_url` | string \| null | absolute URL to an open-graph image, or null. Nothing the API needs |
| `cocktail_slugs` | string[] | **every** drink in the collection, in page order, **always present**, whatever the shape |
| `groups` | `{heading, cocktail_slugs}[]` \| null | null for a flat collection. Otherwise the groups in page order |

**What the site guarantees** (enforced by `src/lib/data/data-integrity.test.ts`, which
gates every commit):

- Every slug in `cocktail_slugs` and in `groups[].cocktail_slugs` exists in
  `cocktails.json`.
- A collection has at least one cocktail and never repeats one.
- When `groups` is non-null, concatenating the groups' `cocktail_slugs` in order gives
  exactly `cocktail_slugs`. Every group has a non-empty heading and at least one cocktail,
  and headings are unique within a collection.
- A cocktail **can** sit in several collections, and in a collection and on a menu.

There is **no `subtitle`** and **no featured list**. Don't invent either.

### Ship the API first

The two halves can't land atomically, so the order matters:

1. **Deploy the `ask-eddie` change first.** Until the site ships, the live export has no
   `collections.json`. Any refresh in that window fails on a 404 for it and changes
   nothing. That's the same harmless failure as above, just the other way round. Nothing
   triggers a refresh in that window unless you run one.
2. **Then merge and deploy the site** (`feat/cocktail-lists`). Its boot calls
   `POST /api/house/refresh` with the new checksum. The API waits for the site to serve
   it, then fetches eight files, imports and embeds. Nobody runs anything by hand.

If it goes the other way round, it still recovers. Once the API is deployed, run
`php artisan house:refresh` once, or restart a site pod to fire the boot refresh again.

Want the API to tolerate both shapes, so the order stops mattering? Read the dataset list
from somewhere instead of hard-coding it. The manifest doesn't carry one today; ask the
site to add a `datasets` array. That's probably not worth it for a one-time change.

### The changes, file by file

A suggestion, not a spec. It follows the shapes the API already has, and keeps a
collection in the existing `house_collections` table as a third kind. **No migration is
needed.** `house_collections.kind` and `house_chunks.source_type` are plain strings, and
`unique(kind, slug)` already keeps a collection apart from a menu or flight with the same
slug.

**`app/Services/House/HouseExport.php`**

- Append `'collections'` to `DATASETS`, **last**. The order is the checksum.
- Add a `collections()` accessor beside `menus()`.
- Add `'collections' => count($this->collections())` to `actualCounts()`, so the manifest's
  new count is actually checked.

**`app/Enums/HouseCollectionKind.php`** and **`app/Enums/HouseSourceType.php`**

- Add `case Collection = 'collection';` to both, with label `'Collection'`, and map
  `HouseCollectionKind::Collection->sourceType()` to `HouseSourceType::Collection`.
- Update the docblocks: "the two shapes of curated list" is now three.

**`app/Services/House/HouseImporter.php` — `importCollections()`**

Add a third loop after paths. A grouped collection maps onto the pivot exactly the way a
menu's sections do. `heading` becomes `section_title`:

```php
foreach ($this->export->collections() as $position => $record) {
    $collection = $this->saveCollection($report, HouseCollectionKind::Collection, $record, $position);
    $seen[] = [HouseCollectionKind::Collection->value, $collection->slug];

    // Groups carry the headings; cocktail_slugs is the same drinks, flattened. Read
    // one or the other, never both, or every grouped drink is attached twice.
    $members = $record['groups'] === null
        ? array_map(
            fn (string $slug): array => ['slug' => $slug, 'section_title' => null, 'is_featured' => false],
            $record['cocktail_slugs'] ?? [],
        )
        : array_merge(...array_map(
            fn (array $group): array => array_map(
                fn (string $slug): array => ['slug' => $slug, 'section_title' => $group['heading'], 'is_featured' => false],
                $group['cocktail_slugs'] ?? [],
            ),
            $record['groups'],
        ));

    $this->syncMembers($report, $collection, $members, $cocktails);
}
```

`saveCollection()` already reads `subtitle` with a `?? null` and `description` as given,
so it needs no change. `syncMembers()` already throws on a slug the export does not
contain. The prune at the end already keys on `kind|slug`, so a collection deleted on the
site is deleted here.

**`app/Services/House/HouseRenderer.php`**

- `renderCollection()` needs **no change**. It already groups by `pivot->section_title`
  and writes `Heading: Drink, Drink.` lines, which is the right passage for a grouped
  collection. A flat one gets a single unheaded line. The kind's `label()` lands in the
  keywords on its own.
- `membershipSentence()` **does** need a change. It decides between "menu" and "flight"
  by `label() === 'Menu'`, so a cocktail in a collection would currently read *"On the
  Tiki Mugs flight."* Make it a `match` on the kind:

  ```php
  ->map(fn (HouseCollection $collection): string => match ($collection->kind) {
      HouseCollectionKind::Menu => $collection->title,
      HouseCollectionKind::Path => $collection->title.' flight',
      HouseCollectionKind::Collection => $collection->title.' collection',
  })
  ```

  *"On the Summer Menu, Tiki Mugs collection."* is a little stiff but accurate. Phrase it
  however you like, as long as the collection's title is in the sentence. "what goes in
  a tiki mug" should reach the drinks through the dense channel and not only through the
  collection's own chunk.
- `VERSION` doesn't strictly need a bump. Every cocktail whose sentence changes is one
  that just joined a collection, so its content hash moves anyway. Bump it if you
  rephrase how menus or flights read while you're in there.

**`app/Services/Retrieval/MenuBrowser.php`**

`whereCollectionIs()` matches any kind by slug or title, so *"what's in the Old Fashioneds
collection"* already filters correctly with no code change. Two things are worth a look:

- A guest will say *"the tiki mug collection"* or *"tiki mugs"*, and the title is
  `Tiki Mugs`. Exact title and slug matching handles the second but not the first. If the
  menu tool already strips a trailing "menu" or "flight" before matching, strip
  "collection" too.
- Update the comment that says "Menus and flights share a table". There are three now.

**Tool and prompt copy**

- `app/Tools/BrowseTheMenus.php`: the `menu` parameter's description ("Only drinks on a
  particular menu or flight") should say *menu, flight or collection*, or the model won't
  think to pass a collection name.
- `app/Tools/SearchTheHouse.php`: add collections to the description and the query
  parameter's list ("a menu, a flight, a collection, …").
- `app/Agents/SashaAgent.php`: in *# The house*, "its menus and its flights" becomes "its
  menus, its flights and its collections". One sentence on what a collection *is* helps,
  because Sasha has to tell a guest the difference: *a menu is what's pouring this season,
  a flight is a walk, a collection is a set — every drink that goes in a tiki mug.*
- `app/Services/Retrieval/CocktailSummary.php`: the `$collections` docblock ("the menus
  and flights this drink is on").

**`app/Console/Commands/House/StatusCommand.php`**

Add a row beside menus and flights:

```php
['collections', (string) HouseCollection::query()->where('kind', 'collection')->count(), $this->expected($counts, 'collections')],
```

**`tests/Fixtures/House/`**

The fixture export needs a `collections.json`, and its `manifest.json` checksum
recomputed over all eight files, or `HouseFetchCommandTest` and `HouseImporterTest` fail
on the mismatch first. Include **one flat and one grouped** collection in the fixture, so
both import branches are exercised. Worth adding:

- **Importer:** a grouped collection writes pivot rows with `section_title` set to each
  heading, in order, and no duplicates. A flat one writes `section_title = null`. A
  collection naming an unknown cocktail throws. A collection removed from the export is
  pruned.
- **Renderer:** a grouped collection renders `Heading: …` lines. A cocktail in a
  collection says *collection*, not *flight*.
- **Fetch:** the checksum is taken over eight files in `DATASETS` order.
- **Browse tool:** filtering by a collection's title returns its drinks.

### What Sasha should do with them

Questions collections answer that nothing else did:

- *"What do you serve in a tiki mug?"* → the Tiki Mugs collection.
- *"Got anything spooky?"* / *"What's the Christmas tiki drink?"* → the *Halloween* and
  *Christmas* groups. The headings carry meaning: season for Tiki Mugs, base spirit for
  Old Fashioneds. They are worth saying out loud.
- *"I love an Old Fashioned. What else is like it but not whiskey?"* → the *Other Spirits*
  group: Oaxaca Old Fashioned, Improved Holland Gin Cocktail, Corn 'n Oil, Ti Punch.
  It's a negation, so it's the menu tool's job, filtered to the collection with whiskey
  ruled out.

Link the collection page the way she links everything else:
`https://thekrausshaus.com/collections/<slug>`. The site's link whitelist
(`src/lib/bar/links.ts`) already treats any `thekrausshaus.com` path as an internal
navigation, so no site change is needed for those links to work.

### Done when

- [ ] `php artisan house:fetch --from=<a build of feat/cocktail-lists>` writes nine
      files and the checksum matches.
- [ ] `php artisan house:import --verify` passes with no failures, and `house:status`
      shows 2 collections expected and 2 imported.
- [ ] `house_chunks` has a `collection` row for `old-fashioneds` and one for `tiki-mugs`,
      and `house:embed --verify` passes.
- [ ] The Nautilus's cocktail chunk mentions the Tiki Mugs collection.
- [ ] Asked *"what do you pour in a tiki mug?"*, Sasha names drinks from the collection
      and links `/collections/tiki-mugs`.
- [ ] Asked *"an Old Fashioned, but no whiskey"*, Sasha answers from the *Other Spirits*
      group.

---

## Part 7 — For `ask-eddie`: alcohol content and volume

**This part also runs site → API.** Hand it to `ask-eddie` as-is. Guests can now switch on
an estimated ABV, a shot count and a drink volume for every cocktail on the site (the
*Display* button in the nav). Sasha should be able to answer the questions that invites:
*"what's the strongest thing you make?"*, *"something light, I'm driving later"*, *"how
boozy is the Mai Tai?"*. The export now carries the same figures the site shows.

**Nothing breaks this time.** No dataset was added or renamed, so `HouseExport::DATASETS`,
the checksum order and the manifest `counts` are unchanged. The new fields are new keys
on existing records. Today's importer reads records with `?? null` and never looks at
keys it doesn't know, so it imports the new export cleanly and just ignores the new
fields. Ship the two halves in either order.

One side effect to expect: `importCocktails()` hashes the whole record, so **every
cocktail's `content_hash` changes** on the first import after the site deploys. Every
cocktail is re-synced, and once the renderer changes below land, every cocktail chunk is
re-rendered and re-embedded. That is one full house re-embed: seconds of work on the
API's TEI server.

### What changed in the export

**`ingredients.json` gains `abv`** on every record:

```json
{
	"slug": "smith-and-cross",
	"title": "Smith and Cross",
	"url": "/ingredients",
	"group": "Overproof Jamaican Rum",
	"category": "Base Spirits",
	"subcategory": "Rum",
	"type": "Alcoholic",
	"recipe_slug": null,
	"abv": 57
}
```

| field | type | notes |
| --- | --- | --- |
| `abv` | number \| null | A **percentage**: `57` is 57%, never `0.57`. `0` for every `Non-Alcoholic` ingredient. `null` means *unknown*, and only occurs on `Alcoholic` ones |

Today 80 alcoholic ingredients carry an ABV. Five are `null`, all of them bitters
(`orange-bitters`, `celery-bitters`, …), whose strength varies by brand and barely
matters at a dash. House-made ingredients take the ABV their recipe yields.

**`cocktails.json` gains `strength`**, placed between `servings` and `notes`:

```json
{
	"slug": "mai-tai",
	"…": "…",
	"servings": null,
	"strength": {
		"abv": 21,
		"shots": 1.9,
		"volume_oz": 5.3,
		"unknown_abv": [],
		"unmeasured_toppers": []
	},
	"notes": "…"
}
```

| field | type | notes |
| --- | --- | --- |
| `strength` | object \| null | One serving of the **main spec**. `null` when nothing in the build is a liquid measure. Today no cocktail is null, but handle it |
| `strength.abv` | number | Finished ABV **after dilution**, as a percentage to one decimal. `21` is 21% |
| `strength.shots` | number | Pure alcohol in one serving, counted in **1.5 oz shots of 40% liquor**, to one decimal |
| `strength.volume_oz` | number | What ends up in the glass, in US fl oz, to one decimal. Melted ice and any carbonated topper are included |
| `strength.unknown_abv` | string[] | Display names of ingredients poured in a real amount but with an unknown ABV, so **left out** of the alcohol. Usually `[]` |
| `strength.unmeasured_toppers` | string[] | Carbonated toppers with no amount (*"Soda water (to top)"*). They are left out, so `volume_oz` is a floor and `abv` a ceiling. Usually `[]` |

How the site works these out (`src/lib/utils/strength.ts`), so Sasha can explain them if
asked:

- Each measured pour contributes `amount × ingredient ABV`. Garnishes, free text other
  than water, and non-liquid amounts (*"8 mint leaves"*) are skipped.
- Shaken, stirred, blended and swizzled drinks are diluted by melted ice in proportion to
  the still (non-carbonated) mix. Built and batched drinks are diluted only when served
  over ice. Hot drinks are never diluted. Carbonated toppers are added at service, after
  dilution.
- A recipe with `servings` is divided across them, so `shots` and `volume_oz` are always
  per glass. `abv` doesn't change with servings.
- **Variations are not measured.** A variation's strength isn't in the export.

Range today: from 2.4% (Radler, 12 oz) to 46.2% (Ti Punch, 2.2 oz), across 156 drinks.
`abv` is always in `[0, 60)` with at most one decimal (`src/lib/data/exported-data.test.ts`
enforces it). **These are estimates**, good to a percent or two, and the site labels them
that way. Sasha should too.

**What is deliberately not exported:** cost. The site can now show guests a cost per
drink, but `costPerOz` is still inventory bookkeeping. `CocktailSummary` already promises
*"no cost per ounce"*. Keep that promise.

### The changes, file by file

A suggestion, not a spec, in the same shape as Part 6.

**A migration**: `add_strength_to_house_catalog`

```php
Schema::table('house_ingredients', function (Blueprint $table) {
    // A percentage, as the export writes it. Null is unknown, not zero.
    $table->decimal('abv', 4, 1)->nullable()->after('ingredient_type');
});

Schema::table('house_cocktails', function (Blueprint $table) {
    // One serving of the main spec, estimated by the site. Null when the
    // site could not measure the drink at all.
    $table->decimal('abv', 4, 1)->nullable();
    $table->decimal('shots', 4, 1)->nullable();
    $table->decimal('volume_oz', 5, 1)->nullable();
    // The caveats travel with the figures, or Sasha states a ceiling as a fact.
    $table->json('strength_caveats')->nullable();

    $table->index('abv');
});
```

Add `'abv' => 'float'` and so on to the models' `casts()`. Read the caveats as
`{unknown_abv: [...], unmeasured_toppers: [...]}`, or null when both are empty.

**`app/Services/House/HouseImporter.php`**

- `importIngredients()`: `'abv' => $record['abv'] ?? null`.
- `importCocktails()`: read `$strength = $record['strength'] ?? null` and fill `abv`,
  `shots` and `volume_oz` from it, with null when `$strength` is null. Store the two
  lists in `strength_caveats` only when either is non-empty. No other change. The content
  hash is already over the whole record, so a changed estimate re-renders the drink.

**`app/Services/House/HouseRenderer.php`**

- `renderCocktail()`: add one line after `buildSentence()`, written the way a bartender
  says it, because this text is embedded:

  ```php
  if ($cocktail->abv !== null) {
      $lines[] = $this->strengthSentence($cocktail);
  }
  ```

  It should produce *"About 21% ABV, roughly 1.9 shots, 5.3 oz in the glass."*, with
  *"at most"* in front of the ABV when there are unmeasured toppers. Add a word band too,
  so *"something light"* matches through the dense channel and not only through the
  `Alcohol Level` tag. Suggested bands: **light** under 12%, **medium** 12–24%, **strong**
  24% and up. Do **not** add the band to `cocktailKeywords()`. The site's own
  `Higher Alcohol` / `Lower Alcohol` tags are already there, and a second vocabulary
  would compete with them.
- Bump `VERSION` to 3. Every cocktail's hash moves anyway, but the rendered shape changed,
  and that is what the constant is for.

**`app/Services/Retrieval/CocktailSummary.php`**

Add a `strength` key, so the model sees the figure for every drink it is handed and does
not guess:

```php
'strength' => $this->abv === null ? null : [
    'abv' => $this->abv,          // percent, estimated
    'shots' => $this->shots,      // 1.5 oz of 40%
    'volume_oz' => $this->volumeOz,
    'caveats' => $this->caveats,  // only when non-empty
],
```

That makes **ten keys**. Update the count assertion in its test, and the class docblock
("Nine keys").

**`app/Services/Retrieval/MenuQuery.php`**, **`MenuBrowser.php`** and
**`app/Tools/BrowseTheMenus.php`**

The `alcohol_level` tag answers *"something stiff"*. It can't answer *"the strongest"*,
*"under 15%"* or *"one shot or less"*. Add:

- `max_abv` / `min_abv` (number, percent): `where('abv', '<=', …)` / `>=`. A drink with a
  null `abv` is **excluded** by either. An unmeasured drink can't be shown to be under a
  limit.
- `sort` (`"strongest"` | `"lightest"`): replaces the default `collections_count` order
  with `orderByDesc('abv')` / `orderBy('abv')`, then `title`, then `id` as today. Nulls
  last in both directions, which the site's own table does too (Postgres:
  `orderByRaw('abv desc nulls last')`).

Tool descriptions: *"max_abv — Only drinks at or under this estimated ABV, as a percent.
Use for 'something light' with a number, or 'under 15%'."* and *"sort — strongest or
lightest first, by estimated ABV. Use for 'the strongest thing you make'."* Mention in
the tool's main description that it now sorts by strength.

`MenuBrowser::interpreted()` should echo the numeric filters back, as it does for the tag
filters, so Sasha can tell a guest *"under 15%, here's what I've got"*.

**`app/Agents/SashaAgent.php`**

A short paragraph in *# The house*:

> Every drink's strength is estimated: its ABV after dilution, how many standard shots of
> alcohol it holds (1.5 oz of 40% liquor), and how much is in the glass. Say them as
> estimates, *about 21%, nearly two shots*, never as exact. If a drink has caveats, say
> it's a ceiling or that it leaves something out. Shots are the better answer to *"how
> much will this hit me?"*, because a long drink can be low ABV and still hold two shots.
> Don't make strength a selling point, and when a guest asks for something light or
> mentions driving, lead with the lightest drinks and offer a zero-proof build.

**`app/Console/Commands/House/StatusCommand.php`**

Optional. Add a row counting cocktails with a non-null `abv` against the cocktail total,
so a missed import shows up as *"0 of 156 measured"*.

**`tests/Fixtures/House/`**

Add `abv` to the fixture ingredients (one alcoholic with a number, one alcoholic `null`,
one non-alcoholic `0`) and `strength` to the fixture cocktails (one with figures, one
`null`, one with a non-empty `unmeasured_toppers`). Then recompute the fixture
manifest's checksum. Worth asserting:

- **Importer:** figures land in the columns; `strength: null` leaves all three null; an
  ingredient `abv` of `null` stays null, not `0`.
- **Renderer:** the strength sentence is present, says *"at most"* when toppers are
  unmeasured, and is absent when `abv` is null.
- **Browse tool:** `sort: strongest` orders by ABV with nulls last; `max_abv` excludes
  null-ABV drinks.
- **CocktailSummary:** ten keys, and no cost.

### What Sasha should do with them

- *"What's the strongest drink you make?"* → `sort: strongest`. Ti Punch, Monte Carlo,
  Alaska, with figures.
- *"Something light, I'm driving."* → `sort: lightest`, or `max_abv`. Radler and
  Kolaweizen sit around 2–3%. Nothing on the menu is zero-proof, so she should also offer
  a zero-proof build, which her prompt already allows.
- *"How boozy is the Mai Tai?"* → the `strength` on its summary: *about 21%, nearly two
  shots, a bit over five ounces in the glass*.
- *"Is a Mojito strong?"* → *about 21% at most* (its soda is unmeasured), *roughly
  a shot and a half*.
- *"How strong is Smith and Cross?"* → the ingredient's own `abv`, 57%. Answer it if the
  API exposes ingredients to her; otherwise skip it.

### Done when

- [ ] `php artisan house:import` against a build of `feat/ingredient-abv-and-updates`
      re-syncs every cocktail, and `house:import --verify` passes.
- [ ] `house_cocktails.abv` is non-null for all 156 drinks; `house_ingredients.abv` is
      null for exactly the five bitters and `0` for every non-alcoholic ingredient.
- [ ] The Mai Tai's chunk reads *"About 21% ABV …"*, and `house:embed --verify` passes.
- [ ] Asked *"what's the strongest thing you pour?"*, Sasha names the Ti Punch and says it
      is an estimate.
- [ ] Asked *"something under 10%"*, Sasha names only drinks the tool returned under
      `max_abv: 10`, and never quotes a cost.

---

## Appendix — everything in one place

**Endpoints** (base `http://localhost:9000`, header `X-Bar-Key`):

| method | path | returns |
| --- | --- | --- |
| `GET` | `/up` | health, no key required |
| `GET` | `/api/bartenders` | `{"bartenders":[{key,name,blurb}]}` |
| `POST` | `/api/ask` | `text/event-stream` — the six frames |
| `POST` | `/api/search` | raw passages; **404 unless `APP_DEBUG`** |
| `POST` | `/api/house/refresh` | `202 {"message"}` at once; refresh runs after. Server-only, on boot |

**Request body for `/api/ask`:** `{ question: string (≤2000, non-blank), bartender:
"sasha" | "eddie", conversation_id?: string | null }`

**Frames:** `meta{conversation_id}` → (`text{delta}` | `tool{label}` |
`consult{bartender,answer}` | `error{message}`)* → `done{}`

**Request body for `/api/house/refresh`:** `{ checksum?: string (64 lowercase hex, from
this build's static/data/manifest.json) }`

**House export datasets** (checksum order): `cocktails`, `ingredients`, `recipes`,
`bartenders`, `paths`, `tags`, `menus`, `collections`, plus `manifest.json` beside them.
Cocktails carry `strength` (`abv` %, `shots`, `volume_oz`, caveats) and ingredients carry
`abv` (%; `0` non-alcoholic, `null` unknown). No cost, ever.

**Bartender keys:** `sasha` (default), `eddie`.

**Tool labels:** `reaching for the books`, `counting what's on the shelf`, `checking the
house pages`, `running an eye down the menus`, `calling Sasha over`, `calling Eddie over`.

**Server-side limits:** 2000 chars/question · 12 requests/min/key (raise it) · 120 min tab
idle · 12 remembered messages · 2 consults per answer · 1500 output tokens per model call
(`BAR_ANSWER_MAX_TOKENS`, silent — logged, never framed) · 60s per provider call
(`BAR_ANSWER_TIMEOUT`, surfaces as an `error` frame).

**Client env:** `BAR_API_URL=http://localhost:9000`, `BAR_API_KEY=…` — **private, never
`PUBLIC_`**.
