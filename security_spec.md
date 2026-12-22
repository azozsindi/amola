# Security Specification — NFC Keepsake Firestore Rules

## 1. Data Invariants
1. **Owner-Only Mutations**: Only a verified authenticated user (`request.auth.token.email_verified == true`) who owns the parent keepsake (or the bootstrapped owner `AzozSindi23@gmail.com`) may create, update, or delete keepsake content, songs, or letters.
2. **Public NFC Read-Only Access**: An NFC card recipient scanning the card on her phone can read (`get` on `keepsakes/{keepsakeId}`, `get`/`list` on `songs` and `letters`) ONLY when the parent keepsake explicitly has `isPublic == true`. No PII (email, phone, address) is stored in any collection.
3. **Master Gate & Relational Integrity**: Every song and letter in `/keepsakes/{keepsakeId}/songs/{songId}` and `/keepsakes/{keepsakeId}/letters/{letterId}` MUST reference an existing parent keepsake (`getAfter` on create, `get` on update/delete) whose `ownerId` matches `request.auth.uid` (or bootstrapped owner), and `data.keepsakeId == keepsakeId`.
4. **Immutable Fields & Temporal Integrity**: `ownerId`, `keepsakeId`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
5. **Strict Keys & Volumetric Bounds**: All documents enforce `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update, with strict `.size()` bounds on every string and numeric range checks on `orderIndex`.

## 2. The Dirty Dozen Adversarial Payloads
1. **Unauthenticated Write**: Anonymous client attempts `setDoc('/keepsakes/main', ...)`. -> MUST DENY.
2. **Shadow Field Injection**: Owner attempts to create a keepsake with extra ghost field `isAdmin: true`. -> MUST DENY.
3. **Identity Spoofing**: Signed-in user A creates `/keepsakes/main` with `ownerId: 'user-B'`. -> MUST DENY.
4. **Unverified Email Admin Spoof**: Token with `email: 'AzozSindi23@gmail.com'` and `email_verified: false` attempts update. -> MUST DENY.
5. **Immutable Owner Tampering**: Owner attempts to update `ownerId` on `/keepsakes/main`. -> MUST DENY.
6. **Client Timestamp Forgery**: Owner sends past `createdAt` or `updatedAt != request.time`. -> MUST DENY.
7. **Orphaned Song Creation**: User creates `/keepsakes/nonexistent/songs/s1` where parent does not exist. -> MUST DENY.
8. **Cross-Keepsake Song Hijack**: Non-owner attempts to add a song into owner's `/keepsakes/main/songs/s99`. -> MUST DENY.
9. **Path ID Poisoning**: User attempts `create` with a 500-character invalid `songId` containing spaces/slashes. -> MUST DENY.
10. **Denial of Wallet Oversized Letter**: Owner sends a `body` string of 10,000 characters (limit 4,000). -> MUST DENY.
11. **Value Poisoning on Update**: Owner sends `orderIndex: "not-a-number"` or `youtubeUrl: "javascript:alert(1)"`. -> MUST DENY.
12. **Blanket Collection Enumeration**: Anonymous user attempts `list` on `/keepsakes` collection. -> MUST DENY.
