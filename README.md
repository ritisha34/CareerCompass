# CareerCompass

CareerCompass helps early-career candidates assess role-specific skills, plan
what to learn next, and practice interview questions. Readiness is a weighted
snapshot of skills the user confirms; it is not a hiring prediction.

## Run locally

```sh
npm install
npm run dev
```

Vite serves the app at the local URL it prints (usually
`http://localhost:5173`). The local Vite server also exposes the interview
feedback API. To enable AI feedback locally, create an ignored `.env.local`
file with a server-side key:

```text
OPENAI_API_KEY=your-openai-api-key
```

Never add a real key to source control or a `VITE_`-prefixed variable. Without
the key, the app reports that AI feedback is not configured; all other features
remain usable.

## Verify

```sh
npm test
npm run lint
npm run build
```

## Deploy

The production site is [careercompass-cyan.vercel.app](https://careercompass-cyan.vercel.app/).
Set `OPENAI_API_KEY` in the Vercel project's server-side environment variables
for the `/api/interview-feedback` function before enabling AI interview
feedback. Configure an OpenAI usage/spend limit as well; the function's
in-memory per-instance request limiter is best-effort and is not a hard cost
limit.

## Documentation

See [PROJECT_DOCUMENTATION.md](./PROJECT_DOCUMENTATION.md) for the Release 1.1
feature set, data flow, local development, deployment, and limitations.
