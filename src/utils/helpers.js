// Pure, dependency-free helpers shared by pages/components.
// Kept free of import.meta / DOM access so they can be unit-tested with plain Node.

export const normalizeApiBase = (value, fallback = 'http://localhost:5000') => {
  const raw = typeof value === 'string' ? value.trim() : '';
  return (raw || fallback).replace(/\/+$/, '');
};

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());

export const getApiErrorMessage = (error, fallback = 'Server Error. Please try again.') => {
  const data = error?.response?.data;
  if (data) {
    if (typeof data === 'string' && data.trim()) return data;
    if (data.error) return data.error;
    if (data.message) return data.message;
  }
  if (error?.code === 'ERR_NETWORK' || (!error?.response && error?.message === 'Network Error')) {
    return 'Cannot reach the server. Please check your connection and try again.';
  }
  return fallback;
};

// Returns an object of field -> message; empty object means valid.
export const validatePasswordChange = ({ currentPassword, newPassword, confirmPassword }) => {
  const errors = {};
  if (!currentPassword) errors.currentPassword = 'Current password is required.';
  if (!newPassword) {
    errors.newPassword = 'New password is required.';
  } else if (newPassword.length < 6) {
    errors.newPassword = 'New password must be at least 6 characters long.';
  } else if (currentPassword && newPassword === currentPassword) {
    errors.newPassword = 'New password must be different from your current password.';
  }
  if (!confirmPassword) {
    errors.confirmPassword = 'Confirm password is required.';
  } else if (newPassword && newPassword !== confirmPassword) {
    errors.confirmPassword = 'New password and confirm password do not match.';
  }
  return errors;
};

export const filterStudents = (students, searchTerm = '', department = '') => {
  const term = String(searchTerm).trim().toLowerCase();
  return (students || []).filter((student) => {
    if (department && student.dep_name !== department) return false;
    if (!term) return true;
    return [student.name, student.dep_name, student.studentId, student.email]
      .some((field) => String(field ?? '').toLowerCase().includes(term));
  });
};

const escapeCsvCell = (value) => {
  let text = value === null || value === undefined ? '' : String(value);
  // Neutralise spreadsheet formula injection (=, +, -, @, tab/CR prefixes).
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  if (/[",\n\r]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
};

// rows: array of objects; columns: [{ key, label }]
export const buildCsv = (rows, columns) => {
  const header = columns.map((col) => escapeCsvCell(col.label)).join(',');
  const lines = (rows || []).map((row) =>
    columns.map((col) => escapeCsvCell(row[col.key])).join(','));
  return [header, ...lines].join('\r\n');
};

export const formatCurrency = (amount) => {
  const numeric = parseFloat(amount);
  if (Number.isNaN(numeric)) return '$ 0.00';
  return `$ ${numeric.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

// Normalises the dashboard leave summary; missing/invalid values become 0.
// Regression: AdminSummary once read `leave.appliedFor` while defining
// `leave`, throwing a ReferenceError that blanked the whole dashboard.
export const normalizeLeaveSummary = (summary) => {
  const leaveSummary = summary?.leaveSummary || {};
  const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
  return {
    appliedFor: num(leaveSummary.appliedFor),
    approved: num(leaveSummary.approved),
    pending: num(leaveSummary.pending),
    rejected: num(leaveSummary.rejected),
  };
};
