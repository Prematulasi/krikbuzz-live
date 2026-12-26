# Architecture

```mermaid
flowchart LR
  C[Browser] -- REST --> A[Express API]
  C <-- WebSocket /ws --> H[Hub]
  S[Ball simulator, every 2.5 s] --> H
  S --> D[(MongoDB event log)]
  A --> D
  A --> L[Groq LLM]
  S --> L
  H <-. optional .-> R[(Redis pub/sub)]
```

One Node process runs the API, hub and simulator.

## Data model
One `events` collection, append-only: `{t, d}`. Types: user (bcrypt hash, role), ball (seq, innings, over, runs, wicket, totals), note (AI commentary for a seq), pred (game, innings, over, bucket, user), chat, summary, sub (push), vapid (push keys). State is rebuilt in memory at startup. Scorecard and leaderboard are calculated from balls, never stored.

## Key flows
- Reconnect: the client sends its last seq; the server sends all later balls in one synchronous loop before any new one can be broadcast.
- Predictions: only the next unstarted over is open; one per user per over.
- Grounding: for Ask, the LLM only picks a question type and code computes the numbers. Commentary with digits or a wrong run word is discarded.
- With Redis, a lock picks one instance to run the simulator; others receive events through pub/sub.

## Trade-offs
- In-memory reads are fast and simple but grow without limit.
- An event log is easy to write, but startup gets slower as it grows.
- Chat moderation uses a word list plus the LLM; if the LLM fails, only the word list applies.
- At 100,000 fans the single hub breaks first. Next: several hub instances behind a load balancer, a separate simulator, database reads with indexes, and batched fan-out.
