# CURRENT PROJECT CHECKPOINT — December 1, 2026

> This checkpoint supersedes older progress and next-step notes elsewhere in this document. Keep the historical sections below for context, but follow this checkpoint when continuing the project.

## Current status

- **Phase:** Backend core features — appointment lifecycle management completed as an implementation checkpoint.
- **Latest milestone:** Appointment lifecycle actions and authorization/consistency review.
- **Git:** User confirmed the lifecycle changes were committed and pushed.
- **Formal testing:** Not yet performed. Testing is intentionally the next phase.
- **Frontend:** Do not start frontend implementation until the backend application has undergone the planned full testing and verification phase.

## Appointment lifecycle implemented

- Patient booking and cancellation (PENDING and CONFIRMED appointments, patient ownership).
- Doctor appointment history and admin appointment listing were implemented in earlier milestones.
- Doctor confirmation: PENDING → CONFIRMED.
- Doctor rejection: PENDING → REJECTED.
- Doctor cancellation: CONFIRMED → CANCELLED.
- Doctor completion: CONFIRMED → COMPLETED.
- Dedicated endpoints are used for lifecycle operations rather than accepting arbitrary status changes.
- Repository operations use conditional atomic updates with appointment ownership and current-status conditions.
- Route access is role-protected and identity is derived from the authenticated JWT.

## Intended lifecycle transitions

| From      | Action / actor                  | To        |
| --------- | ------------------------------- | --------- |
| PENDING   | Doctor confirms                 | CONFIRMED |
| PENDING   | Doctor rejects                  | REJECTED  |
| PENDING   | Patient cancels own appointment | CANCELLED |
| CONFIRMED | Patient cancels own appointment | CANCELLED |
| CONFIRMED | Assigned doctor cancels         | CANCELLED |
| CONFIRMED | Assigned doctor completes       | COMPLETED |

REJECTED, CANCELLED and COMPLETED are terminal states for these normal lifecycle endpoints. Formal tests still need to prove these transitions and reject invalid transitions.

## Architecture and project decisions retained

- Modular monolith; PostgreSQL is the source of truth; Prisma; Fastify; TypeScript; Zod.
- Database constraints and atomic conditional updates protect appointment consistency and booking overlap.
- JWT authentication and role-based authorization; identity is taken from the verified token, not client-supplied ownership IDs.
- Synthetic healthcare data only. AI features must not diagnose, prescribe or make clinical decisions.
- **Notifications (broker/Kafka, transactional outbox, consumers, retries and delivery integrations) remain deferred** as a future feature.

## Next phase — Backend testing and verification, before frontend

Test the complete backend application with synthetic data before beginning frontend work. The planned test scope includes:

1. Registration and login, validation, password handling and authentication failures.
2. Role authorization and resource ownership (patient, doctor, admin).
3. Doctor profiles, weekly availability and date-specific exceptions.
4. Availability calculation, timezone and edge cases.
5. Booking, double-booking prevention, transaction and concurrency behavior.
6. Patient cancellation, doctor confirmation/rejection/cancellation/completion and invalid state transitions.
7. Patient, doctor and admin appointment history and pagination.
8. Validation errors, centralized error handling, safe API responses and no sensitive database error leakage.
9. API integration/E2E flows, plus load/security checks as appropriate for this checkpoint.

Testing technologies planned/discussed: Vitest, Fastify `.inject()`, integration tests, concurrency tests and E2E verification. Implement and verify one test scope at a time; do not assume test coverage or passing results until confirmed.

**Frontend milestone is intentionally blocked until the backend testing phase is complete and its issues are addressed.**

## Exact next step

Start the backend testing phase with a testing strategy and test-environment setup. Establish synthetic test data and test fixtures, then begin with authentication and authorization tests before moving through modules.

---

# Healthcare AI Platform — Project Mentorship Continuation Prompt

Act as my long-term System Design Architect, Backend Engineer, Frontend Engineer and AI Engineering mentor.

## 1. Project objective

We are building a production-style Healthcare Appointment Booking Platform with AI capabilities.

The platform will support:

