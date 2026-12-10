# Placement Tracker

A full-stack placement preparation and job application tracking platform built for college students to manage applications, aggregate cross-platform DSA progress, track upcoming contests, showcase projects, and analyze job descriptions with AI.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=flat-square&logo=mongodb&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-blue?style=flat-square)

---

## Demo

- **Live App:** `[PLACEHOLDER: Live Frontend URL]`
- **API Base URL:** `[PLACEHOLDER: Live Backend URL]`

| Dashboard & Pipeline | DSA Analytics & Heatmap | AI JD Analyzer |
| :---: | :---: | :---: |
| `[PLACEHOLDER: Dashboard Screenshot/GIF]` | `[PLACEHOLDER: DSA Stats Screenshot/GIF]` | `[PLACEHOLDER: JD Analyzer Screenshot/GIF]` |

---

## Features

- **Authentication & Onboarding Funnel:** Cookie-based JWT authentication (`httpOnly`) with a two-layer route guard (`ProtectedRoute` + `ProfileGate`) that guides new users through an animated 5-step academic onboarding wizard (`college`, `branch`, `graduationYear`, `cgpa`, `backlogs`).
- **Application Lifecycle Tracker:** Track internship and full-time applications across 7 stages (`wishlist` → `applied` → `oa` → `interview` → `offer` / `rejected` / `withdrawn`), complete with an append-only status timeline, round notes, server-side pagination, filtering, and debounced search.
- **Company Directory:** Maintain per-user company records with automatic brand logo generation via `logo.dev`, application counts per company, and referential delete protection when applications exist.
- **Dashboard Overview:** Aggregated stage counts via MongoDB pipelines, recent applications feed, and a 14-day upcoming deadline tracker with urgency indicators.
- **Multi-Platform DSA Telemetry:** Link handles for **LeetCode** (GraphQL), **Codeforces** (REST), **CodeChef** (HTML parsing), and **GeeksforGeeks** (REST) to build a unified 365-day activity heatmap, compute active/max streaks, view difficulty splits, topic radar charts, and recent accepted submissions (auto-synced when older than 6 hours).
- **Upcoming Contest Calendar:** Aggregates upcoming contests from Codeforces, LeetCode, and CodeChef into a week/day time-grid calendar and list view with a 30-minute in-memory TTL cache.
- **Portfolio & Profile Preview:** Manage categorized skills (`Tech`, `Outreach`, `Design`, `Other`), developer links, and engineering projects (categorized tech stacks, image uploads, single featured-project toggle), combined into a resume-style profile preview.
- **AI Job Description Analyzer:** Paste any job description (`30+` chars) to get a structured fit score (`0–100`), verdict, matched/missing skills, strengths, and actionable next steps evaluated against your stored profile and projects using Google Gemini with automatic Groq fallback.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, React Router v7, Framer Motion, Recharts, Lucide React, Lenis |
| **Backend** | Node.js, Express 5, Mongoose 9, JSON Web Tokens (`jsonwebtoken`), `bcrypt`, Multer, `validator`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB |
| **AI Providers** | Google GenAI SDK (`@google/genai` — Gemini Flash models), OpenAI SDK (`openai` configured for Groq API fallback) |
| **External APIs** | LeetCode GraphQL API, Codeforces REST API, CodeChef Web/Contests API, GeeksforGeeks Profile API, `logo.dev` |
| **Deployment** | Vercel (`frontend/vercel.json` SPA rewrites) |

---

## Architecture / How It Works

The backend follows a 4-layer architecture (**Routes → Controllers → Services → Models**) backed by MongoDB, centralized `asyncHandler` + `ApiError` error handling, and HTTP-only cookie authentication (`userAuth` middleware). The React SPA communicates through a centralized `fetch` wrapper (`apiClient.js`) with `credentials: "include"` and global `401` session cleanup.

```mermaid
flowchart LR
    U[Browser / React 19 SPA] -->|HTTP + httpOnly Cookie| R[Express 5 Routers]
    R --> M[userAuth & Multer Middleware]
    M --> C[Controllers + asyncHandler]
    C --> S[Service Layer & Validators]
    S --> DB[(MongoDB / Mongoose)]
    S --> DSA[LeetCode / CF / CC / GFG APIs]
    S --> AI[Gemini -> Groq Fallback]
    S --> LOGO[logo.dev API]
```

---

## Folder Structure

