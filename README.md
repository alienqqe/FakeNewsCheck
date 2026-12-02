# Fake News Check

Fake News Check is a full-stack fact-checking MVP. Users can paste an article URL, paste article text, or check a single claim. The app searches the web for evidence, sends claim/evidence pairs to a Python NLI model service, and stores authenticated users' fact-check history.

## Tech Stack

- **Frontend:** Next.js, React, TypeScript, Zustand, React Query, Tailwind CSS
- **Backend API:** ASP.NET Core Web API, JWT auth, HttpOnly refresh-token cookies
- **Database:** PostgreSQL, tested with Neon
- **Model service:** FastAPI, Hugging Face Transformers, DeBERTa NLI model
- **Web search:** Tavily API

## Architecture

```text
Next.js frontend
  -> ASP.NET Core API
      -> Tavily web search
      -> FastAPI model service
      -> PostgreSQL history/auth database
```

## Features

- Register, log in, refresh session, and log out
- Check article URLs
- Check pasted article text
- Check a single claim
- Retrieve supporting/refuting evidence from web search
- Verify claims with an NLI model
- Save and view fact-check history
- Delete history items

## Prerequisites

Install:

- Node.js
- .NET SDK
- Python 3.10+
- PostgreSQL database, for example Neon
- Tavily API key

## Environment Setup

### Frontend

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:5105
```

### Backend

Create `FakeNewsWebApp/appsettings.Development.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=your-host;Database=your-db;Username=your-user;Password=your-password;SSL Mode=Require"
  },
  "Frontend": {
    "BaseUrl": "http://localhost:3000"
  },
  "ModelService": {
    "BaseUrl": "http://localhost:8000"
  },
  "Tavily": {
    "ApiKey": "your-tavily-api-key"
  },
  "Jwt": {
    "Secret": "use-a-long-random-secret-for-local-dev",
    "Issuer": "FakeNewsWebApp",
    "Audience": "FakeNewsFrontend",
    "AccessTokenMinutes": "15"
  }
}
```

Do not commit `.env.local` or `appsettings.Development.json`.

### Hugging Face Space Wake-Up

When hosting the model on a Hugging Face Docker Space, configure these variables
on the .NET backend (for example, in Render's Environment settings):

```env
HuggingFace__Token=your-fine-grained-token
HuggingFace__SpaceId=sichkadenys/fake-news-model
ModelService__BaseUrl=https://sichkadenys-fake-news-model.hf.space
```

Grant the token read/write access only to the selected Space. Keep it on the
backend; never commit it or put it in a `NEXT_PUBLIC_` variable. These settings
are optional when running the model locally. For local testing against a Space,
the equivalent configuration keys are `HuggingFace:Token` and
`HuggingFace:SpaceId`, which can be set using .NET User Secrets.

Before searching for evidence, the backend checks the Space runtime. If it is
`SLEEPING`, it requests a restart and returns HTTP 503 with a message that model restart was requested, and asking user to wait for the restart.
Starting/building Spaces return "The model is starting. Please wait for startup
to finish, then try again."
Running and manually paused spaces are not restarted.

After a model startup/unavailable response, the open page checks
`GET /api/model/status` every ten seconds and shows a ready notice when loading
finishes. Polling stops on readiness, a configuration error ,after five minutes, or when the form unmounts. The API probes the model service's `GET /ready` endpoint, which initializes the
model once before returning `{"ready": true}`.


## Database

The backend expects these tables:

- `users`
- `refreshTokens`
- `factChecks`

The C# entity models are in `FakeNewsWebApp/models`.

## Run Locally

Open three terminals.

### 1. Start the model service

```bash
cd model-service
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

The first run can take a while because the Hugging Face model is downloaded.

Test it:

```bash
curl http://localhost:8000/health
```

### 2. Start the .NET API

```bash
cd FakeNewsWebApp
dotnet run
```

The API should run on:

```text
http://localhost:5105
```

Test it:

```bash
curl http://localhost:5105/api/predictions/search-test?query=EU%20petrol%20cars%202035
```

### 3. Start the frontend

From the project root:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## Useful Commands

```bash
npm run build
npm run lint
dotnet build FakeNewsWebApp.sln
```

## API Overview

Auth:

```text
POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
GET  /api/auth/me
```

Fact checking:

```text
POST /api/predictions/fact-check-url
POST /api/predictions/fact-check-text
POST /api/predictions/fact-check-claim
GET  /api/model/status
```

History:

```text
GET    /api/history
GET    /api/history/{id}
DELETE /api/history/{id}
```

Model service:

```text
GET  /health
GET  /ready
POST /verify
```

## Notes

- Some news sites block scraping. If URL extraction fails, paste the article text instead.
- The model does not "know truth" by itself. It checks whether retrieved evidence supports, refutes, or does not prove a claim.
- Search quality affects verdict quality.
- For production, use HTTPS and keep the refresh token cookie `HttpOnly`, `Secure`, and `SameSite=None` when frontend and backend are on different domains.

## Deployment Idea

A simple portfolio deployment:

- Frontend: Vercel
- .NET API: Render, Fly.io, or Azure Container Apps
- FastAPI model service: Render, Fly.io, or Hugging Face Spaces
- Database: Neon

Set production environment variables instead of committing secrets.
