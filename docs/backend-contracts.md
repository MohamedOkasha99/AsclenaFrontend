# Asclena — Backend Integration Contracts

Hand this to the backend team alongside `src/types/api.ts` and the service
files under `src/services/`. Field names are **snake_case** everywhere.

## Conventions

- **Base URL** — `VITE_API_BASE_URL`. Empty = same-origin.
- **Auth** — `Authorization: Bearer <access_token>`. Tokens from `/auth/login`
  and `/auth/refresh`.
- **Errors** — `{ code, message, details?, request_id? }`.
- **Pagination** — `{ items, page, page_size, total }`.
- **Timestamps** — ISO-8601 UTC.
- **CORS** — allow preview + production origins; expose `X-Request-Id`.
- **Rate limit** — 429 with `Retry-After`.

## Auth

| Method | Endpoint | Body | Response |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `AuthSession` |
| POST | `/auth/register` | `{ first_name, last_name, email, phone, password }` | `AuthSession` |
| POST | `/auth/refresh` | `{ refresh_token }` | `AuthTokens` |
| POST | `/auth/logout` | — | 204 |
| POST | `/auth/forgot-password` | `{ email }` | `{ ok }` |
| POST | `/auth/reset-password` | `{ token, password }` | `{ ok }` |
| GET  | `/me` | — | `AuthSession` |

## Doctor profile

| Method | Endpoint | Body | Response |
|---|---|---|---|
| GET   | `/me/profile` | — | `DoctorProfile` |
| PATCH | `/me/profile` | `UpdateDoctorProfileInput` | `DoctorProfile` |
| POST  | `/me/avatar` | `{ file_id }` | `DoctorProfile` |

## Dashboard

| Method | Endpoint | Query | Response |
|---|---|---|---|
| GET | `/dashboard/summary` | — | `DashboardSummary` |
| GET | `/dashboard/alerts` | `unread?` | `CriticalAlert[]` |
| GET | `/dashboard/risk-trend` | `range=7d\|30d\|90d` | `{date,high,moderate,low}[]` |

## Patients

| Method | Endpoint | Body / Query | Response |
|---|---|---|---|
| GET    | `/patients` | `page, page_size, search, status` | `Paginated<PatientSummary>` |
| POST   | `/patients` | `CreatePatientDto` | `PatientDetail` |
| GET    | `/patients/:id` | — | `PatientDetail` |
| PATCH  | `/patients/:id` | `UpdatePatientDto` | `PatientDetail` |
| DELETE | `/patients/:id` | — | 204 |
| GET    | `/patients/:id/vitals` | `range=latest\|24h\|7d` | `Vital[]` |

## Episodes & Cases

- `GET/POST/PATCH /patients/:id/episodes` — triage + visit windows
- `GET/POST/PATCH /patients/:id/cases` — long-running case files

## Appointments

- `GET    /appointments?doctor_id&day&status`
- `POST   /appointments`
- `PATCH  /appointments/:id`
- `DELETE /appointments/:id`

## Medications

- `GET    /patients/:id/medications`
- `POST   /patients/:id/medications` body `MedicationDraft`
- `PATCH  /patients/:id/medications/:medId` body `Partial<MedicationDraft>`
- `DELETE /patients/:id/medications/:medId`

## Labs

- `GET  /patients/:id/labs`
- `POST /patients/:id/labs` body `{ name }`
- `POST /labs/:id/result` body `{ value, unit?, reference_range?, result_file_id? }`

## Imaging

- `GET  /patients/:id/imaging`
- `POST /patients/:id/imaging` body `{ modality, body_part, file_ids? }`
- `POST /imaging/:id/report` body `{ text }`

## AI

- `GET  /ai/prompts`
- `GET  /ai/threads?patient_id=`
- `GET  /ai/threads/:id`
- `POST /ai/messages` (non-streaming)
- `POST /ai/chat` (SSE: `data: {"delta":"..."}` … `data: {"done":true}`)
- `POST /ai/analyses` — one-shot analysis on a patient artefact

## Notifications

- `GET  /notifications?unread&limit`
- `POST /notifications/:id/ack`
- `POST /notifications/ack-all`
- WebSocket topic `notifications:{user_id}`

## Uploads (signed URL)

- `POST /uploads/sign` body `{ filename, mime, size }` → `SignedUploadUrl`
- Client PUTs to `url` with `headers`, then sends `file_id` back when
  creating the resource.

## Settings

- `GET/PATCH /me/settings` (per-user)
- `GET/PATCH /org/settings` (admin only)

## RBAC

Roles: `doctor`, `admin`, `nurse`, `lab`, `radiology`, `receptionist`.

Backend MUST send `permissions: string[]` on the session envelope so the UI
never has to encode role→permission mapping. Default fallback mapping lives
in `src/hooks/useAuth.ts`.