# English BD Firestore Security Specification

## 1. Data Invariants
1. **Owner Isolation**: A student profile (`/users/{userId}`) and all private subcollections (`bookmarks`, `vocab_folders`, `quiz_results`, `translation_history`, `speaking_sessions`) can only be read or written by the authenticated owner (`request.auth.uid == userId && email_verified == true`) or a verified Admin.
2. **No Self-Escalation**: Users cannot assign themselves admin roles (`/admins/{userId}` is writable only by an existing verified Admin) or upgrade their own `subscriptionTier` from `free` to `premium`.
3. **Immutable Audit Fields**: `uid` and `createdAt` cannot be modified after creation, and `createdAt`/`updatedAt` must equal `request.time`.
4. **Public CMS Isolation**: Published educational items (`courses`, `lessons`, `vocabulary`, `grammar_topics`, `conversations`, `quizzes`) are readable publicly only when `published == true` (or by Admins), and writable strictly by Admins.
5. **Strict Payload Boundaries**: Every string and array validates `.size()` and strict key allowlists (`hasAll` / `hasOnly` on create, `affectedKeys().hasOnly` on update) to prevent shadow fields and Denial-of-Wallet attacks.

## 2. Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/victimUid`.
2. Authenticated non-owner read of `/users/victimUid` (PII leak attempt).
3. Authenticated user creating `/users/myUid` with `subscriptionTier: "premium"`.
4. Authenticated user updating `/users/myUid` with a shadow field `isAdmin: true`.
5. Authenticated user creating `/admins/myUid` to escalate privileges.
6. Unverified email user (`email_verified: false`) attempting admin override using spoofed email.
7. Non-owner listing `/feedback` without admin role.
8. Student creating a bookmark with mismatched `uid` (`uid: "someoneElse"`).
9. Student injecting a 5KB document ID into `/users/myUid/bookmarks/{longId}`.
10. Non-admin trying to publish/delete a lesson in `/lessons/{id}`.
11. User trying to read an unpublished draft lesson (`published: false`) without admin privileges.
12. Client passing forged `createdAt` timestamp not equal to `request.time`.
