# Krikbuzz Live

A real-time cricket match centre with AI. Live: https://krikbuzz-live-n1ny.onrender.com

## Setup
Node 20.6 or later.

    npm install
    cp .env.example .env      # fill in the values
    node --env-file=.env server.js

Without MONGODB_URI data goes to a local file. Without GROQ_API_KEY the AI features fall back to simple rules.

Tests: `npm run unit` (logic). With the server running, `npm test` (unit + API contract). Set BASE to test a deployed URL.

## Test logins
- Fan: judge@krikbuzz.test / Fan@12345 (or sign up with any email)
- Admin: set by ADMIN_EMAIL and ADMIN_PASSWORD on the server; not published here

## Feature status
| Item | Status |
|---|---|
| M1 auth and roles, M2 live feed, M3 realtime and replay | Implemented. The 50-client load target has not been measured |
| M4 predictions and leaderboard | Implemented. "3 points for the next one" is read as a neighbouring bucket |
| M5 chat, rate limit, moderation | Implemented |
| M6 AI commentary and Ask the match | Implemented. Some balls show plain commentary when the AI is busy or its line is rejected |
| M7 UI | Mobile-first layout, loading, empty and error states, labelled inputs |
| G1 Redis pub/sub | Implemented, tested locally with 2 instances; not enabled on the live link |
| G2 innings summary | Implemented |
| Bonus: wicket push, offline scorecard (PWA), voice question | Implemented; depend on browser support |

## Known limits
All balls are held in memory, so a very long uptime needs pagination. A free host may restart or sleep.

## AI usage log
Claude (Anthropic) wrote most of the code and these documents. I ran it locally, set up the services, deployed it, and reported problems from testing.
- Plain first UI: redesigned, then tabs added for Live, Scorecard and Summary
- Predictions stayed open during a running over: fixed
- Commentary model had been retired by Groq: replaced
- Commentary said "single" for two runs: added a consistency check
