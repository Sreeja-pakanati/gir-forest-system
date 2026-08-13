const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { createAlert, getActiveAlerts, deactivateAlert } = require('../agents/alertAgent');
const { db } = require('../data/syntheticData');

const router = express.Router();

// GET /api/alerts — active alerts for current user
router.get('/', authenticate, async (req, res) => {
  try {
    const villageId = req.user.role === 'VILLAGER' ? req.user.village : req.query.villageId || null;
    const alerts = getActiveAlerts(villageId);
    res.json({ alerts, count: alerts.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/alerts/all — all alerts including expired (officials)
router.get('/all', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ alerts: db.alerts, count: db.alerts.length });
});

// POST /api/alerts — manually create alert (officials only)
router.post('/', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  try {
    const { villageId, riskScore, riskLevel, species, source, factors } = req.body;
    if (!villageId || !riskLevel || !species) {
      return res.status(400).json({ error: 'villageId, riskLevel, species required' });
    }
    const alert = await createAlert({ villageId, riskScore: riskScore || 60, riskLevel, species, source: source || 'VERIFIED_SIGHTING', factors: factors || [], triggeredBy: req.user.id });
    res.status(201).json({ alert, message: 'Alert created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/alerts/:id/deactivate
router.patch('/:id/deactivate', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  try {
    const alert = deactivateAlert(req.params.id, req.user.id);
    res.json({ alert, message: 'Alert deactivated' });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

module.exports = router;
