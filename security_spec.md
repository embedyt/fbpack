# Flipbar Security Specification (Phase 0)

## 1. Data Invariants
1. A `UserSave` document at `/users/{userId}` can only be read, created, or updated by the authenticated user whose `request.auth.uid == userId` and `incoming().uid == request.auth.uid`.
2. No user can list `/users` or read another user's `/users/{otherId}` save document.
3. No PII (`email`, `phone`, `address`) is stored in `/leaderboard/{userId}` or `/users/{userId}`.
4. Timestamps (`createdAt`, `updatedAt`) are strictly validated against `request.time`; `createdAt` and `uid` are immutable on update.
5. Every string and array field has strict upper size bounds to prevent resource exhaustion attacks.
6. Document IDs `{userId}` must satisfy `isValidId(userId)` (`^[a-zA-Z0-9_\-]+$`, `<= 128` chars).

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/user123`.
2. Authenticated `userA` reading `/users/userB`.
3. Authenticated `userA` listing `/users` collection.
4. `userA` creating `/users/userA` with spoofed `uid: "userB"`.
5. `userA` creating `/users/userA` with a ghost shadow field `isAdmin: true`.
6. `userA` creating `/users/userA` with oversized `displayName` (> 40 chars) or oversized `unlockedSkins` array (> 40 items).
7. `userA` creating `/users/userA` with a forged client `createdAt` timestamp (`!= request.time`).
8. `userA` updating `/users/userA` and mutating `createdAt` or `uid`.
9. `userA` updating `/users/userA` with negative `coins: -500`.
10. `userA` creating `/leaderboard/userB` (impersonation).
11. `userA` creating `/leaderboard/userA` with negative `careerPoints: -1` or shadow field `email: "leak@test.com"`.
12. `userA` writing to any undefined collection `/admin/hacked`.
