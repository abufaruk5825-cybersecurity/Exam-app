# 🔒 OEMS Security Policy

## Anti-Cheat Measures

### Client-Side Detection
| Violation | Action |
|---|---|
| Tab switch | Logged + Warning shown to student |
| Fullscreen exit | Logged + Warning + Re-enter fullscreen prompt |
| Copy/Paste attempt | Blocked + Logged |
| Right-click context menu | Disabled during exam |
| Developer tools open | Logged |

### Server-Side Enforcement
- Exam session validated on every answer save
- Time limit enforced server-side (not just client)
- IP address logged per attempt
- Multiple concurrent sessions blocked

## Authentication Security
- Passwords hashed with bcrypt (12 rounds)
- JWT access tokens expire in 15 minutes
- Refresh tokens expire in 7 days
- Brute-force protection: 10 auth attempts / 15 min window
- Session invalidation on logout

## Data Protection
- All API routes require authentication
- Role-based access control (RBAC) on every endpoint
- Exam answers only visible to the student who submitted + instructors of that course
- Sensitive fields (password, tokens) never returned in API responses

## IP Restrictions
Admins can configure IP allow/block lists per institution.

