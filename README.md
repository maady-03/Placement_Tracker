
# PrepTech – Placement Preparation Platform

PrepTech is a full-stack placement preparation platform designed to help students manage their placement journey through a unified dashboard. It brings application tracking, coding progress, contest schedules, portfolio management, and AI-powered job description analysis into one application.

## Overview

During placement season, students manage applications across campus portals, referrals, and company career pages while maintaining their coding practice across multiple platforms.

PrepTech addresses this problem by providing a centralized platform to organize placement preparation activities and monitor progress.

### Key Capabilities

- Track job applications through a structured 7-stage application pipeline.
- Aggregate coding statistics from LeetCode, Codeforces, CodeChef, and GeeksforGeeks.
- Monitor DSA activity through a 365-day heatmap.
- View upcoming competitive programming contests.
- Maintain a professional portfolio with skills, projects, and developer profiles.
- Analyze job descriptions using AI and evaluate skill compatibility.
- Monitor application progress, deadlines, and interview updates.

## Live Demo

| Resource | Link |
|---|---|
| Live Application | https://prep-tech-vercel-frontend.vercel.app |
| Backend API | https://maady-03-prep-tech-vercel-backend.onrender.com |

**Note:** The backend is hosted on Render's free tier. The first request after a period of inactivity may take approximately 30–60 seconds.

## Features

### 1. Authentication and User Onboarding

- Secure authentication using JWT-based sessions.
- HTTP-only cookie-based token storage.
- Password hashing using bcrypt.
- Protected routes with authentication and profile-completion checks.
- Five-step onboarding process to collect academic information.

### 2. Application Tracking

A centralized application management system with a seven-stage pipeline:

- Wishlist
- Applied
- Online Assessment
- Interview
- Offer
- Rejected
- Withdrawn

Additional functionality:
- Application status tracking.
- Application history and timeline.
- Interview round notes.
- Search and filtering.
- Server-side pagination.
- Deadline monitoring.

### 3. Company Directory

- Maintain a directory of companies.
- Automatically retrieve company logos using logo.dev.
- Track the number of applications associated with each company.
- Manage company information.
- Prevent deletion of companies associated with existing applications.

### 4. DSA Analytics

Integrates coding activity from four platforms:

- LeetCode
- Codeforces
- CodeChef
- GeeksforGeeks

Features include:
- Combined coding activity heatmap covering 365 days.
- Coding streak statistics.
- Difficulty-wise problem distribution.
- Topic-wise analytics.
- Recent accepted submissions.
- Automatic synchronization when stored data becomes older than six hours.

### 5. Contest Calendar

- Displays upcoming programming contests.
- Integrates contest information from LeetCode, Codeforces, and CodeChef.
- Provides weekly and daily calendar views.
- Supports list-based contest viewing.
- Caches contest information for 30 minutes.

### 6. Portfolio Management

- Manage technical skills and developer profiles.
- Add and categorize projects.
- Upload project images.
- Select a featured project.
- Generate a resume-style profile preview.

### 7. AI-Powered Job Description Analyzer

The AI analyzer evaluates a job description against the user's profile and projects.

It provides:
- Job compatibility score (0–100).
- Overall evaluation.
- Matched skills.
- Missing skills.
- Identified strengths.
- Recommended next steps.

**AI Integration:**
- Google Gemini as the primary AI provider.
- Groq as a fallback provider.
- Structured JSON responses for consistent output.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4 |
| Routing | React Router v7 |
| UI and Animation | Framer Motion, Lucide React, Lenis |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JWT, bcrypt, HTTP-only cookies |
| AI Integration | Google Gemini, Groq |
| External APIs | LeetCode GraphQL, Codeforces REST, CodeChef, GeeksforGeeks |
| Deployment | Vercel, Render |

## System Architecture

The backend follows a layered architecture:

**Routes → Controllers → Services → Models**

Each layer has a separate responsibility:

- Routes define API endpoints and connect them to controllers.
- Controllers handle incoming HTTP requests and responses.
- Services contain business logic and external integrations.
- Models define database schemas and data structures.

The application uses a centralized error-handling mechanism with `asyncHandler`, `ApiError`, and an error handler.

### High-Level Architecture

```mermaid
flowchart TD
    A["React Frontend"] -->|"HTTP Requests"| B["Express Server"]
    B --> C["Authentication Middleware"]
    C --> D["Controllers"]
    D --> E["Service Layer"]
    E --> F[("MongoDB")]
    E --> G["External Coding Platforms"]
    E --> H["Gemini AI"]
    H --> I["Groq Fallback"]
```

### Database Models

The application uses the following primary data models:

- User
- Application
- Company
- DsaProfile
- Project

Application status changes are maintained through an embedded timeline to preserve application history.

## Project Structure

```text
PrepTech/
│
├── backend/
│   ├── app.js
│   ├── index.js
│   ├── test-llm.js
│   │
│   ├── public/
│   │   └── uploads/
│   │
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── services/
│       │   └── platforms/
│       └── utils/
│
├── documentation/
│
└── frontend/
    ├── vercel.json
    │
    └── src/
        ├── api/
        ├── auth/
        ├── components/
        ├── context/
        ├── hooks/
        ├── landing/
        ├── layouts/
        ├── pages/
        └── utils/
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Node.js 18 or newer
- npm
- MongoDB Atlas or a local MongoDB instance

Optional API credentials:

- Google Gemini API key
- Groq API key
- logo.dev token

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>

cd PrepTech
```

