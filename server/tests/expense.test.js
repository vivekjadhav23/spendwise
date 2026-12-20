const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Expense = require('../src/models/Expense');

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

afterEach(async () => {
  await Expense.deleteMany({});
});

const valid = { title: 'Lunch', amount: 250.5, category: 'Food', date: '2026-12-10' };

describe('POST /api/expenses', () => {
  it('creates an expense and persists it', async () => {
    const res = await request(app).post('/api/expenses').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(await Expense.countDocuments()).toBe(1);
  });

  it('rejects negative amount with field errors', async () => {
    const res = await request(app).post('/api/expenses').send({ ...valid, amount: -5 });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('amount');
  });

  it('rejects missing title and invalid category', async () => {
    const res = await request(app).post('/api/expenses').send({ amount: 10, category: 'Nope' });
    expect(res.status).toBe(400);
    const fields = res.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['title', 'category']));
  });

  it('returns 400 on malformed JSON', async () => {
    const res = await request(app).post('/api/expenses').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  beforeEach(async () => {
    await Expense.create([
      { title: 'Lunch', amount: 100, category: 'Food', date: '2026-12-01' },
      { title: 'Metro card', amount: 300, category: 'Transport', date: '2026-12-05' },
      { title: 'Dinner', amount: 400, category: 'Food', date: '2026-11-20' },
    ]);
  });

  it('lists newest first', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.body).toHaveLength(3);
    expect(res.body[0].title).toBe('Metro card');
  });

  it('filters by category, date range and search', async () => {
    const byCat = await request(app).get('/api/expenses?category=Food');
    expect(byCat.body).toHaveLength(2);
    const byDate = await request(app).get('/api/expenses?from=2026-12-01&to=2026-12-31');
    expect(byDate.body).toHaveLength(2);
    const bySearch = await request(app).get('/api/expenses?search=din');
    expect(bySearch.body).toHaveLength(1);
  });

  it('exports only expenses matching the filters', async () => {
    const res = await request(app)
      .get('/api/expenses/export?category=Food&from=2026-12-01&to=2026-12-31&search=lunch');

    expect(res.status).toBe(200);
    expect(res.text).toBe([
      '"title","amount","category","date","note"',
      '"Lunch","100","Food","2026-12-01",""',
    ].join('\r\n'));
  });

  it('exports only the CSV header when no expenses match', async () => {
    const res = await request(app).get('/api/expenses/export?search=not-found');

    expect(res.status).toBe(200);
    expect(res.text).toBe('"title","amount","category","date","note"');
  });

  it('escapes commas and quotes in an expense title', async () => {
    await Expense.create({
      title: 'Coffee, "large"',
      amount: 12.5,
      category: 'Food',
      date: '2026-12-03',
      note: 'With oat milk',
    });

    const res = await request(app)
      .get('/api/expenses/export?category=Food&from=2026-12-01&to=2026-12-31&search=coffee');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/text\/csv/);
    expect(res.headers['content-disposition']).toMatch(/attachment; filename="expenses\.csv"/);
    expect(res.text).toBe([
      '"title","amount","category","date","note"',
      '"Coffee, ""large""","12.5","Food","2026-12-03","With oat milk"',
    ].join('\r\n'));
  });

  it('neutralizes formula prefixes in titles and notes without changing amount or date', async () => {
    const prefixes = ['=', '+', '-', '@', '\t', '\r'];
    await Expense.collection.insertMany(prefixes.map((prefix) => ({
      title: `${prefix}title`,
      amount: 10,
      category: 'Other',
      date: new Date('2026-12-01T00:00:00.000Z'),
      note: `${prefix}note`,
    })));

    const res = await request(app).get('/api/expenses/export');
    const lines = res.text.split('\r\n');

    for (const prefix of prefixes) {
      expect(lines).toContain(`"'${prefix}title","10","Other","2026-12-01","'${prefix}note"`);
    }
  });

  it('rejects an invalid category filter', async () => {
    const res = await request(app).get('/api/expenses?category=Bogus');
    expect(res.status).toBe(400);
  });

  it('returns totals grouped by category', async () => {
    const res = await request(app).get('/api/expenses/summary');
    expect(res.body.total).toBe(800);
    expect(res.body.count).toBe(3);
    expect(res.body.byCategory[0]).toEqual({ category: 'Food', total: 500, count: 2 });
  });
});

describe('GET/PUT/DELETE /api/expenses/:id', () => {
  it('updates only the provided fields', async () => {
    const created = await Expense.create({ title: 'Tea', amount: 20, category: 'Food' });
    const res = await request(app).put(`/api/expenses/${created._id}`).send({ amount: 30 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(30);
    expect(res.body.title).toBe('Tea');
  });

  it('deletes an expense and then returns 404', async () => {
    const created = await Expense.create({ title: 'Tea', amount: 20 });
    const del = await request(app).delete(`/api/expenses/${created._id}`);
    expect(del.status).toBe(200);
    const again = await request(app).delete(`/api/expenses/${created._id}`);
    expect(again.status).toBe(404);
  });

  it('returns 400 for a malformed id and 404 for unknown id', async () => {
    expect((await request(app).get('/api/expenses/123')).status).toBe(400);
    const unknown = new mongoose.Types.ObjectId();
    expect((await request(app).get(`/api/expenses/${unknown}`)).status).toBe(404);
  });
});

describe('unknown routes', () => {
  it('returns JSON 404', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/not found/i);
  });
});