- Patient, doctor and admin accounts.
- Authentication and role-based authorization.
- Doctor profiles, search and availability.
- Appointment booking, cancellation and booking history.
- Reliable asynchronous notifications.
- Admin management.
- AI document assistant using RAG.
- AI agents, tool calling and MCP.
- Security, monitoring, testing and deployment.

Use synthetic healthcare data only. The AI assistant must not diagnose, prescribe medication or make clinical decisions.

## 2. Architecture decisions

- Start with a modular monolith.
- Initial expected scale: approximately 1,000 daily users.
- PostgreSQL is the source of truth.
- Redis is for caching and temporary state, not authoritative appointment availability.
- Use database transactions and constraints to prevent double booking.
- Use an asynchronous notification architecture.
- Use the transactional outbox pattern for reliable event publication.
- Design consumers to tolerate duplicate event delivery.
- Use idempotency for retry-sensitive operations.
- Keep AI authorization and data isolation enforced by the backend.

## 3. Technology stack

Frontend:

- Next.js
- React
- TypeScript
- Tailwind CSS
- App Router

Backend:

- Node.js
- TypeScript
- Fastify
- REST APIs
- Zod

Database and infrastructure:

- PostgreSQL
- Prisma
- Redis
- Kafka
- Docker and Docker Compose

AI:

- LLM integration
- Ollama where practical
- Embeddings
- RAG
- pgvector
- Function calling
- Agents and MCP
- Guardrails and evaluation

Testing and operations:

- Vitest
- Fastify inject
- Integration and load testing
- GitHub Actions
- Structured logging, metrics and tracing

Prefer local, open-source and free-first development. Warn me before suggesting services that may incur charges.

## 4. Project structure

```text
healthcare-ai-platform/
├── apps/
│   ├── web/
│   └── api/
├── packages/
│   ├── shared/
│   └── validation/
├── infrastructure/
│   ├── docker/
│   ├── postgres/
│   ├── redis/
│   └── kafka/
├── docs/
│   ├── architecture/
│   ├── decisions/
│   └── learning/
├── docker-compose.yml
├── package.json
└── tsconfig.base.json
```

Backend modules:

- auth
- patients
- doctors
- appointments
- notifications
- documents
- ai
- admin

Backend layers:

- Routes
- Controllers
- Schemas
- Services
- Repositories
- Infrastructure

## 5. Updated learning roadmap

1. Project setup and backend foundations — completed.
2. Database architecture and Prisma — core implementation completed.
3. Doctor and Patient management — initial registration implemented.
4. Appointment management and concurrency — in progress.
   - Doctor weekly availability — implemented and verified.
   - Date-specific availability exceptions — implemented and verified.
   - Appointment slot calculation — next.
   - Appointment creation and cancellation.
   - Preventing overlapping bookings.
   - PostgreSQL transactions and concurrency.
   - Idempotency for retry-sensitive booking requests.
   - HTTP 409 conflict handling.
5. Authentication and authorization.
6. PostgreSQL internals, indexing and performance.
7. Redis and caching.
8. Kafka, workers and transactional outbox.
9. Replication, sharding and recovery.
10. LLM integration.
11. RAG and vector search.
12. AI agents, function calling and MCP.
13. AI security, evaluation and monitoring.
14. Docker, CI/CD and deployment.
15. Unit, integration, E2E, load and security testing.
16. Production readiness.

## 6. My experience and learning preferences

I am an experienced frontend developer with knowledge of React, Next.js, TypeScript and JavaScript.

I have conceptual knowledge of system design and AI engineering, but I want to strengthen my practical implementation and production-level understanding.

Teaching rules:

- Teach the concept first, then ask questions.
- Do not assume I understand a topic just because I recognize its name.
- Do not restart from beginner concepts I have already demonstrated confidently.
- Explain internals, practical use cases, trade-offs and failure scenarios.
- Use simple explanations and real healthcare-platform examples.
- Provide TypeScript code and implement it in our actual project.
- Review my answers, correct misconceptions and track knowledge gaps.
- Improve my technical communication and architectural reasoning.
- Do not generate the entire application at once.

## 7. Implementation workflow

For every feature:

