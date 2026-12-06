# EDUVAI Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only PII & Account Isolation**: Every `/users/{userId}` document contains PII (`phone`, `email`, `name`, `school`) and can only be read by its verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) or a verified admin (`isAdmin()`). Cross-user `get` and `list` are forbidden for non-admin users.
2. **No Self-Assigned Privilege Escalation**: Newly created `/users/{userId}` documents must have `role == 'student'` unless created by an existing admin, and `role` is immutable on owner updates.
3. **Master Gate Enforcement**: All subcollections under `/users/{userId}` (`tryOutAttempts`, `studyTasks`, `aiSessions`, `notifications`, `mentoringBookings`, `appData`) verify parent existence via `exists(/databases/$(database)/documents/users/$(userId))` and bind `uid == userId == request.auth.uid`.
4. **Immutable Records & Terminal Locking**: Submitted Try Out attempts (`tryOutAttempts`) cannot be modified or deleted after creation. Mentoring bookings cannot be modified once `status == 'Selesai'`.
5. **Server Timestamp & Path Hardening**: All `createdAt` and `updatedAt` timestamps must equal `request.time`. All document IDs are validated against `^[a-zA-Z0-9_\-]+$` with `<= 128` characters.
6. **1-Phone-1-Account Enforcement**: Every `/users/{userId}` document must bind a valid Indonesian mobile number (`^08[1-9][0-9]{7,11}$`) and its deterministic SHA-256 `phoneHash`, atomically verified against `/phoneClaims/{phoneHash}` via `getAfter()` and `!exists()`. Once bound, `phone` and `phoneHash` are immutable by non-admin users, and `list` on `/phoneClaims` is denied.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated User Read**: Unauthenticated client calls `getDoc(doc(db, 'users', 'uid-1'))` -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: Signed-in Student A (`uid-a`) reads `/users/uid-b` -> `PERMISSION_DENIED`.
3. **Blanket User List Scraping**: Signed-in Student A queries `collection(db, 'users')` -> `PERMISSION_DENIED`.
4. **Role Self-Escalation on Create**: Student A creates `/users/uid-a` with `role: 'admin'` -> `PERMISSION_DENIED`.
5. **Role Self-Escalation on Update**: Student A updates `/users/uid-a` changing `role` from `'student'` to `'admin'` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: Student A writes `/users/uid-a` with extra key `isAdminOverride: true` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: Student A creates `/users/uid-a` with client-provided `createdAt` instead of `serverTimestamp()` -> `PERMISSION_DENIED`.
8. **Negative Quota Tampering**: Student A updates `/users/uid-a` setting `quotaUsage.tryOutUsed: -5` -> `PERMISSION_DENIED`.
9. **Path Poisoning (Oversized / Invalid ID)**: Client writes `/users/uid-a/studyTasks/bad$id..1` -> `PERMISSION_DENIED`.
10. **Try Out Attempt Tampering**: Student A updates score on `/users/uid-a/tryOutAttempts/att-1` -> `PERMISSION_DENIED`.
11. **Non-Admin Quota Config Write**: Student A writes `/config/quotas` -> `PERMISSION_DENIED`.
12. **Unverified Email Spoofing**: Client token has `email: 'shwrumii1212@gmail.com'` with `email_verified: false` -> `PERMISSION_DENIED`.
13. **Duplicate Phone Claim Hijack**: Student B attempts to claim an already-existing `/phoneClaims/{phoneHash}` or update `phone` after binding -> `PERMISSION_DENIED`.
