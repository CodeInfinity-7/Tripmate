const router = require('express').Router();
const Trip = require('../models/Trip');
const User = require('../models/User');
const { auth, wrap, fail } = require('../middleware/auth');

const populate = (q) => q.populate('host members', 'name avatar bio city').populate('messages.user expenses.paidBy reviews.user', 'name avatar');

const costs = (list) => (Array.isArray(list) ? list : []).map((e) => ({ what: String(e.what), amount: Number(e.amount) })).filter((e) => e.amount > 0);

// keeps the latest 30 notifications per user
const notify = (user, trip, text) => User.updateOne({ _id: user }, { $push: { notes: { $each: [{ trip: trip._id, text }], $slice: -30 } } });

async function hostTrip(req) {
  const trip = await Trip.findById(req.params.id);
  if (!trip) throw fail(404, 'Trip not found');
  if (String(trip.host) !== req.userId) throw fail(403, 'Only the host can do that');
  return trip;
}

async function memberTrip(req) {
  const trip = await Trip.findById(req.params.id);
  if (!trip) throw fail(404, 'Trip not found');
  if (!trip.members.some((m) => String(m) === req.userId)) throw fail(403, 'Join the trip first');
  return trip;
}

router.get('/', auth, wrap(async (req, res) => {
  const q = req.query.mine ? { members: req.userId } : {};
  const trips = await populate(Trip.find(q).select('-messages -expenses').sort('-createdAt'));
  const { saved = [] } = await User.findById(req.userId).select('saved');
  const ids = saved.map(String);
  res.json(trips.map((t) => {
    const { requests = [], ...o } = t.toObject();
    return { ...o, saved: ids.includes(String(o._id)), pending: String(o.host?._id) === req.userId ? requests.filter((r) => !r.approved).length : 0 };
  }));
}));

router.post('/', auth, wrap(async (req, res) => {
  const { title, destination, startDate, endDate, spots, companions, budget, description } = req.body;
  if (startDate && endDate && new Date(endDate) < new Date(startDate)) throw fail(400, 'End date is before start date');
  const trip = await Trip.create({ title, destination, startDate, endDate, spots, companions, budget, description, expenses: costs(req.body.expenses), host: req.userId, members: [req.userId] });
  res.status(201).json(trip);
}));

router.get('/:id', auth, wrap(async (req, res) => {
  const trip = await populate(Trip.findById(req.params.id));
  if (!trip) throw fail(404, 'Trip not found');
  const isMember = trip.members.some((m) => String(m._id) === req.userId);
  const out = trip.toObject();
  if (!isMember) out.messages = [];
  out.expenses = out.expenses.filter((e) => !e.paidBy); // hide old split-bill entries
  const mine = out.requests.find((r) => String(r.user) === req.userId);
  if (String(out.host._id) !== req.userId) delete out.requests;
  const stars = (await Trip.find({ host: out.host._id }).select('reviews')).flatMap((x) => x.reviews.map((r) => r.rating));
  const hostRating = stars.length ? `${(stars.reduce((a, b) => a + b, 0) / stars.length).toFixed(1)} out of 5 (${stars.length})` : '';
  res.json({ ...out, hostRating, isMember, requested: !!mine && !isMember });
}));

router.post('/:id/join', auth, wrap(async (req, res) => {
  const trip = await Trip.findById(req.params.id);
  if (!trip) throw fail(404, 'Trip not found');
  if (trip.members.some((m) => String(m) === req.userId)) throw fail(400, 'Already joined');
  if (trip.members.length - 1 >= trip.spots) throw fail(400, 'This trip is full');
  if (trip.requests.some((r) => String(r.user) === req.userId && !r.approved)) throw fail(400, 'Request already sent');
  const name = String(req.body.name || '').trim().slice(0, 40);
  const phone = String(req.body.phone || '').trim();
  const age = Number(req.body.age);
  if (!name || !/^\+?[\d\s-]{7,15}$/.test(phone)) throw fail(400, 'Enter your name and a valid phone number');
  if (!(age >= 18 && age <= 120)) throw fail(400, 'You must be 18 or above');
  trip.requests.push({ user: req.userId, name, phone, age, note: String(req.body.note || '').slice(0, 300) });
  await trip.save();
  await notify(trip.host, trip, `${name} asked to join "${trip.title}"`);
  res.json({ ok: true });
}));

