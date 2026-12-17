const router = require('express').Router();
const Package = require('../models/Package');
const { auth, wrap, fail } = require('../middleware/auth');

router.get('/', wrap(async (req, res) => {
  const q = req.query.q ? { destination: new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {};
  res.json(await Package.find(q).sort('-createdAt').populate('agency', 'name avatar'));
}));

router.post('/', auth, wrap(async (req, res) => {
  const inclusions = String(req.body.inclusions || '').split(',').map((s) => s.trim()).filter(Boolean);
  const pkg = await Package.create({ ...req.body, inclusions, agency: req.userId });
  res.status(201).json(pkg);
}));

router.delete('/:id', auth, wrap(async (req, res) => {
  const pkg = await Package.findById(req.params.id);
  if (!pkg) throw fail(404, 'Package not found');
  if (String(pkg.agency) !== req.userId) throw fail(403, 'Only the owner can delete this');
  await pkg.deleteOne();
  res.json({ ok: true });
}));

module.exports = router;