```text
.
├── backend/
│   ├── public/uploads/           # Disk storage for uploaded avatars and project images
│   └── src/
│       ├── config/               # MongoDB connection setup (database.js)
│       ├── controllers/          # HTTP handlers parsing requests and returning JSON
│       ├── middleware/           # JWT cookie auth, Multer upload, central error handler
│       ├── models/               # Mongoose schemas (User, Company, Application, DsaProfile, Project)
│       ├── routes/               # Express routers mapped to / and /api/* prefixes
│       ├── services/             # Business logic, aggregations, AI fallback, and DSA sync
│       │   └── platforms/        # External adapters (LeetCode, Codeforces, CodeChef, GFG)
│       └── utils/                # ApiError, asyncHandler, TTL cache, fetchWithTimeout, validators
├── documentation/                # UI/UX design blueprint
└── frontend/
    ├── dist/                     # Compiled Vite production bundle
    └── src/
        ├── api/                  # Fetch client (apiClient.js) and endpoint wrappers
        ├── auth/                 # Login and Register pages + auth styles
        ├── components/           # Feature components (applications, companies, contests, dashboard, dsa, portfolio, layout, ui)
        ├── context/              # Global AuthContext for session restoration & 401 handling
        ├── hooks/                # Custom data-fetching and debounce hooks
        ├── landing/              # Public landing page sections
        ├── layouts/              # AppLayout (sidebar/drawer) and OnboardingLayout
        ├── pages/                # Route-level page components
        └── utils/                # Date, calendar layout, status constants, and profile helpers
```

---

## Getting Started

### Prerequisites

- **Node.js** `>= 18.0.0` (required for Express 5 and native `fetch`)
- **npm**
- **MongoDB** (local instance or MongoDB Atlas cluster)

### 1. Clone the Repository

```bash
git clone [PLACEHOLDER: Repository Clone URL]
cd [PLACEHOLDER: Repository Folder Name]
```

### 2. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create `backend/.env` and `frontend/.env` using the variable names below (`.env.example` template):

**`backend/.env.example`**

```env
PORT=3000
DB_URI=
JWT_SECRET=
LOGO_DEV_TOKEN=
GEMINI_API_KEY=
GROQ_API_KEY=
```

**`frontend/.env.example`**

```env
VITE_API_URL=http://localhost:3000
```

> **Note:** Check `frontend/src/api/config.js` to confirm `API_URL` matches your running backend URL (`http://localhost:3000` for local development), and ensure your frontend origin is whitelisted in `backend/app.js` CORS settings.

### 4. Run the Application

Open two terminals:

```bash
# Terminal 1: Start the backend server (port 3000)
cd backend
npm run dev
```

```bash
# Terminal 2: Start the frontend dev server (port 5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## API Endpoints

| Method | Route | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/register` | Register a new student account | No |
| `POST` | `/login` | Authenticate via email or username and set JWT `token` cookie | No |
| `POST` | `/logout` | Clear the JWT cookie | Yes |
| `GET` | `/api/profile/me` | Get authenticated user profile (password excluded) | Yes |
| `PUT` | `/api/profile/me` | Update academic details, avatar, skills, links, or bio | Yes |
| `GET` | `/api/profile/preview` | Get consolidated profile, DSA summary, funnel stats, and top 3 projects | Yes |
| `POST` | `/api/companies` | Create a user-scoped company (auto-generates logo via `logo.dev`) | Yes |
| `GET` | `/api/companies` | List user companies with aggregated application counts (`?search=`) | Yes |
| `GET` | `/api/companies/:id` | Get single company details | Yes |
| `PUT` | `/api/companies/:id` | Update a company | Yes |
| `DELETE` | `/api/companies/:id` | Delete a company (blocked if applications reference it) | Yes |
| `POST` | `/api/applications` | Create an application with an initial timeline entry | Yes |
| `GET` | `/api/applications` | List paginated applications (`?status=&type=&companyId=&search=&page=&limit=`) | Yes |
| `GET` | `/api/applications/roles` | Get predefined role suggestions | Yes |
| `GET` | `/api/applications/:id` | Get application details and status timeline | Yes |
| `PUT` | `/api/applications/:id` | Update application fields (direct timeline edits blocked) | Yes |
| `PATCH` | `/api/applications/:id/status` | Transition status and append an audit entry to `timeline` | Yes |
| `DELETE` | `/api/applications/:id` | Delete an application | Yes |
| `GET` | `/api/dashboard/stats` | Get status counts aggregation and upcoming 14-day deadlines | Yes |
| `PUT` | `/api/dsa/platforms` | Save platform handles and trigger sync | Yes |
| `GET` | `/api/dsa/platforms` | Get linked coding platform usernames | Yes |
| `GET` | `/api/dsa/stats` | Get aggregated DSA totals, streaks, heatmap, and platform snapshots (auto-syncs if >6h stale) | Yes |
| `POST` | `/api/dsa/sync` | Force immediate sync across all linked platforms | Yes |
| `GET` | `/api/dsa/daily-challenge` | Fetch LeetCode Daily Coding Challenge | Yes |
| `GET` | `/api/dsa/contests/upcoming` | Fetch upcoming contests (cached 30 min) | Yes |
| `GET` | `/api/dsa/recent-submissions` | Fetch recent accepted submissions from LeetCode and Codeforces | Yes |
| `GET` | `/api/contests/upcoming` | Fetch upcoming Codeforces, LeetCode, and CodeChef contests (cached 30 min) | Yes |
| `POST` | `/api/projects` | Create a portfolio project (enforces single featured project) | Yes |
| `GET` | `/api/projects` | List user projects sorted featured-first | Yes |
| `PUT` | `/api/projects/:id` | Update a project | Yes |
| `DELETE` | `/api/projects/:id` | Delete a project | Yes |
| `POST` | `/api/upload` | Upload an image file (`multipart/form-data`, `image` field, max 5 MB) | Yes |
| `POST` | `/api/ai/analyze-jd` | Analyze a job description against user profile and projects | Yes |