router.post('/:id/leave', auth, wrap(async (req, res) => {
  const trip = await memberTrip(req);
  if (String(trip.host) === req.userId) throw fail(400, 'The host cannot leave');
  trip.members.pull(req.userId);
  trip.requests = trip.requests.filter((r) => String(r.user) !== req.userId);
  await trip.save();
  res.json({ ok: true });
}));

router.post('/:id/messages', auth, wrap(async (req, res) => {
  const trip = await memberTrip(req);
  const text = String(req.body.text || '').trim();
  if (!text) throw fail(400, 'Message is empty');
  trip.messages.push({ user: req.userId, text: text.slice(0, 500) });
  await trip.save();
  res.status(201).json({ ok: true });
}));

router.post('/:id/requests/:rid', auth, wrap(async (req, res) => {
  const trip = await hostTrip(req);
  const r = trip.requests.id(req.params.rid);
  if (!r || r.approved) throw fail(404, 'Request not found');
  if (req.body.approve) {
    if (trip.members.length - 1 >= trip.spots) throw fail(400, 'This trip is full');
    r.approved = true;
    trip.members.addToSet(r.user);
  } else trip.requests.pull(r._id);
  await trip.save();
  await notify(r.user, trip, `Your request to join "${trip.title}" was ${req.body.approve ? 'accepted' : 'declined'}`);
  res.json({ ok: true });
}));

router.put('/:id/expenses', auth, wrap(async (req, res) => {
  const trip = await hostTrip(req);
  trip.expenses = costs(req.body.expenses);
  await trip.save();
  res.json({ ok: true });
}));

router.post('/:id/reviews', auth, wrap(async (req, res) => {
  const trip = await memberTrip(req);
  if (String(trip.host) === req.userId) throw fail(400, 'Hosts cannot rate their own trip');
  if (!trip.endDate || trip.endDate > new Date()) throw fail(400, 'You can rate after the trip ends');
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw fail(400, 'Choose 1 to 5 stars');
  trip.reviews = trip.reviews.filter((r) => String(r.user) !== req.userId);
  trip.reviews.push({ user: req.userId, rating, text: String(req.body.text || '').slice(0, 300) });
  await trip.save();
  res.status(201).json({ ok: true });
}));

router.put('/:id', auth, wrap(async (req, res) => {
  const trip = await hostTrip(req);
  for (const k of ['title', 'destination', 'startDate', 'endDate', 'spots', 'companions', 'budget', 'description', 'plan']) {
    if (req.body[k] !== undefined) trip[k] = req.body[k];
  }
  if (trip.startDate && trip.endDate && trip.endDate < trip.startDate) throw fail(400, 'End date is before start date');
  if (trip.spots < trip.members.length - 1) throw fail(400, 'Spots cannot be fewer than the people who joined');
  await trip.save();
  await Promise.all(trip.members.filter((m) => String(m) !== req.userId).map((m) => notify(m, trip, `"${trip.title}" was updated by the host`)));
  res.json({ ok: true });
}));

router.delete('/:id', auth, wrap(async (req, res) => {
  const trip = await hostTrip(req);
  const people = new Set([...trip.members, ...trip.requests.map((r) => r.user)].map(String));
  people.delete(req.userId);
  await trip.deleteOne();
  await Promise.all([...people].map((p) => notify(p, trip, `"${trip.title}" was cancelled by the host`)));
  res.json({ ok: true });
}));

module.exports = router;