### 2. Install Dependencies

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory.

**backend/.env**

```env
DB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

NODE_ENV=development

LOGO_DEV_TOKEN=your_logo_dev_token

GEMINI_API_KEY=your_gemini_api_key

GROQ_API_KEY=your_groq_api_key
```

Create a `.env` file inside the frontend directory.

**frontend/.env**

```env
VITE_API_URL=http://localhost:3000
```

**Important:** The backend and frontend must use the correct API base URL. The frontend API configuration also reads its base URL from `frontend/src/api/config.js`.

### 4. Run the Application

Start the backend:

```bash
cd backend
npm run dev
```

The backend will run at:

```text
http://localhost:3000
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

Open the frontend URL in your browser, register an account, and complete the onboarding process.

## API Reference

All API routes except registration and login require authentication through the JWT cookie.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create a new account |
| POST | `/login` | Authenticate a user |
| POST | `/logout` | Log out and clear the session |

### Profile and Uploads

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/profile/me` | Retrieve current user information |
| PUT | `/api/profile/me` | Update user profile |
| GET | `/api/profile/preview` | Generate resume-style profile preview |
| POST | `/api/upload` | Upload profile or project images |

### Companies

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/companies` | Create a company |
| GET | `/api/companies` | Retrieve companies |
| GET | `/api/companies/:id` | Retrieve company details |
| PUT | `/api/companies/:id` | Update company information |
| DELETE | `/api/companies/:id` | Delete a company |

### Applications and Dashboard

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/applications` | Create an application |
| GET | `/api/applications` | Retrieve applications |
| GET | `/api/applications/roles` | Retrieve role suggestions |
| GET | `/api/applications/:id` | Retrieve application details |
| PUT | `/api/applications/:id` | Update application information |
| PATCH | `/api/applications/:id/status` | Update application status |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/dashboard/stats` | Retrieve dashboard statistics |

### DSA and Contests

| Method | Endpoint | Description |
|---|---|---|
| PUT | `/api/dsa/platforms` | Save coding platform handles and initiate synchronization |
| GET | `/api/dsa/platforms` | Retrieve linked platform handles |
| GET | `/api/dsa/stats` | Retrieve DSA statistics |
| POST | `/api/dsa/sync` | Trigger manual synchronization |
| GET | `/api/dsa/daily-challenge` | Retrieve LeetCode daily challenge |
| GET | `/api/dsa/recent-submissions` | Retrieve recent accepted submissions |
| GET | `/api/dsa/contests/upcoming` | Retrieve upcoming contests |
| GET | `/api/contests/upcoming` | Retrieve upcoming contests |

### Projects and AI

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create a project |
| GET | `/api/projects` | Retrieve projects |
| PUT | `/api/projects/:id` | Update a project |
| DELETE | `/api/projects/:id` | Delete a project |
| POST | `/api/ai/analyze-jd` | Analyze a job description |

## Engineering Highlights

### 1. Resilient Multi-Platform Synchronization

The application integrates multiple coding platforms, each having different API structures and response formats.

To improve synchronization reliability:

- Uses `Promise.allSettled` to handle independent platform requests.
- Implements request timeouts using `fetchWithTimeout`.
- Includes retry handling for failed requests.
- Uses a six-hour synchronization window to reduce unnecessary requests.

### 2. AI Integration with Fallback Mechanism

The AI analyzer uses Google Gemini as its primary provider and Groq as a fallback.

- Structured JSON responses.
- Response validation.
- Request timeout handling.
- Retry handling for transient errors.
- Automatic provider fallback.

### 3. Secure Authentication

- JWT-based authentication.
- HTTP-only cookie storage.
- Secure cookie configuration for production.
- Centralized authentication middleware.
- Global handling of unauthorized API responses.

### 4. Application History Management

Application status changes are recorded through a dedicated status-update endpoint.

The application timeline maintains a history of status changes, providing a clear record of the application lifecycle.

### 5. Backend Error Handling

The backend uses a centralized error-handling architecture.

- `asyncHandler` for asynchronous controller execution.
- `ApiError` for structured application errors.
- Centralized error middleware for consistent responses.

## Deployment

The application is deployed using:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |

The frontend communicates with the backend through configured API endpoints.

## Future Improvements

Planned improvements include:

- Public shareable user profiles.
- Email and push notifications for application deadlines and coding contests.
- Redis caching and background job processing for DSA synchronization.
- Cloud-based image storage using S3 or Cloudinary.
- Rate limiting and CSRF protection for authentication routes.
- Unit and integration testing using Jest and Supertest.
- API configuration standardization.

## Contributing

Contributions and suggestions are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.

```bash
git checkout -b feature/your-feature
```

3. Commit your changes.

```bash
git commit -m "Add your feature"
```

4. Push the branch.

```bash
git push origin feature/your-feature
```

5. Open a Pull Request.

## License

This project is distributed under the ISC License.

## Author

**Manas Verma**

- GitHub: https://github.com/maady-03
- LinkedIn: https://www.linkedin.com/in/manas-vermaa/
