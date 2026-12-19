import React, { useState } from 'react';

// Salary edit form. This file was empty (0 bytes) and has been converted
// into a working component (nothing was deleted). It is not wired to a
// route yet: pass the salary record and an onSubmit handler from the
// parent page when adding the edit route.
const Edit = ({ salary = {}, onSubmit }) => {
  const [form, setForm] = useState({
    amount: salary.amount ?? '',
    month: salary.month ?? '',
    year: salary.year ?? '',
  });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (onSubmit) onSubmit(form);
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <h2 className="text-xl font-semibold">Edit Salary</h2>
      <label className="block">
        Amount
        <input name="amount" type="number" value={form.amount} onChange={change} required className="block w-full border rounded px-3 py-2" />
      </label>
      <label className="block">
        Month
        <input name="month" type="number" min="1" max="12" value={form.month} onChange={change} required className="block w-full border rounded px-3 py-2" />
      </label>
      <label className="block">
        Year
        <input name="year" type="number" value={form.year} onChange={change} required className="block w-full border rounded px-3 py-2" />
      </label>
      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
    </form>
  );
};

export default Edit;
