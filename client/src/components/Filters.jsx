import { CATEGORIES } from '../constants.js';

export default function Filters({ filters, onChange, exportUrl }) {
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });
  return (
    <div className="panel filters">
      <input type="search" placeholder="Search by title" value={filters.search} onChange={set('search')} aria-label="Search by title" />
      <select value={filters.category} onChange={set('category')} aria-label="Filter by category">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>
      <label className="inline">
        From <input type="date" value={filters.from} onChange={set('from')} />
      </label>
      <label className="inline">
        To <input type="date" value={filters.to} onChange={set('to')} />
      </label>
      <button className="btn" onClick={() => onChange({ search: '', category: '', from: '', to: '' })}>
        Clear filters
      </button>
      <a className="btn" href={exportUrl}>Download CSV</a>
    </div>
  );
}
