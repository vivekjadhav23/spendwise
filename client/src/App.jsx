import { useCallback, useEffect, useState } from 'react';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import Filters from './components/Filters.jsx';
import Summary from './components/Summary.jsx';
import * as api from './services/api.js';

const NO_FILTERS = { search: '', category: '', from: '', to: '' };
const EMPTY_SUMMARY = { total: 0, count: 0, byCategory: [] };

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [list, sum] = await Promise.all([api.getExpenses(filters), api.getSummary(filters)]);
      setExpenses(list);
      setSummary(sum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounce so typing in search doesn't fire a request per keystroke
  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const handleSubmit = async (data) => {
    if (editing) {
      await api.updateExpense(editing._id, data);
      setEditing(null);
    } else {
      await api.createExpense(data);
    }
    await load();
  };

  const handleDelete = async (expense) => {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.deleteExpense(expense._id);
      if (editing?._id === expense._id) setEditing(null);
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="shell">
      <header>
        <h1>SpendWise</h1>
        <p>Log what you spend, filter it, and see where the money goes.</p>
      </header>

      {error && (
        <p className="banner error" role="alert">
          {error} <button className="link" onClick={load}>Retry</button>
        </p>
      )}

      <Summary summary={summary} />

      <div className="grid">
        <ExpenseForm editing={editing} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
        <div className="col">
          <Filters filters={filters} onChange={setFilters} exportUrl={api.getExportUrl(filters)} />
          {loading ? (
            <p className="panel empty" aria-busy="true">Loading expenses…</p>
          ) : (
            <ExpenseList expenses={expenses} onEdit={setEditing} onDelete={handleDelete} />
          )}
        </div>
      </div>
    </div>
  );
}