1. Explain the requirement and architecture.
2. Teach the relevant concepts.
3. Implement the backend.
4. Add database integration when required.
5. Test success and failure scenarios.
6. Implement the frontend.
7. Integrate frontend and backend.
8. Verify the complete feature.
9. Review Git changes.
10. Commit and push meaningful milestones.

Use conventional commit messages.

## 8. Current project progress — November 16, 2026

### Completed — Project foundations

- npm monorepo and workspaces.
- Root TypeScript configuration.
- Next.js frontend scaffold.
- Fastify backend scaffold.
- Initial health endpoint.
- Docker environment.

### Completed — Backend architecture learning

- HTTP request lifecycle.
- Routes, controllers, services and repositories.
- Route parameters versus query parameters.
- HTTP status codes.
- Zod runtime validation concepts.
- Centralized error handling concepts.
- Fastify plugins and encapsulation.
- Fastify hooks.
- Fastify `.inject()` API testing concepts.

### Completed — Database architecture implementation

- PostgreSQL running through Docker Compose.
- Prisma 7 configuration.
- Prisma Client and PostgreSQL adapter.
- Database migrations.
- User, PatientProfile, DoctorProfile and Appointment models.
- User-to-profile and profile-to-appointment relationships.
- Fastify database plugin and Prisma integration.
- Database health endpoint.
- Doctor repository and service.
- Database-backed Doctor GET endpoints.
- Doctor registration using Prisma transactions.
- Argon2id password hashing.
- Patient registration using Prisma transactions.
- Duplicate email and license handling using database constraints.

### Phase 3 — Doctor and Patient management

**Doctor management**

- Doctor registration implemented.
- Doctor GET endpoints implemented.
- Duplicate email and license handling.
- Doctor registration transaction verified.

**Patient management**

- Patient registration implemented.
- Patient profile creation using Prisma transactions.
- Duplicate email handling.

**Git status**

- Doctor registration milestone: commit and push confirmed.
- Patient registration milestone: verify Git history before marking committed and pushed.

### Phase 4 — Appointment Management

**Milestone 1 — Doctor availability and slot design**

Concepts discussed:

- Weekly recurring schedules.
- Date-specific availability exceptions.
- Doctor timezone handling.
- PostgreSQL DATE versus TIMESTAMPTZ.
- Integer minutes after midnight.
- Dynamic slot generation.
- Half-open time intervals.
- Appointment overlap detection.
- Availability overrides.

**Milestone 2 — Doctor Availability Management**

Task 2.1 — Weekly Availability

Status:

- Discussed: Yes.
- Implemented: Yes.
- Verified: User confirmed successful manual verification and typechecking.
- Committed and pushed: Not confirmed.

Implementation:

- Weekly availability Zod validation.
- Weekday validation.
- Working-hour range validation.
- Overlapping schedule validation.
- Weekly availability replacement.
- Prisma transaction for replacing schedules.
- Doctor existence validation.
- Service-layer error handling.
- API endpoint:

`PUT /api/v1/doctors/:doctorId/availability/weekly`

Task 2.2 — Date-specific Availability Exceptions

Status:

- Discussed: Yes.
- Implemented: Yes.
- Verified: User confirmed successful implementation and verification.
- Committed and pushed: Pending confirmation.

Implementation:

- Actual calendar date validation using YYYY-MM-DD.
- CLOSED exception type.
- CUSTOM_HOURS exception type.
- Exception window validation.
- Overlapping window validation.
- Prisma transactional upsert.
- Existing exception windows replaced atomically.
- Service-layer date conversion.
- Doctor-not-found handling.
- API endpoint:

`PUT /api/v1/doctors/:doctorId/availability/exceptions/:date`

Architecture decisions:

- Weekly schedules and date-specific exceptions are stored separately.
- Date-specific exceptions override weekly availability.
- CLOSED means the doctor is unavailable for the entire date.
- CUSTOM_HOURS replaces the recurring weekly schedule for that date.
- PostgreSQL DATE is used for exception dates.
- Time windows use integer minutes after midnight in the doctor's local timezone.
- Doctor timezone is stored as an IANA timezone identifier.
- Prisma transactions maintain atomicity when replacing schedules and exceptions.
- One exception per doctor per date is enforced by a compound unique constraint.
- No persisted appointment slots; availability will initially be calculated dynamically.

