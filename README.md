# Stream Notebook

A small Next.js demo showing how server-sent events (SSE) can stream mock research progress into a React interface. No API keys, external model calls, client code, or real customer data. This starter was generated with AI assistance. It is separate from Ask Jimmy and is not evidence of anyone's past project contributions.

## Run

Use Node.js 22 or later.

```sh
npm ci
npm test
npm run dev
```

Open http://localhost:3000 and select **Start mock research**. Try **Stop**, run again, and reload mid-stream. To see raw event frames while the server is running:

```sh
curl -N http://localhost:3000/api/progress
```

## Design notes

- An App Router endpoint sends three named progress frames and one completion frame.
- React uses the browser's EventSource API. Completion and Stop close the stream. On an error, the UI preserves the steps already received and lets the user explicitly start over.
- The server clears its timer on cancellation or request abort. The stream is intentionally stateless: no replay, durable job, or resume cursor.
- A useful extension is resumable progress using event IDs and retained server-side state. Another is an automated browser test for Stop and retry.
