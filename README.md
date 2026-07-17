# Job Search Platform
This is api project
A full-stack job seeker platform with React, Spring Boot microservices, Eureka discovery, API Gateway, JWT authentication, OpenAPI docs, and MongoDB.

## What Is Included

- `frontend`: React app for job search, profile management, applications, recruiter communication, and interview scheduling.
- `backend/eureka-server`: Spring Cloud Netflix Eureka registry.
- `backend/api-gateway`: Spring Cloud Gateway entry point with CORS and route configuration.
- `backend/auth-service`: JWT auth with Spring Security and MongoDB-backed users.
- `backend/profile-service`: Job seeker profile and skill showcase management.
- `backend/job-service`: Job listing search and employer job publishing.
- `backend/application-service`: Skill matching, ranked applications, automatic shortlisting, and email notifications.
- `backend/scheduler-service`: Employer interview scheduling.

## Prerequisites

- Java 17+
- Maven 3.9+
- Node.js 20+
- Docker Desktop, for MongoDB

## Run Locally

Start MongoDB:

```powershell
docker compose up -d
```

Start services in separate terminals:

```powershell
cd backend\eureka-server
mvn spring-boot:run

cd backend\api-gateway
mvn spring-boot:run

cd backend\auth-service
mvn spring-boot:run

cd backend\profile-service
mvn spring-boot:run

cd backend\job-service
mvn spring-boot:run

cd backend\application-service
$env:RESEND_API_KEY="your_resend_api_key"
$env:RESEND_FROM_EMAIL="onboarding@resend.dev"
mvn spring-boot:run

cd backend\scheduler-service
mvn spring-boot:run
```

Start the frontend:

```powershell
cd frontend
corepack pnpm install
corepack pnpm dev
```

Open:

- Frontend: `http://localhost:5173`
- API Gateway: `http://localhost:8080`
- Eureka: `http://localhost:8761`
- OpenAPI docs per service: `http://localhost:<service-port>/swagger-ui.html`

## Core API Routes Through Gateway

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/jobs`
- `POST /api/jobs`
- `GET /api/profiles/{userId}`
- `PUT /api/profiles/{userId}`
- `POST /api/profiles/{userId}/resume`
- `GET /api/profiles/{userId}/resume`
- `POST /api/applications`
- `POST /api/applications/match`
- `GET /api/applications/user/{userId}`
- `GET /api/applications/recruiter/{email}/ranked`
- `GET /api/applications/recruiter/{email}/shortlisted`
- `GET /api/applications/job/{jobId}/ranked`
- `POST /api/interviews`
- `GET /api/interviews/candidate/{candidateId}`

## Demo User Flow

1. Register as `SEEKER` or `EMPLOYER`.
2. Search jobs by domain, keyword, location, or work mode.
3. Save profile details and skills, then upload a PDF or DOCX resume up to 5 MB.
4. The employer posts a job with required skills and a minimum match percentage.
5. Applying calculates and stores matched skills, missing skills, match percentage, and ranking score.
6. Candidates meeting the job threshold are automatically shortlisted and emailed.
7. Recruiters review candidates ranked by highest score, accept shortlisted candidates, and schedule interviews.

## Skill Matching API

```http
POST /api/applications/match
Content-Type: application/json

{
  "requiredSkills": ["Java", "Spring Boot", "MySQL", "REST API", "Docker"],
  "candidateSkills": ["Java", "Spring Boot", "MySQL"]
}
```

```json
{
  "percentage": 60,
  "rankingScore": 60,
  "matchedSkills": ["Java", "Spring Boot", "MySQL"],
  "missingSkills": ["REST API", "Docker"]
}
```