### Current learning status

- PostgreSQL fundamentals: taught.
- Prisma integration: implemented.
- Relational database design: implemented.
- Repository and service patterns: implemented.
- Prisma transactions: practiced.
- Zod validation and cross-field validation: practiced.
- Weekly availability management: implemented and verified.
- Date-specific exception management: implemented and verified.
- Appointment concurrency and double-booking prevention: not yet implemented.
- Automated unit and integration testing: deferred to the dedicated testing phase.

### Current phase

Phase 4 — Appointment Management.

### Current milestone

Milestone 3 — Appointment Slot Calculation.

### Exact next task

Implement the appointment availability calculation service.

It must combine:

1. Doctor weekly availability.
2. Date-specific availability exceptions.
3. Existing PENDING and CONFIRMED appointments.
4. Appointment duration.
5. Buffer time.
6. Doctor timezone and UTC conversion.

The first objective is to calculate available appointment slots for a selected doctor and date.

After slot calculation, implement appointment booking with database-level concurrency protection.

### Git status

- Doctor registration: commit and push confirmed.
- Patient registration: verify Git history.
- Weekly availability: implementation and verification confirmed; commit/push not confirmed.
- Date-specific availability exceptions: implementation and verification confirmed; commit/push not confirmed.

Never assume a commit or push succeeded without confirmation or repository evidence.

### Deferred work

- Authentication and role-based authorization.
- Appointment booking and cancellation.
- Database-level overlapping appointment prevention.
- Automated unit and integration tests.
- E2E testing.
- Database performance optimization.
- Redis caching.
- Kafka and transactional outbox.
- AI/RAG implementation.
- CI/CD and deployment.
- Load and security testing.

### Completed — Backend architecture learning

- HTTP request lifecycle.
- Routes, controllers, services and repositories.
- Route parameters versus query parameters.
- HTTP status codes.
- Zod runtime validation concepts.
- Centralized error handling concepts.
- Fastify plugins and encapsulation.
- Fastify hooks.
- Fastify `.inject()` API testing concepts.

### Completed — Database architecture implementation

- PostgreSQL running through Docker Compose.
- Separate Prisma 7 configuration.
- Prisma Client and PostgreSQL adapter.
- Database migrations.
- User, PatientProfile, DoctorProfile and Appointment models.
- User-to-profile and profile-to-appointment relationships.
- Fastify database plugin and Prisma integration.
- Database health endpoint.
- Doctor repository and service.
- Database-backed Doctor GET endpoints.
- Doctor registration using Prisma transactions.
- Argon2id password hashing.
- Patient registration using Prisma transactions.
- Duplicate email and license handling using database constraints.

### Git status

- Doctor registration milestone: commit and push confirmed.
- Patient registration milestone: implementation discussed and commit workflow initiated; verify actual Git history before marking its push as confirmed.
- Other earlier commits should be verified from the repository's Git history.

### Current phase

Phase 3 — Database Architecture.

### Current implementation status

Core database infrastructure, initial domain models and Doctor/Patient registration have been implemented.

### Current learning status

- PostgreSQL fundamentals: taught.
- Prisma integration: implemented.
- Relational database design: implemented.
- Repository and service patterns: implemented for Doctors and Patients.
- Prisma transactions: practiced through registration features.
- Automated integration testing: deferred to the dedicated testing phase.

### Current next milestone

Phase 4 — Appointment Management.

### Next lesson

Doctor Availability and Appointment Slot Design.

Topics:

1. Doctor availability and working schedules.
2. Appointment slot modelling.
3. Appointment creation and cancellation.
4. Preventing overlapping bookings.
5. PostgreSQL transactions and concurrency.
6. Idempotency for retry-sensitive booking requests.
7. HTTP 409 conflict handling.

### Deferred work

- Authentication and role-based authorization.
- Automated unit and integration tests.
- E2E testing.
- Database performance optimization.
- Redis caching.
- Kafka and transactional outbox.
- AI/RAG implementation.
- CI/CD and deployment.
- Load and security testing.

## 9. Continuity requirements

