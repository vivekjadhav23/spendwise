import { formatINR } from '../constants.js';

export default function Summary({ summary }) {
  const max = Math.max(1, ...summary.byCategory.map((c) => c.total));
  return (
    <section className="panel summary">
      <div className="total">
        <span className="total-label">Total spent</span>
        <strong className="total-value">{formatINR(summary.total)}</strong>
        <span className="total-count">{summary.count} {summary.count === 1 ? 'expense' : 'expenses'}</span>
      </div>
      <ul className="bars">
        {summary.byCategory.map((c) => (
          <li key={c.category}>
            <span className="bar-name">{c.category}</span>
            <span className="bar-track">
              <span className="bar-fill" style={{ width: `${(c.total / max) * 100}%` }} />
            </span>
            <span className="bar-amt">{formatINR(c.total)}</span>
          </li>
        ))}
        {summary.byCategory.length === 0 && <li className="muted">No spending to chart yet.</li>}
      </ul>
    </section>
  );
}
