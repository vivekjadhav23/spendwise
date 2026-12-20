const BASE = `${import.meta.env.VITE_API_URL || ''}/api/expenses`;

async function request(path = '', options = {}) {
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch {
    throw new Error('Cannot reach the server. Is the API running?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = data.errors?.map((e) => e.message).join('. ');
    throw new Error(detail || data.message || `Request failed (${res.status})`);
  }
  return data;
}

const toQuery = (filters) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
  const q = params.toString();
  return q ? `?${q}` : '';
};

export const getExpenses = (filters = {}) => request(toQuery(filters));
export const getSummary = (filters = {}) => request(`/summary${toQuery(filters)}`);
export const getExportUrl = (filters = {}) => `${BASE}/export${toQuery(filters)}`;
export const createExpense = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const updateExpense = (id, body) => request(`/${id}`, { method: 'PUT', body: JSON.stringify(body) });
export const deleteExpense = (id) => request(`/${id}`, { method: 'DELETE' });
