const { body, param, query, validationResult } = require('express-validator');
const { CATEGORIES } = require('../models/Expense');

// Turns express-validator results into a single 400 response
const handleValidation = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({ field: e.path, message: e.msg }));
  return res.status(400).json({ message: 'Validation failed', errors });
};

const expenseBody = (partial = false) => {
  const opt = (chain) => (partial ? chain.optional() : chain);
  return [
    opt(body('title')).trim().isLength({ min: 2, max: 100 }).withMessage('Title must be 2-100 characters'),
    opt(body('amount')).isFloat({ gt: 0 }).withMessage('Amount must be a number greater than 0').toFloat(),
    body('category').optional().isIn(CATEGORIES).withMessage(`Category must be one of: ${CATEGORIES.join(', ')}`),
    body('date').optional().isISO8601().withMessage('Date must be a valid ISO date'),
    body('note').optional().isLength({ max: 300 }).withMessage('Note must be at most 300 characters'),
    handleValidation,
  ];
};

const idParam = [param('id').isMongoId().withMessage('Invalid expense id'), handleValidation];

const listQuery = [
  query('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  query('from').optional().isISO8601().withMessage('from must be an ISO date'),
  query('to').optional().isISO8601().withMessage('to must be an ISO date'),
  handleValidation,
];

module.exports = { createRules: expenseBody(false), updateRules: expenseBody(true), idParam, listQuery };
