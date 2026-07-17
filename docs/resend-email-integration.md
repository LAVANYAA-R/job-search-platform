# Resend Email API Integration

This project uses Resend's REST API for recruiter and interview emails. It does not require SMTP credentials or personal mailbox passwords.

## Environment Variables

Set these before starting `application-service` and `scheduler-service`:

```powershell
$env:RESEND_API_KEY="your_resend_api_key"
$env:RESEND_FROM_EMAIL="onboarding@resend.dev"
```

For a verified production sender, replace `RESEND_FROM_EMAIL` with a Resend-verified domain sender, for example:

```text
careers@yourdomain.com
```

## Services Using Resend

```text
backend/
  application-service/
    src/main/java/com/jobsearch/applications/EmailService.java
    src/main/resources/application.yml
  scheduler-service/
    src/main/java/com/jobsearch/scheduler/EmailService.java
    src/main/java/com/jobsearch/scheduler/InterviewController.java
    src/main/resources/application.yml
```

## API Request Sent To Resend

Endpoint:

```http
POST https://api.resend.com/emails
Authorization: Bearer <RESEND_API_KEY>
Content-Type: application/json
```

Sample body:

```json
{
  "from": "Job Search Platform <onboarding@resend.dev>",
  "to": ["candidate@example.com"],
  "subject": "Interview Scheduled - Job Search Platform",
  "html": "<div>Interview details...</div>"
}
```

Sample successful response:

```json
{
  "id": "email_id_from_resend"
}
```

## Postman Test

1. Create a new `POST` request.
2. URL: `https://api.resend.com/emails`
3. Headers:
   - `Authorization`: `Bearer your_resend_api_key`
   - `Content-Type`: `application/json`
4. Body:

```json
{
  "from": "Job Search Platform <onboarding@resend.dev>",
  "to": ["your_test_email@example.com"],
  "subject": "Resend test from Job Search Platform",
  "html": "<h1>Email test</h1><p>This confirms Resend is configured.</p>"
}
```

5. Send the request.
6. A `200` response with an email `id` means the API key and sender are working.

## Local Application Test

1. Start MongoDB, Eureka, Gateway, `application-service`, and `scheduler-service`.
2. Register a recruiter and a seeker.
3. Recruiter posts a job.
4. Seeker applies with a resume and matching skills.
5. Recruiter accepts the applicant.
6. Recruiter schedules an interview.
7. `scheduler-service` sends the interview email through Resend.

## Failure Behavior

Email delivery is non-blocking for the main workflow:

- If `RESEND_API_KEY` is missing, the service logs a warning and skips email.
- If Resend returns a non-2xx status, the service logs the status/body.
- If the HTTP call fails, the exception is caught and logged.
- Interview scheduling and application status updates do not crash because of email API failures.
