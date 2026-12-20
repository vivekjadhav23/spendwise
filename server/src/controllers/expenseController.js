const Expense = require('../models/Expense');

// Wraps async handlers so rejected promises reach the error middleware
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function buildFilter({ category, from, to, search }) {
  const filter = {};
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    if (from) filter.date.$gte = new Date(from);
    if (to) filter.date.$lte = new Date(to);
  }
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };
  return filter;
}

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const safeCsvText = (value) => {
  const text = String(value ?? '');
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
};

exports.list = wrap(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  res.json(expenses);
});

exports.exportCsv = wrap(async (req, res) => {
  const expenses = await Expense.find(buildFilter(req.query)).sort({ date: -1, createdAt: -1 });
  const rows = [
    ['title', 'amount', 'category', 'date', 'note'],
    ...expenses.map((expense) => [
      safeCsvText(expense.title),
      expense.amount,
      expense.category,
      expense.date.toISOString().slice(0, 10),
      safeCsvText(expense.note),
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(',')).join('\r\n');

  res
    .type('text/csv')
    .attachment('expenses.csv')
    .send(csv);
});

exports.summary = wrap(async (req, res) => {
  const rows = await Expense.aggregate([
    { $match: buildFilter(req.query) },
    { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);
  const byCategory = rows.map((r) => ({ category: r._id, total: Math.round(r.total * 100) / 100, count: r.count }));
  const total = Math.round(byCategory.reduce((s, r) => s + r.total, 0) * 100) / 100;
  const count = byCategory.reduce((s, r) => s + r.count, 0);
  res.json({ total, count, byCategory });
});

exports.getOne = wrap(async (req, res) => {
  const expense = await Expense.findById(req.params.id);
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json(expense);
});

exports.create = wrap(async (req, res) => {
  const { title, amount, category, date, note } = req.body; // whitelist fields
  const expense = await Expense.create({ title, amount, category, date, note });
  res.status(201).json(expense);
});

exports.update = wrap(async (req, res) => {
  const fields = ['title', 'amount', 'category', 'date', 'note'];
  const updates = {};
  fields.forEach((f) => {
    if (req.body[f] !== undefined) updates[f] = req.body[f]; // only provided fields
  });
  const expense = await Expense.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json(expense);
});

exports.remove = wrap(async (req, res) => {
  const expense = await Expense.findByIdAndDelete(req.params.id);
  if (!expense) return res.status(404).json({ message: 'Expense not found' });
  res.json({ message: 'Expense deleted', id: expense._id });
});
