# Security Specification — Félix Vélez Nutrición y Bienestar

## 1. Data Invariants
- Every user profile lives at `/users/{userId}` with NO email/phone fields; PII (`email`, `phone`) is strictly isolated at `/users/{userId}/private/contact`.
- Regular users may create their own profile ONLY with `role: 'prospect'`, `classification: 'nuevo_prospecto'`, `progressPercent: 0`, `completedLessonsCount: 0`, and `active: true`. They CANNOT self-assign `admin`, `superadmin`, or `partner` roles.
- Admin role requires either verified superadmin email (`quiricojuanalexander@gmail.com` with `email_verified == true`) OR an existing grant document at `/admins/{request.auth.uid}`.
- Public lead submissions in `/leads/{leadId}` are write-only for unauthenticated/non-admin callers; reading, listing, updating, and deleting leads are strictly restricted to Admins/Superadmins.
- Referral lookup uses `/referralDirectory/{code}` containing only `{ code, ownerUid, ownerName, active }` — zero PII.
- Invitations list queries MUST restrict `resource.data.referrerUid == request.auth.uid` (or `isAdmin()`).
- User progress records in `/userProgress/{progressId}` enforce `uid == request.auth.uid` on both writes and list queries.
- All string fields enforce explicit `.size() <= maxLength` boundaries synchronized with `firebase-blueprint.json`.
- All path IDs enforce `isValidId()` (`^[a-zA-Z0-9_\-]+$`, `size <= 128`).
- All timestamp fields use server `request.time`.

## 2. "Dirty Dozen" Attack Payloads
1. Self-elevation on signup: `{ uid: "u1", role: "superadmin", classification: "socio_activo", ... }` -> DENIED.
2. Shadow field injection on user profile: `{ ..., isVerified: true }` -> DENIED via `keys().hasOnly(...)`.
3. Cross-user PII read: User A reads `/users/userB/private/contact` -> DENIED.
4. Blanket leads scraping: Unauthenticated or prospect lists `/leads` -> DENIED.
5. Unverified email admin spoof: `email == "quiricojuanalexander@gmail.com"` with `email_verified: false` -> DENIED.
6. ID poisoning: Creating `/leads/${"a".repeat(200)}` -> DENIED via `isValidId()`.
7. Cross-user progress overwrite: User A updates `/userProgress/userB_lesson1` -> DENIED.
8. Non-admin modifying products/lessons/knowledgeBase -> DENIED.
9. Oversized lead notes (10KB payload) -> DENIED via `.size() <= 1500`.
10. Cross-user invitation scraping: Partner A queries `/invitations` where `referrerUid == partnerB` -> DENIED.
11. Modifying immutable `createdAt` or `uid` on profile update -> DENIED via `affectedKeys().hasOnly(...)` and equality check.
12. Fake timestamp injection on create (`createdAt: 2020-01-01`) -> DENIED via `incoming().createdAt == request.time`.
