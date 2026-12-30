# CareerCompass Project Documentation

**Document status:** Release 1.1 implementation reference
**Related specification:** CareerCompass Product Requirements Document (Draft v1.0)
**Related upgrade plan:** CareerCompass Improvement and Upgrade Plan, Release 1.1

This document records the current implementation after the Release 1.1 upgrade.
The product requirements document remains the source of product intent; this
document describes what is implemented and what still needs work.

## 1. Product overview

CareerCompass is a responsive career-readiness application for early-career
candidates. It helps users choose a target role, review their skills, see a
weighted readiness snapshot, follow a learning roadmap, and practice role-
specific interview questions.

**Production site:** [https://careercompass-cyan.vercel.app/](https://careercompass-cyan.vercel.app/)

Readiness represents confirmed skills against the app's role-specific
requirements. It is not a prediction of hiring, job performance, or eligibility.
Role definitions and interview questions are starter content and need ongoing
review before use as formal assessment material.

## 2. Release 1.1 features

### Saved progress and role skills

- Profile skill confirmations, target role, roadmap completion, and interview
  assessments are saved in this browser's `localStorage`.
- Progress is available after a reload in the same browser profile. It is not
  synced across devices and is not protected by an account or server-side
  authorization.
- The profile export downloads a JSON summary. Reset removes the saved profile
  from this browser and restores the sample profile.
- Skills can be confirmed or unconfirmed explicitly. Resume-text matches are
  suggestions only; users choose what to confirm.

### Resume and manual skill review

- A PDF up to 5 MB can be parsed locally in the browser with PDF.js.
- Selectable text is matched against role-specific skill names and aliases.
- DOC/DOCX files and scanned image-only PDFs are not supported. Resume text is
  not sent to OpenAI.
- Users can paste experience text instead. Text is only used for local skill
  matching; it is not saved as part of the profile.

### Role-specific roadmap and learning prompts

- Supported roles are Data Analyst, Web Developer, and Product Manager.
- Each role has weighted required skills, role-specific interview questions,
  and learning resources.
- Unconfirmed or practice-flagged skills appear on the roadmap. Marking a
  learning stop complete records progress but does not by itself change
  readiness.
- Each resource includes a prefilled ChatGPT prompt for a beginner-to-entry-
  level learning path, relevant tools, a small portfolio project, open-source
  contribution guidance, and interview practice. The prompt opens ChatGPT in a
  separate tab; the user chooses whether to submit it.

### Interview practice and feedback

- Each supported role has a set of role-specific practice questions. Questions
  for open or practice-flagged skills are prioritized.
- The user must explicitly consent before an answer is sent to the
  `/api/interview-feedback` server endpoint. The raw answer is sent to OpenAI
  for feedback but is not stored in the profile.
- The server uses `gpt-4o-mini` and a fixed four-part rubric: accuracy,
  reasoning, practical application, and communication. Each criterion is
  scored from 0 to 4. The app derives the score and pass status from those
  ratings; it does not rely on an AI-generated pass flag.
- Passing (75/100 or higher) confirms the skill unless it was already confirmed.
  A lower score flags the skill for practice; it does not remove a skill the
  user confirmed. Interview results and coaching notes are saved locally.
- Feedback is AI-generated coaching and may be inaccurate. It is not a hiring
  decision, credential, or substitute for human evaluation.

## 3. Readiness scoring

Role skill definitions and weights are in `src/data/roleData.js`. The score is
calculated in the browser:

```text
readiness = round(confirmed required skill weights / all required skill weights * 100)
```

| Role | Required skills and weights |
| --- | --- |
| Data Analyst | SQL 25, Excel 20, Data Visualization 15, Statistics 20, Python 20 |
| Web Developer | HTML & CSS 20, JavaScript 25, React 20, Git 15, APIs 20 |
| Product Manager | User Research 20, Roadmapping 20, Analytics 20, Stakeholder Communication 25, Prioritization 15 |

The sample Data Analyst profile confirms SQL, Excel, and Data Visualization,
which produces a 60% starting score. A roadmap completion does not change this
score. Users can inspect skill status and explanations on the Today and My
Skills pages.

## 4. Technology and architecture

- **Frontend:** React 19
- **Build/development:** Vite 8
- **Icons:** lucide-react
- **PDF text extraction:** PDF.js (`pdfjs-dist`)
- **Tests:** Vitest
- **Linting:** Oxlint
- **Hosting/API:** Vercel static frontend and serverless function
- **AI provider:** OpenAI Chat Completions API, called only by the server

The React single-page app keeps navigation in component state rather than a URL
router. Role definitions, skills, weights, questions, and learning links are
frontend data. Pure scoring and interview-feedback validation helpers live in
`src/lib`.

`api/interview-feedback.js` validates request method, role/question, and answer
length; rate-limits requests in memory per observed client IP; calls OpenAI
using the server-only `OPENAI_API_KEY`; validates the provider's rubric output;
and returns a derived score. The in-memory limiter is best-effort: serverless
instances may not share state, so it must not be treated as an abuse or spend
control.

During local development, a Vite middleware adapter routes
`/api/interview-feedback` to the same handler. It applies a 12 KB request-body
limit. In production Vercel invokes the handler directly from the `api/`
directory.

## 5. Source layout

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | Main app state, page selection, profile updates, and API integration |
| `src/components/` | Onboarding, dashboard, skills, roadmap, interview, and reset UI |
| `src/data/roleData.js` | Role requirements, weights, skill aliases, and interview questions |
| `src/data/learningResources.js` | Curated learning links by skill |
| `src/lib/careerProfile.js` | Profile defaults, readiness, roadmap ordering, and skill transitions |
| `src/lib/profileStorage.js` | Versioned local profile load/save/reset |
| `src/lib/resumeParser.js` | Client-side PDF text extraction and file validation |
| `src/lib/interviewFeedback.js` | Interview request and model-response validation |
| `src/lib/studyPrompt.js` | Skill-specific ChatGPT study prompt |
| `api/interview-feedback.js` | Server-side OpenAI feedback endpoint |
| `vite.config.js` | Vite setup and local API middleware |

## 6. Local development and verification

Install Node.js and npm, then run from the project directory:

```sh
npm install
npm run dev
```

AI feedback is optional locally. To enable it, create `.env.local` (ignored by
Git) with `OPENAI_API_KEY=...`. Keep the key out of the frontend, source code,
and version control. Without it, the endpoint returns a clear configuration
error.

Run the available checks:

```sh
npm test
npm run lint
npm run build
```

The production frontend build is written to `dist/`.

## 7. Deployment

- **Production URL:** [https://careercompass-cyan.vercel.app/](https://careercompass-cyan.vercel.app/)
- **Frontend build:** `npm run build`
- **Output:** `dist/`
- **API function:** `api/interview-feedback.js`

Configure `OPENAI_API_KEY` under the Vercel project's server-side environment
variables (Production, and Preview/Development if needed), then redeploy. Never
use a `VITE_` prefix for this secret. Set a provider usage/spend limit and
monitor usage; the endpoint's in-memory limiter is not a hard cap. The Vercel
project currently requires manual deployment unless Git integration is
configured.

## 8. Privacy and security notes

- The profile and interview feedback are stored in browser `localStorage`.
  Anyone with access to that browser profile may be able to read or clear them.
- Raw resume text is processed locally, matched against skill keywords, and
  discarded from application state only when the page is reset/reloaded; it is
  not uploaded to the API. Parsed text is not persisted as part of the profile.
- Interview answers are sent to OpenAI only after the user checks the consent
  box. Answers are not written into the saved profile.
- OpenAI credentials are read by the server-side endpoint and must be set in
  Vercel environment settings or a local ignored `.env.local` file. Do not
  commit keys or place them in frontend variables.
- Request validation, answer-length limits, and a best-effort in-memory rate
  limiter reduce accidental misuse. They are not a replacement for a shared
  production rate limiter, authentication, provider budget limits, and
  monitoring.
- The ChatGPT study prompt is opened in a separate tab and does not include the
  user's resume or saved profile.

## 9. Remaining work and limits

| Area | Current state | Further work |
| --- | --- | --- |
| Accounts and synchronization | No accounts or server-side profile storage | Add secure authentication, user-owned storage, export, and verified deletion |
| Role taxonomy | Three starter roles and hard-coded skills | Validate role content with practitioners and maintain sources/review dates |
| Resume parsing | Local PDF selectable-text extraction | Add DOCX and scanned-PDF support only with a privacy-conscious design and tests |
| AI feedback operations | OpenAI endpoint with output checks and instance-local limiter | Configure key, spending cap, monitoring, and shared abuse controls before broad public use |
| Assessment quality | Fixed junior-level rubric and starter question set | Expert-review questions/rubric and test feedback quality across role and answer variants |
| User validation | No participant study performed by the implementation team | Run the planned five-user test and record findings before product decisions |
| Analytics and trends | No usage analytics, role comparison, or trend alerts | Add only with explicit privacy, consent, and product requirements |

CareerCompass is a portfolio/demo product and practice tool, not a production
career assessment, hiring decision system, or credentialing service.
