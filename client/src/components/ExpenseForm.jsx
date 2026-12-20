import { useEffect, useState } from 'react';
import { CATEGORIES, toInputDate } from '../constants.js';

const empty = () => ({ title: '', amount: '', category: 'Food', date: toInputDate(new Date()), note: '' });

export default function ExpenseForm({ editing, onSubmit, onCancel }) {
  const [form, setForm] = useState(empty());
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    setErrors({});
    setServerError('');
    setForm(editing ? { ...editing, amount: String(editing.amount), date: toInputDate(editing.date) } : empty());
  }, [editing]);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  // Client-side checks mirror the server rules for fast feedback; the server stays the source of truth
  const validate = () => {
    const e = {};
    if (form.title.trim().length < 2) e.title = 'Enter at least 2 characters';
    if (!(Number(form.amount) > 0)) e.amount = 'Enter an amount above 0';
    if (!form.date) e.date = 'Pick a date';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setServerError('');
    try {
      await onSubmit({ ...form, title: form.title.trim(), amount: Number(form.amount) });
      if (!editing) setForm(empty());
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="panel form" onSubmit={submit} noValidate>
      <h2>{editing ? 'Edit expense' : 'Add expense'}</h2>

      <label>
        Title
        <input value={form.title} onChange={set('title')} placeholder="e.g. Auto fare to office" maxLength={100} />
        {errors.title && <span className="field-error">{errors.title}</span>}
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input type="number" step="0.01" min="0" value={form.amount} onChange={set('amount')} />
          {errors.amount && <span className="field-error">{errors.amount}</span>}
        </label>
        <label>
          Date
          <input type="date" value={form.date} onChange={set('date')} />
          {errors.date && <span className="field-error">{errors.date}</span>}
        </label>
      </div>

      <label>
        Category
        <select value={form.category} onChange={set('category')}>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Note (optional)
        <textarea rows={2} value={form.note} onChange={set('note')} maxLength={300} />
      </label>

      {serverError && <p className="banner error" role="alert">{serverError}</p>}

      <div className="actions">
        <button className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
        </button>
        {editing && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
