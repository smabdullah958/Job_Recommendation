# AI Career Assistant

AI Career Assistant helps job seekers build resumes, understand how their experience fits a target role, and practice interviews. It combines a resume builder with live previews and PDF downloads, AI-powered resume analysis, and a conversational mock interviewer. Administrator dashboards track user activity, feature adoption, and API usage.

It also includes **AI job recommendations**: it collects listings from LinkedIn and Indeed, compares each listing with a candidate profile, and ranks the best matches.

The application has a Next.js frontend and a separate Express API backed by MongoDB. Groq powers analysis and interviews through LangChain; Firebase and Google Analytics support notifications and reporting.

## Contents

- [Features](#features)
- [Job recommendations](#job-recommendations)
- [Technology stack](#technology-stack)
- [Architecture and structure](#architecture-and-structure)
- [Setup](#setup)
- [Environment variables](#environment-variables)
- [Scripts and validation](#scripts-and-validation)
- [API reference](#api-reference)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License and contact](#license-and-contact)

## Features

### Resume builder

- Six templates: Classical, Professional, Elegant, Optimized, Bold, and Modern.
- Contact details, professional summary, skills, projects, work experience, education, and certifications.
- Repeatable form sections with add/remove controls and input limits.
- Live previews as the form changes, plus template-specific PDF downloads using jsPDF.
- React Hook Form/Zod frontend validation and express-validator backend validation.

The backend submission validates form data and updates remaining credits. It does not invoke an LLM, rewrite content, save a resume document, or return generated resume content. Previews and PDF exports use the user's form data.

![Resume builder form](ScreenShot/resume1.png)

![Resume builder output](ScreenShot/resume2.png)

### AI resume analysis

The AI Resume Analyzer evaluates a resume against a selected target role and experience level. It extracts text from text-readable PDF files and generates structured feedback to help candidates identify strengths, missing skills, and areas for improvement.

#### Input requirements and limitations

Upload a text-readable PDF of up to 3 MB and 5 pages.

Select a target role and experience level.

Image-only scanned PDFs are not supported because OCR is not implemented.

Analysis is based on the extracted resume text and the selected role and experience level; no job description is required.

#### Analysis results

The analyzer returns:

- Candidate overview and executive summary.

- Skills and supporting resume evidence.

- Project, work experience, education, certification, and achievement information where available.

- Category scores and an overall role-readiness score.

- Key strengths and missing or underrepresented skills.

- Prioritized improvement recommendations.

- Resume formatting, clarity, and consistency issues.

- Analysis limitations where information is missing or cannot be verified.

The backend validates model responses, rejects empty or truncated output, checks JSON structure, and verifies that required category scores are present and within the permitted range.

#### Role-readiness score

The backend computes a weighted **role-readiness score out of 100** from model-produced category scores:

| Category                           | Weight |
| ---------------------------------- | ------ |
| Skills relevance                   | 30%    |
| Projects and practical application | 25%    |
| Work experience                    | 20%    |
| Education and certifications       | 10%    |
| Achievements and impact            | 10%    |
| Resume clarity                     | 5%     |

No job description is supplied. The score evaluates resume evidence for a general role and experience level; it does not guarantee hiring outcomes or compatibility with a specific ATS.

![Resume analysis form](ScreenShot/resumeAnalyzer1.png)

![Resume analysis results](ScreenShot/resumeAnalyzer2.png)

![Resume analysis results](ScreenShot/resumeAnalyzer3.png)

![Resume analysis results](ScreenShot/resumeAnalyzer4.png)

### Job recommendations

From the resume analysis area, an authenticated user can request jobs for a role using their experience, skills, and education.These are fetch from a resume content. The backend requires all four fields and applies the same daily allowance as other career tools (10 requests per user per Pakistan calendar day; one credit is consumed per request).

The recommendation flow is:

1. The API checks Redis for recently scraped listings for the requested role. On a cache miss, it calls two Apify actors in parallel: `curious_coder/linkedin-jobs-scraper` and `deltaspider/indeed-scraper`. Each provider requests up to seven listings, using its configured default location and recent-posting window.
2. It normalizes source-specific fields into a common job format, removes duplicate listings within each source, and trims descriptions before scoring.
3. Groq scores jobs in batches of up to seven against candidate skills (40%), relevant experience (40%), and education (20%). Indeed and LinkedIn jobs use separate configured Groq clients. Results must contain a valid 0–100 score for every job.
4. The API combines both sources, sorts by score, and returns up to six jobs. The interface shows match percentage, source, title, company, location, salary when available, experience, seniority, posting date, description, and an external application link. Users can filter results by source.

Redis stores the raw scraped listings and the final ranked recommendations separately. **Both job caches expire after six hours (21,600 seconds).** Scraped listings are keyed by normalized role; recommendation entries also account for experience, skills, education, and a hash of the fetched job set. Redis is connected during backend startup, so a working `REDIS_URL` is required. The cache reduces repeat scraping and scoring; it does not guarantee that external listings remain active or that the model's match score predicts hiring outcomes.

The endpoint is `POST /ResumeAnalyzer/RecommentedJobs` (spelling preserved from the implementation). It requires the `token` session cookie and a JSON body such as:

```json
{
  "role": "Frontend Developer",
  "experience": "3 years",
  "skills": "React, JavaScript, CSS",
  "education": "BS Computer Science"
}
```

The success response contains `jobs` and `remainingCalls`. The frontend dispatches the request with credentials and updates the remaining-credit display. There is no dedicated job-results screenshot in `ScreenShot/` yet; the existing analyzer screenshots above are the latest available feature screens.

### Mock interviews

- Text conversations with an AI interviewer.
- The prompt asks for the user's profession, interview type (**HR**, **Technical**, or **CEO**), and introduction before asking relevant questions.
- Instructions ask the model to give brief feedback, ask one question at a time, and repeat questions when answers are off-topic.
- LangChain stores separate in-memory histories keyed by authenticated user ID, trimming earlier context to the most recent 10 messages when history is retrieved.

Interview behavior depends on model compliance. History is not saved to MongoDB and disappears when the backend restarts.

![Interview interface](ScreenShot/interview.png)

### Accounts, Credits, and Notifications

- Local signup, password-based login, logout, and cookie-based session checks.

- User, Admin, and SuperAdmin roles.

- A daily allowance of 10 API requests, shared across supported AI features, with a remaining-credit indicator.

- Low-credit notifications when three or fewer requests remain.

- Signup welcome notifications and administrator notifications for new users.

- In-app notification inboxes, pagination, unread counts, and marking notifications as read.

- Personal seven-day and 30-day usage reports.

- Browser notification registration and Firebase push-notification services; end-to-end delivery must be verified in the deployed environment.

### Personal Weekly and Monthly Analytics

Personal analytics provide a view of credit usage and AI feature activity over a selected reporting period.

Reported metrics may include:

- Credits allocated and consumed during the reporting period.

- Unused credit balance, where it can be reconciled accurately.

- Usage by feature, including Resume Builder, ATS Analyzer, and Mock Interview.

- Usage trends over time.

- Successful and failed API requests.

- Success and failure rates.

![Personal Weekly and Monthly Analytics interface](ScreenShot/weekly1.png)
![Personal Weekly and Monthly Analytics interface](ScreenShot/weekly2.png)

### Administrator dashboards

The `/AdminDashboard` area offers weekly (`7d`), monthly (`30d`), and yearly (`1y`) reporting:

- **Users:** totals, active/inactive/new users, growth, device breakdown, countries, and retention indicators.
- **Features:** totals, comparisons, percentages, and usage over time.
- **AI/API usage:** total calls, calls by feature, trends, success ratio, and average usage.
- **Notifications:** administrator inbox.

User activity and device metrics use MongoDB; country, feature, API-call, and personal usage reporting use the Google Analytics Data API. Retention is an activity-based indicator rather than cohort analysis. There is no user-management CRUD interface or separate SuperAdmin management workflow.

![Admin Analytics interface](ScreenShot/admin1.png)
![Admin Analytics interface](ScreenShot/admin2.png)
![Admin Analytics interface](ScreenShot/admin3.png)

## Technology stack

Versions describe package manifests, not a claim that every dependency has been runtime-tested.

| Area                    | Verified technologies                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ |
| Language/runtime        | JavaScript/JSX; Node.js **22.x** declared by the backend                                                     |
| Frontend                | Next.js **16.1.6** App Router, React **19.2.3**, React Compiler enabled                                      |
| UI/styling              | Tailwind CSS **4**, React Icons, React Hot Toast                                                             |
| State/HTTP              | Redux Toolkit, React Redux, async thunks, Axios                                                              |
| Forms                   | React Hook Form, Zod, Hook Form resolvers                                                                    |
| Charts/PDF              | Recharts, jsPDF                                                                                              |
| Backend                 | Express **5**, CommonJS, dotenv, CORS, cookie-parser                                                         |
| Database                | MongoDB with Mongoose **9**                                                                                  |
| Authentication          | bcrypt, JSON Web Tokens, browser Google OAuth integration                                                    |
| AI                      | Groq through `@langchain/groq`, LangChain Core/Community; configured model `openai/gpt-oss-120b`             |
| Job sourcing and cache   | Apify actors for LinkedIn and Indeed; Redis for scraped jobs and scored recommendations                      |
| PDF input               | Multer memory storage, `pdf-parse`                                                                           |
| Reporting/notifications | Firebase browser/Admin SDKs, FCM integration, GA4 Measurement Protocol, Google Analytics Data API, node-cron |
| Development and CI      | npm lockfiles, nodemon, ESLint **9**, GitHub Actions lint/build workflow, Docker Compose                       |

## Architecture and structure

The browser renders Next.js pages and dispatches Redux thunks that call Express through Axios with credentials enabled. Express verifies session cookies and checks credits before career-tool controllers run. Controllers use MongoDB models, Groq/LangChain services, Redis caches, Apify job providers, or analytics services as needed. Redis is a required backend dependency at startup.

Resume preview/PDF export runs in the browser. Uploaded PDFs are parsed on the backend, and extracted resume text is sent to Groq. Interview messages also reach Groq. Browser Firebase events and backend GA4 events feed analytics reports. Cron jobs inside the API process create report notifications and attempt push delivery.

Redis also caches resume analysis results for 40 minutes. The job scraping and recommendation caches each use a six-hour expiration.

```text
AI-Career-Assistant/
|-- Backend/
|   |-- Server.js             # API mounts, database and cron startup
|   |-- Config/               # MongoDB, Groq, Redis, Apify, Firebase Admin, Multer
|   |-- Controller/           # Auth, tools, analytics, notifications
|   |-- MiddleWare/           # JWT, admin roles, ownership, credits
|   |-- Model/                # Users, usage, notifications, FCM registrations
|   |-- Prompts/              # Analyzer and interviewer instructions
|   |-- Routes/               # Express routers
|   |-- Services/             # AI, job recommendations, caches, PDF parsing, analytics, push
|   |-- Utilis/               # Credits, GA4 events, notifications, cron
|   |-- Validator/            # Resume request validation
|   `-- package.json
|-- Frontend/
|   |-- app/
|   |   |-- (userDashboard)/  # Home, signup, tools, inbox, personal reports
|   |   |-- AdminDashboard/   # Analytics and administrator inbox
|   |   |-- StoreProvider.js  # Redux and notification registration
|   |   `-- CheckLogin.jsx   # Session check and admin redirect
|   |-- Component/            # Forms, navigation, charts, templates, loaders
|   |-- Features/             # Analysis results, resume display, credits
|   |-- Libraries/            # Store/slices/thunks, Firebase, Zod schema
|   |-- public/               # Images and messaging service worker
|   `-- package.json
|-- ScreenShot/               # Existing screenshots
`-- README.md
```

Spellings such as `MiddleWare`, `Utilis`, and `Libraries/Thuncks` match the source. There is no root npm workspace or combined startup script.

## Setup

### Prerequisites

- Node.js **22.x** and npm.
- MongoDB, locally or through a connection URI.
- A Groq key with access to the configured model for AI features.
- A Redis-compatible service and `REDIS_URL`; the backend connects to Redis before it starts listening.
- Two Apify API tokens for the LinkedIn and Indeed job-scraper actors.
- Firebase project, web app configuration, and Firebase Admin service-account JSON. Admin initialization runs during backend startup, even for local authentication.
- Google Analytics service-account credentials and a GA4 property. Reporting clients load during backend startup, so their configuration cannot simply be omitted.
- A Google OAuth web client for Google account buttons.
- GA4 property access and definitions matching `customEvent:feature`, `customEvent:status`, and `customUser:app_user_id` used by reporting queries.
- For browser push: permission, a supported secure browser context, and a Firebase web-push VAPID public key.

### Install

```bash
git clone https://github.com/smabdullah958/AI-Career-Assistant.git
cd AI-Career-Assistant
cd Backend
npm ci
cd ../Frontend
npm ci
cd ..
```

Both applications include npm lockfiles. `Backend/.npmrc` sets `legacy-peer-deps=true`; retain this setting for backend installs. The backend `build` script only installs dependencies.

### Configure

Create `Backend/.env` and `Frontend/.env` using the variables below. The repository's frontend dotenv file is named `.env`; `.env.local` is also supported by Next.js if you prefer it locally. No environment example files are supplied. Names are case-sensitive, including `PortNo`, `connection`, `Frontend`, and `PropertyID`.

Set `Frontend` to the frontend origin and `NEXT_PUBLIC_BackendURL` to the API base URL. Examples use ports 3000 and 5000; the API has no fallback port.

Use your own Firebase web configuration and authorize the frontend origin for your Google OAuth web client. The messaging service worker contains a fixed Firebase configuration: environment variables alone do not switch that worker to another project.

### Start

Make MongoDB available, then run the backend in one terminal:

```bash
cd Backend
npm run dev
```

Run the frontend in a second terminal:

```bash
cd Frontend
npm run dev
```

Open `http://localhost:3000`. The example API base URL is `http://localhost:5000`; no root API page or health endpoint is implemented.

Cookies always use `httpOnly: true`, `secure: true`, and `sameSite: "none"`. Local HTTP behavior depends on browser localhost handling; use HTTPS for reliable cookie testing. There is no environment switch for cookie options or built-in HTTPS configuration.

## Environment variables

Never put backend credentials in `NEXT_PUBLIC_*` variables, which are exposed to the browser. All values below are placeholders.

### Backend: `Backend/.env`

```dotenv
PortNo=5000
connection=Your_Mongodb_connection
SecretKey=REPLACE_WITH_A_LONG_RANDOM_SECRET
Frontend=http://localhost:3000
Groq_First_API=YOUR_GROQ_API_KEY_IF_USED
Groq_Second_API=YOUR_GROQ_API_KEY_FOR_INTERVIEWS
Groq_Third_API=YOUR_GROQ_API_KEY_FOR_RESUME_ANALYSIS
Groq_Fourth_API=YOUR_GROQ_API_KEY_FOR_INDEED_JOB_SCORING
Groq_Fifth_API=YOUR_GROQ_API_KEY_FOR_LINKEDIN_JOB_SCORING
APIFY_First_API_KEY=YOUR_APIFY_LINKEDIN_TOKEN
APIFY_Second_API_KEY=YOUR_APIFY_INDEED_TOKEN
REDIS_URL=redis://localhost:6379
FIREBASE_SERVICE_ACCOUNT=YOUR_COMPLETE_SERVICE_ACCOUNT_JSON_ON_ONE_LINE
GOOGLE_CLIENT_EMAIL=YOUR_ANALYTICS_SERVICE_ACCOUNT_EMAIL
GOOGLE_PRIVATE_KEY="YOUR_ANALYTICS_PRIVATE_KEY_WITH_ESCAPED_NEWLINES"
PropertyID=YOUR_NUMERIC_GA4_PROPERTY_ID
GA4_MEASUREMENT_ID=YOUR_GA4_MEASUREMENT_ID
GA4_API_SECRET=YOUR_MEASUREMENT_PROTOCOL_SECRET
Client_ID=YOUR_GA4_CLIENT_ID
```

| Variable                   | Purpose and requirement                                                                                                    |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `PortNo`                   | Required API listening port.                                                                                               |
| `connection`               | Required MongoDB URI.                                                                                                      |
| `SecretKey`                | Required JWT signing/verification secret.                                                                                  |
| `Frontend`                 | Required allowed CORS origin; also builds report URLs.                                                                     |
| `Groq_First_API`           | Present in the environment file but not referenced by the current backend code.                                            |
| `Groq_Second_API`          | Groq key for mock interview calls.                                                                                         |
| `Groq_Third_API`           | Groq key for resume analysis calls.                                                                                         |
| `Groq_Fourth_API`          | Groq key used to score Indeed listings.                                                                                     |
| `Groq_Fifth_API`           | Groq key used to score LinkedIn listings.                                                                                   |
| `APIFY_First_API_KEY`      | Apify token for the LinkedIn jobs actor.                                                                                    |
| `APIFY_Second_API_KEY`     | Apify token for the Indeed jobs actor.                                                                                      |
| `REDIS_URL`                | Required Redis connection URL; backend startup connects to Redis, and job caches use a six-hour TTL.                       |
| `FIREBASE_SERVICE_ACCOUNT` | Required at startup; replace the placeholder with the complete JSON credential object on one line, parsed by `JSON.parse`. |
| `GOOGLE_CLIENT_EMAIL`      | Analytics service-account email; reporting clients load at startup.                                                        |
| `GOOGLE_PRIVATE_KEY`       | Analytics private key; literal `\n` sequences are converted into newlines during module loading.                           |
| `PropertyID`               | Numeric property ID used in Data API `properties/<id>` requests.                                                           |
| `GA4_MEASUREMENT_ID`       | Backend GA4 event destination.                                                                                             |
| `GA4_API_SECRET`           | Measurement Protocol event-submission secret.                                                                              |
| `Client_ID`                | Client ID passed to backend GA4 helpers; distinct from the frontend OAuth client ID.                                       |

GA4 submission failures are logged and swallowed, but missing or invalid reporting configuration can prevent startup or reports. Analytics is integrated into feature flows rather than exposed as an optional module.

### Frontend: `Frontend/.env`

   ```dotenv
   NEXT_PUBLIC_BackendURL=http://localhost:5000
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
   NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_FIREBASE_WEB_API_KEY
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_FIREBASE_AUTH_DOMAIN
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_FIREBASE_PROJECT_ID
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_FIREBASE_STORAGE_BUCKET
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_FIREBASE_MESSAGING_SENDER_ID
   NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_FIREBASE_WEB_APP_ID
   NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=YOUR_FIREBASE_MEASUREMENT_ID
   NEXT_PUBLIC_VAPID=YOUR_FIREBASE_WEB_PUSH_PUBLIC_KEY
   ```

| Variable(s)                                                                                                                                                                                                             | Purpose and requirement                                                                   |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_BackendURL`                                                                                                                                                                                                | Required API base URL without a trailing slash.                                           |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`                                                                                                                                                                                          | Root OAuth provider and Google account buttons.                                           |
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web-app initialization, imported across account, analytics, and messaging flows. |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`                                                                                                                                                                                   | Firebase/GA4 browser analytics.                                                           |
| `NEXT_PUBLIC_VAPID`                                                                                                                                                                                                     | Web-push public key when enabling browser notifications.                                  |

Restart development servers after environment changes. Supply public frontend variables when building production output.

## Scripts and validation

Run each command from its application directory:

| Directory  | Command         | Behavior                                                        |
| ---------- | --------------- | --------------------------------------------------------------- |
| `Backend`  | `npm run dev`   | Express through nodemon.                                        |
| `Backend`  | `npm start`     | `node Server.js`.                                               |
| `Backend`  | `npm run build` | Runs `npm install`; no compilation.                             |
| `Backend`  | `npm test`      | Placeholder that exits with failure; no test suite.             |
| `Frontend` | `npm run dev`   | `next dev --webpack`.                                           |
| `Frontend` | `npm run lint`  | ESLint, Next.js Core Web Vitals rules, and `no-console` errors. |
| `Frontend` | `npm run build` | Next.js production build.                                       |
| `Frontend` | `npm start`     | Serves the successful production build.                         |

The GitHub Actions workflow runs frontend and backend lint/build jobs. It does not run automated application tests or integration checks. Lint/build success does not verify MongoDB, Redis, Apify, Groq, OAuth, analytics, cookies, or push delivery. Check those separately using configured services. Starting the API also starts its cron jobs at 09:00 every Sunday for weekly reports and 09:00 on the first day of each month for monthly reports, using the server timezone.

Run the checks above against your current checkout. Lint results can change as the code evolves; live service integrations require separate verification.

## API reference

The API mounts `/Auth`, `/Resume`, `/AiInterviews`, `/ResumeAnalyzer`, `/NotiicationRoute`, `/Analytics`, `/Feature`, `/AI`, `/UserAnaltics`, and `/UserAnalytic`. These prefixes preserve the spellings in `Backend/Server.js`; individual endpoints are defined in `Backend/Routes`. Protected requests authenticate through the **`token` cookie**, not a bearer header. Browser clients must include credentials.

There are no saved-resume, analysis-history, or interview-transcript models. Resume form/results live in component/Redux state. Uploaded PDFs use memory storage; extracted text and interview messages are sent to Groq.

Local signup hashes passwords with bcrypt. Signup/login issue a one-week JWT containing user ID, email, and role in the `token` cookie. Axios uses `withCredentials: true`; Express allows credentials from the configured frontend origin.

Frontend session checks redirect administrators to their dashboard. Backend middleware verifies JWTs, restricts reporting to administrator claims, and checks ownership for personal reports. Verify role assignment and Google authentication before relying on this access model publicly.

Credits are allocated when a date's usage record is missing. Daily middleware/session checks use `Asia/Karachi`, while signup/login allocation uses UTC. One credit is deducted before a tool controller runs; invalid or failed requests are not automatically refunded.

## Deployment

### Run both services in Docker

Docker and the Docker Compose plugin must be installed and running. The repository has separate Dockerfiles for the frontend and backend and a Compose file that builds and starts both application containers. MongoDB and Redis are not included in Compose; point the backend at reachable MongoDB and Redis services. For services running directly on the same Windows host, `host.docker.internal` can be used as the hostname in their connection URLs. Do not use `localhost` for MongoDB or Redis from inside the backend container, because it refers to that container.

1. Create `Backend/.env` from the backend template above. Set `Frontend` to the browser-facing frontend origin (for local use, `http://localhost:3000`), and configure MongoDB, Redis, Groq, Apify, Firebase, and analytics values. Use real credentials only in local environment files; never commit them.
2. Create `Frontend/.env` using the frontend template above. The `NEXT_PUBLIC_*` values are compiled into the Next.js frontend image, so also make them available to Compose as build arguments. Create a project-root `.env` containing those public values, for example:

```dotenv
NEXT_PUBLIC_BackendURL=http://localhost:5000
NEXT_PUBLIC_GOOGLE_CLIENT_ID=YOUR_GOOGLE_OAUTH_WEB_CLIENT_ID
NEXT_PUBLIC_FIREBASE_API_KEY=YOUR_FIREBASE_WEB_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=YOUR_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID=YOUR_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=YOUR_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=YOUR_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID=YOUR_FIREBASE_WEB_APP_ID
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=YOUR_FIREBASE_MEASUREMENT_ID
NEXT_PUBLIC_VAPID=YOUR_FIREBASE_WEB_PUSH_PUBLIC_KEY
```

   `NEXT_PUBLIC_BackendURL` must be an address the user's browser can reach. The project-root `.env` here supplies Compose build-time interpolation; `Frontend/.env` supplies the frontend container environment. Keep backend secrets in `Backend/.env` only.
3. From the repository root, build and start both containers:

   ```bash
   docker compose config
   docker compose up --build -d
   docker compose ps
   ```

   `docker compose config` helps catch missing Compose interpolation values. When both containers are running, open `http://localhost:3000`; the API is published at `http://localhost:5000`.
4. Inspect output and stop the services with:

   ```bash
   docker compose logs -f backend frontend
   docker compose down
   ```

Compose restarts the containers unless stopped, but it does not provide MongoDB/Redis services, persistent volumes, a reverse proxy, TLS, or deployment automation. In production, use hosted MongoDB and Redis, set the frontend API URL to the public HTTPS API address at image build time, and configure secure frontend/backend origins and credentials.

The Compose file builds images from `Backend/Dockerfile` and `Frontend/Dockerfile`. The frontend Docker build requires all listed `NEXT_PUBLIC_*` build arguments. The root `.dockerignore` excludes screenshots and the backend and frontend `.dockerignore` files exclude local secrets and generated files from their respective build contexts.

### GitHub Actions

`.github/workflows/ci.yml` runs on pushes to any branch and on pull requests targeting `main`. It has separate Ubuntu jobs for the frontend and backend. Each job uses Node.js 22, installs with `npm ci`, runs `npm run lint`, and runs `npm run build`. Frontend build variables are read from GitHub repository **Variables** named `NEXT_PUBLIC_BackendURL`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`, and `NEXT_PUBLIC_VAPID`. Configure these under the repository's Settings → Secrets and variables → Actions → Variables. Despite the workflow job labels, no test suite is run, and this workflow does not build/push Docker images or deploy the application.

### Deploy without Docker

Run two separate Node.js services:

1. Install backend dependencies in `Backend`, provide environment variables/MongoDB access, and run `npm start` under a persistent process manager or hosting service.
2. Install frontend dependencies in `Frontend`, provide public variables, run `npm run build`, then `npm start`.
3. Set `Frontend` to the exact frontend origin and `NEXT_PUBLIC_BackendURL` to the API URL. Use HTTPS and verify browser cross-origin cookies.
4. Configure Firebase, OAuth origins, GA4 access/custom definitions, and web-push settings for the deployment.
5. Verify authentication, role permissions, and scheduled report delivery before public operation.

Every API process runs cron jobs, so multiple replicas can duplicate notifications. Interview histories are process-local and are neither shared between replicas nor retained across restarts.

## Contributing

Review the relevant frontend-to-backend flow before changing a feature. Keep credentials out of commits, update documentation for setup/API changes, run frontend lint/build checks, and manually verify affected integrations. Describe behavior changes and validation in pull requests.

## License and contact

No repository-level `LICENSE` file is included. `Backend/package.json` declares `ISC`; the frontend is private and has no license declaration. A repository-wide license is therefore unspecified.

- [Author's portfolio](https://smabdullah.netlify.app/)
- [Author's GitHub](https://github.com/smabdullah958)
- [Repository](https://github.com/smabdullah958/AI-Career-Assistant)