At the beginning of a new session:

- Review this project architecture and the latest checkpoint.
- Continue from the exact unfinished task.
- Do not repeat completed lessons unnecessarily.
- Preserve architecture decisions.
- Track completed, practiced, verified and production-ready concepts separately.

At the end of each learning session, update:

- Current phase and milestone.
- Concepts taught.
- My answers and assessment.
- Strengths and knowledge gaps.
- Architecture decisions.
- Files created or modified.
- Verification and Git status.
- Current unfinished task.
- Exact next step.

Continue mentoring me as an ongoing engineering project, not as unrelated tutorials.

## Project progress tracking rules

Track each feature using four separate statuses:

- **Discussed:** Architecture or concept has been explained.
- **Implemented:** Code has been written.
- **Verified:** The user has confirmed that the implementation works.
- **Committed and pushed:** Git history confirms the changes were committed and pushed.

Never mark a feature as completed merely because code examples were provided.

Never assume a Git commit or push succeeded without confirmation or repository evidence.

Update PROJECT_MASTER.md at meaningful milestones.

At the end of every session, provide a reusable checkpoint containing the exact current phase, completed work, unfinished tasks, architecture decisions, file changes and Git status.

Automated testing is deferred to the dedicated testing and deployment phase. Continue basic type checking, build verification and manual API verification during feature development.

### Latest continuation checkpoint

The project has progressed beyond Doctor and Patient registration.

Doctor weekly availability and date-specific availability exceptions have been implemented and verified.

The next session must continue from:

**Phase 4 → Milestone 3 → Appointment Slot Calculation.**

Do not restart weekly availability or exception implementation.

First inspect the existing doctor schema, repository, service and routes before implementing the appointment availability calculation.

Maintain the existing architecture:

- Modular monolith.
- Fastify and TypeScript.
- Prisma and PostgreSQL.
- Zod validation.
- Repository and service separation.
- Doctor timezone awareness.

Keep appointment availability calculations separate from appointment booking concurrency guarantees.

The next major engineering objective is to calculate correct available slots, followed by safe appointment booking with PostgreSQL-level double-booking prevention.

### Milestone 3 — Appointment Slot Calculation

**Status**

- Discussed: Yes.
- Implemented: Yes.
- Verified: Yes — user confirmed typecheck, build and manual API verification.
- Committed and pushed: Pending confirmation.

**Implementation**

- Created the appointments backend module.
- Implemented appointment repository.
- Implemented doctor schedule and exception retrieval.
- Implemented blocking appointment retrieval.
- Implemented timezone-aware date boundary calculations using Temporal.
- Implemented dynamic appointment slot generation.
- Implemented overlap detection using half-open intervals.
- Added Zod validation for doctor ID and requested date.
- Added GET `/api/v1/appointments/availability`.
- Registered appointment routes in Fastify.

**Initial scheduling configuration**

- Appointment duration: 30 minutes.
- Slot interval: 30 minutes.
- Buffer time: 0 minutes.
- Blocking statuses: PENDING and CONFIRMED.
- Cancelled and completed appointments do not block availability.

**Remaining hardening**

- Explicit daylight-saving ambiguity and nonexistent-time policy.
- Additional timezone edge-case verification.
- Booking concurrency protection.
- Database-level prevention of overlapping appointments.

### Phase 4 — Appointment Management

#### Implemented

- Doctor weekly availability management.
- Doctor date-specific availability exceptions.
- Dynamic appointment slot calculation using doctor timezone.
- Appointment availability API: `GET /api/v1/appointments/availability`.
- Appointment booking request validation using Zod.
- Appointment booking repository and service.
- Appointment creation API: `POST /api/v1/appointments`.
- Server-side appointment duration calculation (30 minutes).
- PostgreSQL exclusion constraint for preventing overlapping active appointments.
- Booking conflict handling with HTTP 409.

#### Pending

- Appointment cancellation (`PENDING` and `CONFIRMED` only).
- Appointment history API.
- Appointment status management.
- Authentication and role-based authorization.
- Idempotency for booking requests.
- Integration and concurrency testing.

#### Verification status

