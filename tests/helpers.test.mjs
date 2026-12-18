import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeApiBase,
  isValidEmail,
  getApiErrorMessage,
  validatePasswordChange,
  filterStudents,
  buildCsv,
  formatCurrency,
  normalizeLeaveSummary,
} from '../src/utils/helpers.js';

test('normalizeApiBase trims trailing slashes and falls back when empty', () => {
  assert.equal(normalizeApiBase('https://api.example.com/'), 'https://api.example.com');
  assert.equal(normalizeApiBase('https://api.example.com///'), 'https://api.example.com');
  assert.equal(normalizeApiBase('  https://api.example.com  '), 'https://api.example.com');
  assert.equal(normalizeApiBase(''), 'http://localhost:5000');
  assert.equal(normalizeApiBase(undefined), 'http://localhost:5000');
});

test('isValidEmail', () => {
  assert.equal(isValidEmail('admin@gmail.com'), true);
  assert.equal(isValidEmail(' not-an-email '), false);
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail(''), false);
});

test('getApiErrorMessage prefers backend error/message, handles network errors', () => {
  assert.equal(getApiErrorMessage({ response: { data: { error: 'Bad credentials' } } }), 'Bad credentials');
  assert.equal(getApiErrorMessage({ response: { data: { message: 'Not found' } } }), 'Not found');
  assert.match(getApiErrorMessage({ code: 'ERR_NETWORK' }), /Cannot reach the server/);
  assert.equal(getApiErrorMessage(new Error('boom'), 'Fallback'), 'Fallback');
  assert.equal(getApiErrorMessage(null, 'Fallback'), 'Fallback');
});

test('validatePasswordChange', () => {
  assert.deepEqual(
    validatePasswordChange({ currentPassword: 'old123', newPassword: 'new123', confirmPassword: 'new123' }),
    {},
  );
  assert.ok(validatePasswordChange({ currentPassword: '', newPassword: 'new123', confirmPassword: 'new123' }).currentPassword);
  assert.ok(validatePasswordChange({ currentPassword: 'old123', newPassword: 'short', confirmPassword: 'short' }).newPassword);
  assert.ok(validatePasswordChange({ currentPassword: 'same123', newPassword: 'same123', confirmPassword: 'same123' }).newPassword);
  assert.ok(validatePasswordChange({ currentPassword: 'old123', newPassword: 'new123', confirmPassword: 'other123' }).confirmPassword);
});

const students = [
  { name: 'Aye Chan', dep_name: 'Computer Science', studentId: 'STU-1', email: 'aye@example.com' },
  { name: 'Bo Min', dep_name: 'Mathematics', studentId: 'STU-2', email: 'bo@example.com' },
  { name: 'Cici', dep_name: 'Computer Science', studentId: null, email: null },
];

test('filterStudents searches name/department/id/email and filters by department', () => {
  assert.equal(filterStudents(students, '').length, 3);
  assert.deepEqual(filterStudents(students, 'aye').map((s) => s.name), ['Aye Chan']);
  assert.deepEqual(filterStudents(students, 'STU-2').map((s) => s.name), ['Bo Min']);
  assert.deepEqual(filterStudents(students, 'bo@example').map((s) => s.name), ['Bo Min']);
  assert.equal(filterStudents(students, '', 'Computer Science').length, 2);
  assert.equal(filterStudents(students, 'cici', 'Mathematics').length, 0);
  assert.equal(filterStudents(null, 'x').length, 0);
});

test('buildCsv escapes quotes/commas/newlines and neutralises formulas', () => {
  const csv = buildCsv(
    [
      { name: 'Doe, Jane', note: 'said "hi"' },
      { name: '=SUM(A1:A2)', note: 'line1\nline2' },
      { name: null, note: undefined },
    ],
    [{ key: 'name', label: 'Name' }, { key: 'note', label: 'Note' }],
  );
  const lines = csv.split('\r\n');
  assert.equal(lines[0], 'Name,Note');
  assert.equal(lines[1], '"Doe, Jane","said ""hi"""');
  assert.ok(lines[2].startsWith("'=SUM(A1:A2),"));
  assert.ok(csv.includes('"line1\nline2"'));
  assert.ok(lines[lines.length - 1] === ',');
});

test('formatCurrency', () => {
  assert.equal(formatCurrency(1234.5), '$ 1,234.50');
  assert.equal(formatCurrency('abc'), '$ 0.00');
  assert.equal(formatCurrency(undefined), '$ 0.00');
});

test('normalizeLeaveSummary (dashboard blank-page regression)', () => {
  // Real API shape that crashed AdminSummary via self-referencing `leave`.
  assert.deepEqual(
    normalizeLeaveSummary({ leaveSummary: { appliedFor: 47, approved: 1, pending: 51, rejected: 2 } }),
    { appliedFor: 47, approved: 1, pending: 51, rejected: 2 },
  );
  assert.deepEqual(normalizeLeaveSummary(null), { appliedFor: 0, approved: 0, pending: 0, rejected: 0 });
  assert.deepEqual(normalizeLeaveSummary({}), { appliedFor: 0, approved: 0, pending: 0, rejected: 0 });
  assert.deepEqual(normalizeLeaveSummary({ leaveSummary: { appliedFor: 'x' } }),
    { appliedFor: 0, approved: 0, pending: 0, rejected: 0 });
});
