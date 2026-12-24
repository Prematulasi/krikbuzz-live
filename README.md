# Krikbuzz Live

Run: `npm install && npm start`, open http://localhost:3000. In a second terminal: `npm test`.

## Environment variables
MONGODB_URI (needed on hosts with temporary disks), JWT_SECRET, GROQ_API_KEY, ADMIN_EMAIL, ADMIN_PASSWORD.

## Deploy (Render web service)
Build `npm install`, start `npm start`, add the variables above. Use an always-on instance so the demo never sleeps.

## Design answers
- Missed balls: the client sends its last seq; the server sends everything after it synchronously, so no live ball can slip in between.
- No invented stats: the LLM only picks a question type; code computes every number. Commentary containing digits is discarded.
- At 100,000 fans: a single process fanning out every ball breaks first. Next step: several instances with Redis pub/sub, one separate simulator, and balls read from the database instead of memory.

## Limits
Set REDIS_URL (with a shared MONGODB_URI) to run 2 instances. All balls are held in memory, so long uptimes need pagination. "3 points for the next one" is read as a neighbouring bucket. Without GROQ_API_KEY, commentary, Q&A and moderation use simple rules.
