/**
 * Security Rules Verification Suite (Dirty Dozen Adversarial Payloads)
 * Documents expected PERMISSION_DENIED outcomes for every attack vector in security_spec.md.
 */

export interface AdversarialCase {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialCase[] = [
  {
    name: '1. Unauthenticated Write to Keepsake',
    operation: 'create',
    path: 'keepsakes/main',
    auth: null,
    payload: { ownerId: 'anon', title: 'Hijack', isPublic: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Shadow Field Injection (isAdmin)',
    operation: 'create',
    path: 'keepsakes/main',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { ownerId: 'owner1', title: 'Valid', isAdmin: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Identity Spoofing (mismatched ownerId)',
    operation: 'create',
    path: 'keepsakes/custom1',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { ownerId: 'userB', title: 'Spoofed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Unverified Email Admin Spoof',
    operation: 'create',
    path: 'keepsakes/main',
    auth: { uid: 'spoof', email: 'azozsindi23@gmail.com', email_verified: false },
    payload: { ownerId: 'spoof', title: 'Unverified' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Immutable ownerId Tampering on Update',
    operation: 'update',
    path: 'keepsakes/main',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { ownerId: 'attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Client Timestamp Forgery',
    operation: 'create',
    path: 'keepsakes/main',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { ownerId: 'owner1', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Orphaned Song Creation (Missing Parent Keepsake)',
    operation: 'create',
    path: 'keepsakes/missing_parent/songs/s1',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { keepsakeId: 'missing_parent', ownerId: 'owner1', title: 'Orphan' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Cross-Keepsake Song Hijack by Non-Owner',
    operation: 'create',
    path: 'keepsakes/main/songs/hijack1',
    auth: { uid: 'stranger', email: 'stranger@example.com', email_verified: true },
    payload: { keepsakeId: 'main', ownerId: 'stranger', title: 'Unauthorized' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Path ID Poisoning',
    operation: 'create',
    path: 'keepsakes/main/songs/invalid id with spaces and $$$',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { keepsakeId: 'main', ownerId: 'owner1', title: 'Bad ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Denial of Wallet Oversized Letter Body (> 4000 chars)',
    operation: 'create',
    path: 'keepsakes/main/letters/huge1',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { keepsakeId: 'main', ownerId: 'owner1', body: 'a'.repeat(5000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Value Poisoning on Update (javascript: URL)',
    operation: 'update',
    path: 'keepsakes/main/songs/song_nasib',
    auth: { uid: 'owner1', email: 'azozsindi23@gmail.com', email_verified: true },
    payload: { youtubeUrl: 'javascript:alert(1)' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Blanket Keepsakes Collection Enumeration',
    operation: 'list',
    path: 'keepsakes',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
];
