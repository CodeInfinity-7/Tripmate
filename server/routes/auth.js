const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { wrap, fail } = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

router.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!password || password.length < 6) throw fail(400, 'Password must be at least 6 characters');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user), user: { _id: user._id, name: user.name, email: user.email } });
}));

router.post('/login', wrap(async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() }).select('+password');
  if (!user || !(await bcrypt.compare(req.body.password || '', user.password))) throw fail(401, 'Wrong email or password');
  res.json({ token: sign(user), user: { _id: user._id, name: user.name, email: user.email, avatar: user.avatar } });
}));

// No proof of ownership, so this only works where ALLOW_DIRECT_RESET=true (your own computer).
router.post('/reset', wrap(async (req, res) => {
  if (process.env.ALLOW_DIRECT_RESET !== 'true') throw fail(403, 'Password reset is turned off');
  const { email, password } = req.body;
  if (!password || password.length < 6) throw fail(400, 'Password must be at least 6 characters');
  const done = await User.findOneAndUpdate(
    { email: String(email || '').toLowerCase() },
    { password: await bcrypt.hash(password, 10) },
  );
  if (!done) throw fail(404, 'No account with that email');
  res.json({ ok: true });
}));

module.exports = router;