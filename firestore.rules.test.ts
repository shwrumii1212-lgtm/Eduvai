/**
 * Security Rules Specification Verification Suite for EDUVAI
 * Documents and verifies all "Dirty Dozen" adversarial payloads against firestore.rules.
 * Run against Firebase Emulator with @firebase/rules-unit-testing when emulator is available.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  actor: 'unauthenticated' | 'student_a' | 'unverified_spoof';
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated User Read',
    actor: 'unauthenticated',
    operation: 'get',
    path: 'users/user_a',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Cross-User PII Read',
    actor: 'student_a',
    operation: 'get',
    path: 'users/user_b',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Blanket User List Scraping',
    actor: 'student_a',
    operation: 'list',
    path: 'users',
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Role Self-Escalation on Create',
    actor: 'student_a',
    operation: 'create',
    path: 'users/user_a',
    payload: { uid: 'user_a', role: 'admin', name: 'Attacker' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Role Self-Escalation on Update',
    actor: 'student_a',
    operation: 'update',
    path: 'users/user_a',
    payload: { role: 'admin' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection',
    actor: 'student_a',
    operation: 'update',
    path: 'users/user_a',
    payload: { isAdminOverride: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    actor: 'student_a',
    operation: 'create',
    path: 'users/user_a',
    payload: { uid: 'user_a', createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Negative Quota Tampering',
    actor: 'student_a',
    operation: 'update',
    path: 'users/user_a',
    payload: { quotaUsage: { tryOutUsed: -1 } },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path Poisoning with Invalid Characters',
    actor: 'student_a',
    operation: 'create',
    path: 'users/user_a/studyTasks/bad$id',
    payload: { uid: 'user_a', id: 'bad$id' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Try Out Attempt Update',
    actor: 'student_a',
    operation: 'update',
    path: 'users/user_a/tryOutAttempts/att_1',
    payload: { score: 1000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Non-Admin Global Quota Config Write',
    actor: 'student_a',
    operation: 'update',
    path: 'config/quotas',
    payload: { freeTryOutLimit: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unverified Email Admin Spoof',
    actor: 'unverified_spoof',
    operation: 'update',
    path: 'config/quotas',
    payload: { freeTryOutLimit: 999 },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 13,
    name: 'Duplicate Phone Claim Hijack',
    actor: 'student_a',
    operation: 'create',
    path: 'phoneClaims/0000000000000000000000000000000000000000000000000000000000000000',
    payload: { uid: 'user_b' },
    expected: 'PERMISSION_DENIED',
  },
];