---

## Challenges & Learnings

- **Resilient Multi-Platform Aggregation:** LeetCode (GraphQL), Codeforces (3 parallel REST calls), CodeChef (HTML regex parsing), and GeeksforGeeks (REST) expose completely different schemas and failure modes. Using `Promise.allSettled` in `dsaStatsService.js` alongside a custom `fetchWithTimeout` wrapper (8s `AbortController` timeout + retry + `User-Agent` header) ensures one failing or slow platform never breaks the entire sync, while a 6-hour staleness threshold prevents API rate-limiting.
- **Multi-Provider AI Fallback with Strict JSON Output:** In `aiService.js`, JD analysis enforces structured JSON output (`responseSchema` in Gemini and `json_object` in Groq), wraps provider calls in a 30-second timeout race, retries transient `429`/`503` errors with exponential backoff + jitter across Gemini Flash models, and falls back to Groq before failing gracefully.
- **Session Security & Mandatory Onboarding Gate:** Storing JWTs in `httpOnly` cookies prevents XSS token theft, while pairing a global `401` interceptor in `apiClient.js` with nested React Router guards (`ProtectedRoute` → `ProfileGate`) enforces both authentication and academic profile completion cleanly.
- **Audit Integrity & Query Safety:** Application status mutations are restricted to `PATCH /api/applications/:id/status` so the `timeline` array remains an accurate chronological log, and role search inputs pass through `escapeRegex` before MongoDB `$regex` execution to mitigate ReDoS attacks.

---

## Future Improvements

- **Public Shareable Portfolio Links:** Expose `/profile` via unauthenticated public URL slugs (e.g., `/u/:username`) for sharing with recruiters.
- **Automated Deadline & Contest Reminders:** Add scheduled background notifications (email or web push) for upcoming application deadlines and contests.
- **Distributed Caching & Background Workers:** Replace the in-memory `Map` cache (`cache.js`) with Redis and move DSA platform syncing to a background job queue.
- **Cloud Object Storage:** Replace local disk Multer storage (`backend/public/uploads`) and hardcoded localhost URLs in `uploadController.js` with S3 or Cloudinary.
- **Automated Test Suite & Cleanup:** Add unit/integration tests (Jest + Supertest + React Testing Library), remove unused frontend dependencies (`axios`, `cors`, `three`), and unify `API_URL` vs `VITE_API_URL` configuration.

---

## Contributing & License

Contributions are welcome via issues and pull requests:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes (`git commit -m "Add your feature"`)
4. Push to the branch (`git push origin feature/your-feature`)
5. Open a Pull Request

Licensed under the **ISC** License (as specified in `backend/package.json`).

---

## Author

- **Name:** `[PLACEHOLDER: Your Name]`
- **GitHub:** `[PLACEHOLDER: https://github.com/your-username]`
- **LinkedIn:** `[PLACEHOLDER: https://linkedin.com/in/your-profile]`
- **Email:** `[PLACEHOLDER: your.email@example.com]`
