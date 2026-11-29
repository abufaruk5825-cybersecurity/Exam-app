# 📡 OEMS REST API Reference

> **Base URL:** `http://localhost:5000/api/v1`  
> **Auth:** Bearer token in `Authorization` header

---

## 🔐 Authentication `/auth`

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | ❌ | Register new account |
| POST | `/auth/login` | ❌ | Login → returns tokens |
| POST | `/auth/refresh` | ❌ | Refresh access token |
| POST | `/auth/logout` | ✅ | Logout & invalidate token |
| GET  | `/auth/me` | ✅ | Get current user profile |
| POST | `/auth/forgot-password` | ❌ | Request password reset email |
| POST | `/auth/reset-password` | ❌ | Reset password via token |
| PATCH| `/auth/change-password` | ✅ | Change password (authenticated) |

---

## 👤 Users `/users`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/users` | Admin+ | List all users (paginated) |
| GET | `/users/students` | Instructor+ | List students |
| GET | `/users/instructors` | Admin+ | List instructors |
| GET | `/users/:id` | Admin+ | Get user by ID |
| POST | `/users` | Admin+ | Create user |
| PATCH | `/users/:id` | Admin+ | Update user |
| DELETE | `/users/:id` | Admin+ | Delete user |

---

## 📚 Courses `/courses`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/courses` | All | List courses |
| GET | `/courses/:id` | All | Get course by ID |
| POST | `/courses` | Instructor+ | Create course |
| PATCH | `/courses/:id` | Instructor+ | Update course |
| DELETE | `/courses/:id` | Admin+ | Delete course |

---

## ❓ Questions `/questions`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/questions` | All | List questions (filter by course, type, difficulty) |
| GET | `/questions/:id` | All | Get question |
| POST | `/questions` | Instructor+ | Create question |
| PATCH | `/questions/:id` | Instructor+ | Update question |
| DELETE | `/questions/:id` | Instructor+ | Soft-delete question |

---

## 📝 Examinations `/examinations`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/examinations` | All | List exams |
| GET | `/examinations/:id` | All | Get exam with questions |
| GET | `/examinations/:id/student-view` | Student | Exam for taking (no answers) |
| POST | `/examinations` | Instructor+ | Create exam |
| PATCH | `/examinations/:id` | Instructor+ | Update exam |
| DELETE | `/examinations/:id` | Instructor+ | Delete exam |
| POST | `/examinations/:id/publish` | Instructor+ | Publish exam |
| POST | `/examinations/:id/questions` | Instructor+ | Add questions to exam |

---

## 🖥️ Exam Sessions `/exam-sessions`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| POST | `/exam-sessions/start/:examinationId` | Student | Start exam attempt |
| GET | `/exam-sessions/:attemptId` | Student | Get active session |
| POST | `/exam-sessions/:attemptId/answer` | Student | Save answer |
| POST | `/exam-sessions/:attemptId/submit` | Student | Submit exam |
| POST | `/exam-sessions/:attemptId/anti-cheat` | Student | Log violation event |

---

## ✅ Grading `/grading`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/grading/pending` | Instructor+ | List attempts needing manual grading |
| GET | `/grading/:attemptId` | Instructor+ | Get attempt for grading |
| POST | `/grading/:attemptId/grade` | Instructor+ | Submit manual grades |

---

## 📊 Results `/results`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/results/my` | Student | My exam results |
| GET | `/results/:id` | All | Get result by ID |
| GET | `/results/exam/:examId` | Instructor+ | All results for an exam |

---

## 📈 Analytics `/analytics`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/analytics/dashboard` | All | Role-based dashboard stats |
| GET | `/analytics/exams/:examId` | Instructor+ | Exam performance analytics |
| GET | `/analytics/students/:studentId` | Instructor+ | Student profile analytics |

---

## 🔔 Notifications `/notifications`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/notifications` | All | Get my notifications |
| PATCH | `/notifications/read-all` | All | Mark all as read |
| PATCH | `/notifications/:id/read` | All | Mark one as read |
| DELETE | `/notifications/:id` | All | Delete notification |

---

## 🛡️ Security `/security`

| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/security/logs` | Admin+ | Audit logs |
| GET | `/security/sessions` | Admin+ | Active sessions |
| DELETE | `/security/sessions/:id` | Admin+ | Revoke session |

---

## 📦 Standard Response Format

```json
{
  "success": true,
  "message": "Resource fetched",
  "data": { },
  "meta": {
    "total": 100,
    "page": 1,
    "limit": 10,
    "totalPages": 10,
    "hasNext": true,
    "hasPrev": false
  }
}
```

## ❌ Error Response Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Invalid email address"],
    "password": ["Must contain uppercase, lowercase and a number"]
  }
}
```

## 🔑 HTTP Status Codes Used

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 204 | No Content (delete success) |
| 400 | Bad Request |
| 401 | Unauthorized (no/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 409 | Conflict (duplicate email, etc.) |
| 422 | Validation Error |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

