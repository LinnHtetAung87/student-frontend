import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Regression: Student tab crashed with
// "Cannot access 'fetchStudents' before initialization" because the
// columns useMemo dependency array [fetchStudents] was evaluated during
// render before the const fetchStudents = useCallback(...) below it.
test('student List defines fetchStudents before columns useMemo uses it', () => {
  const src = readFileSync(new URL('../src/components/student/List.jsx', import.meta.url), 'utf8');
  const fetchIdx = src.indexOf('const fetchStudents = useCallback');
  const columnsIdx = src.indexOf('const columns = useMemo');
  assert.ok(fetchIdx !== -1, 'fetchStudents definition not found');
  assert.ok(columnsIdx !== -1, 'columns useMemo not found');
  assert.ok(
    fetchIdx < columnsIdx,
    'fetchStudents must be defined before columns, otherwise the Student tab crashes on render (TDZ)',
  );
});