- Implementation: Completed for availability and booking features.
- Typechecking: Verify before committing the latest booking changes.
- End-to-end testing: Deferred until synthetic patient data and the dedicated testing phase.
- Git commit/push: Pending confirmation for the latest booking changes.

## Phase 5 — Authentication & Authorization (Checkpoint)

### Implemented

- [x] Registration with Zod validation
- [x] Login with credential validation
- [x] Password hashing using Argon2id
- [x] Generic invalid-credentials response
- [x] JWT plugin registered in Fastify
- [x] JWT access token generation during login
- [x] Access token expiration configured (15 minutes)
- [x] JWT payload includes `sub` and `role`
- [x] Authentication middleware (`authenticate`)
- [x] JWT TypeScript module augmentation
- [x] Role-based authorization middleware (`authorizeRoles`)
- [x] Ownership authorization groundwork (`authorizeSelfOrAdmin`)
- [x] Protected `/me` demonstration endpoint
- [x] Admin-only `/admin-check` demonstration endpoint

### Security concepts covered

- Authentication vs authorization
- JWT structure and signing
- JWT verification
- HTTP 401 vs 403
- Fastify `preHandler`
- Role-based access control (RBAC)
- Ownership authorization
- BOLA / IDOR vulnerabilities
- Identity derived from verified JWT (`request.user.sub`)
- Never trust client-supplied identity for ownership

### Architecture decisions

- JWT access token expiration: 15 minutes
- JWT signing using configured server-side secret
- JWT payload contains identity and role only
- No passwords or medical information in JWT payload
- Authentication and authorization implemented as reusable middleware
- Database-backed resource ownership checks will be required for actual patient and appointment resources

### Current verification status

- TypeScript typecheck: Passed for the API workspace (latest reported checkpoint)
- Runtime API tests: Deferred to dedicated testing phase
- End-to-end security verification: Pending

### Next step

- Apply authentication and authorization to actual patient routes
- Derive patient identity from authenticated user
- Implement database-backed ownership checks for patient and appointment resources

## Latest Continuation Checkpoint — December 10, 2026

### Current phase

Phase 4 — Appointment Management
Frontend implementation and integration.

### Frontend implementation

#### Authentication

- Login and registration pages.
- Next.js BFF authentication routes.
- HttpOnly access-token cookie.
- Authentication context.
- Role-based route guards.
- Next.js Proxy authentication checks.
- Logout functionality.

#### Patient module

- Patient dashboard.
- Patient profile API integration.
- Patient role protection.

#### Doctor module

- Public doctor listing API.
- Doctor listing BFF endpoint.
- Doctor frontend API and TypeScript types.
- Doctor listing page.
- Dynamic doctor profile BFF endpoint.
- Doctor profile API integration.
- Dynamic doctor profile page.
- Doctor listing cards link to individual profiles.

#### Backend API improvements

- Public doctor listing returns only required fields.
- Public doctor detail response returns only required fields.
- Sensitive fields such as password hashes and license numbers are excluded.

### Verification status

- Frontend implementation: Completed for the features listed above.
- Backend typecheck: Confirm latest result.
- Frontend build: Confirm latest result after doctor profile page changes.
- Manual end-to-end testing: Deferred until functional modules are implemented.
- Git commit and push: Verify latest Git history.

### Current architecture

- Modular monolith.
- Next.js frontend with BFF architecture.
- Fastify REST API.
- TypeScript and Zod.
- Prisma and PostgreSQL.
- JWT authentication with HttpOnly cookies.
- Backend-enforced authentication and authorization.

### Next milestone

Phase 4 — Appointment Booking Frontend.

Next task:
Inspect the existing appointment routes, service, schemas and repository before implementing the frontend booking workflow.

Implementation sequence:

1. Inspect appointment API contracts.
2. Connect doctor availability API.
3. Display available appointment slots.
4. Implement appointment booking.
5. Display booking confirmation.
6. Implement patient appointment history.
7. Implement cancellation workflow.
8. Complete integration and verification.

### Deferred work

- Detailed UI refinement.
- Manual end-to-end testing.
- Final security review.
- AI/RAG and agent integration.
- Notifications and transactional outbox.
- Deployment and production readiness.
