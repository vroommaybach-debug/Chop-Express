/**
 * Phase 0 Dirty-Dozen Security Rules Specification Test Suite
 * Validates expected PERMISSION_DENIED behavior against firestore.rules invariants.
 * Designed for Firebase Emulator Suite (@firebase/rules-unit-testing).
 */

export interface DirtyDozenScenario {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SCENARIOS: DirtyDozenScenario[] = [
  {
    id: 1,
    name: 'Unauthenticated siteSettings mutation',
    collection: 'siteSettings/main',
    operation: 'update',
    auth: null,
    payload: { whatsappNumber: '2340000000000' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof on menus write',
    collection: 'menus/jollof-test',
    operation: 'create',
    auth: { uid: 'spoof-uid', email: 'junestudioimagineai@gmail.com', email_verified: false },
    payload: { name: 'Spoof Dish' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow field injection on inquiry create',
    collection: 'inquiries/inq-shadow',
    operation: 'create',
    auth: null,
    payload: { status: 'new', isVerified: true, extraHack: 'shadow' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Status shortcutting on inquiry create',
    collection: 'inquiries/inq-status',
    operation: 'create',
    auth: null,
    payload: { status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unauthorized list query on inquiries PII',
    collection: 'inquiries',
    operation: 'list',
    auth: { uid: 'viewer-1', email: 'guest@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Unauthorized single get on inquiries PII',
    collection: 'inquiries/inq-1',
    operation: 'get',
    auth: { uid: 'viewer-1', email: 'guest@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Self-admin privilege escalation on admins collection',
    collection: 'admins/viewer-1',
    operation: 'create',
    auth: { uid: 'viewer-1', email: 'guest@example.com', email_verified: true },
    payload: { uid: 'viewer-1', email: 'guest@example.com', displayName: 'Hacker', grantedBy: 'viewer-1' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Self-role escalation on users profile create',
    collection: 'users/viewer-1',
    operation: 'create',
    auth: { uid: 'viewer-1', email: 'guest@example.com', email_verified: true },
    payload: { uid: 'viewer-1', email: 'guest@example.com', displayName: 'Hacker', photoURL: '', role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Resource poisoning with oversized contactName',
    collection: 'inquiries/inq-poison',
    operation: 'create',
    auth: null,
    payload: { contactName: 'x'.repeat(2000), status: 'new' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-forged createdAt timestamp on inquiry create',
    collection: 'inquiries/inq-time',
    operation: 'create',
    auth: null,
    payload: { createdAt: '2020-01-01T00:00:00Z', status: 'new' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array element type poisoning on portfolio',
    collection: 'portfolio/case-bad',
    operation: 'create',
    auth: { uid: 'admin-1', email: 'junestudioimagineai@gmail.com', email_verified: true },
    payload: { menuHighlights: [12345] },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Immutable createdAt tampering on user update',
    collection: 'users/viewer-1',
    operation: 'update',
    auth: { uid: 'viewer-1', email: 'guest@example.com', email_verified: true },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
];
