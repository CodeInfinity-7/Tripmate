const router = require('express').Router();
const User = require('../models/User');
const Trip = require('../models/Trip');
const { auth, wrap, fail } = require('../middleware/auth');

router.get('/me', auth, wrap(async (req, res) => res.json(await User.findById(req.userId))));

router.put('/me', auth, wrap(async (req, res) => {
  const { name, bio, city, avatar } = req.body;
  if (avatar && (!avatar.startsWith('data:image/') || avatar.length > 200000)) throw fail(400, 'Image must be a small picture');
  const { tags, wishes, photos } = req.body;
  if (photos && (photos.length > 12 || photos.some((p) => !String(p.src).startsWith('data:image/') || p.src.length > 250000))) throw fail(400, 'Up to 12 small pictures');
  const patch = Object.fromEntries(Object.entries({ name, bio, city, avatar, tags, wishes, photos }).filter(([, v]) => v !== undefined));
  const user = await User.findByIdAndUpdate(req.userId, patch, { new: true, runValidators: true });
  res.json(user);
}));

router.get('/me/notes', auth, wrap(async (req, res) => {
  const me = await User.findById(req.userId).select('notes');
  res.json([...me.notes].reverse());
}));

router.post('/me/notes/read', auth, wrap(async (req, res) => {
  await User.updateOne({ _id: req.userId }, { $set: { 'notes.$[].read': true } });
  res.json({ ok: true });
}));

router.post('/me/saved/:tripId', auth, wrap(async (req, res) => {
  const me = await User.findById(req.userId);
  const id = req.params.tripId;
  if (me.saved.some((t) => String(t) === id)) me.saved.pull(id); else me.saved.push(id);
  await me.save();
  res.json({ ok: true });
}));

router.get('/:id', auth, wrap(async (req, res) => {
  const user = await User.findById(req.params.id).select('name bio city avatar tags wishes photos');
  if (!user) throw fail(404, 'User not found');
  res.json(user);
}));

module.exports = router;