import { formatINR } from '../constants.js';

export default function ExpenseList({ expenses, onEdit, onDelete }) {
  if (expenses.length === 0) {
    return <p className="panel empty">No expenses match. Add one using the form, or clear the filters.</p>;
  }
  return (
    <ul className="panel list">
      {expenses.map((e) => (
        <li key={e._id}>
          <div className="item-main">
            <strong>{e.title}</strong>
            <span className="muted">
              {new Date(e.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              {e.note ? ` – ${e.note}` : ''}
            </span>
          </div>
          <span className="tag">{e.category}</span>
          <span className="amount">{formatINR(e.amount)}</span>
          <div className="item-actions">
            <button className="btn small" onClick={() => onEdit(e)}>Edit</button>
            <button className="btn small danger" onClick={() => onDelete(e)}>Delete</button>
          </div>
        </li>
      ))}
    </ul>
  );
}
