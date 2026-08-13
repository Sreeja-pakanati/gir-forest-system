const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { submitClaim, updateClaimStatus, getClaims, extractFromText } = require('../agents/compensationAgent');

const router = express.Router();

// GET /api/claims
router.get('/', authenticate, async (req, res) => {
  try {
    const filters = {};
    if (req.user.role === 'VILLAGER') filters.reportedBy = req.user.id;
    else {
      if (req.query.status) filters.status = req.query.status;
      if (req.query.villageId) filters.villageId = req.query.villageId;
    }
    const claims = getClaims(filters);
    res.json({ claims, count: claims.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/claims — submit a claim
router.post('/', authenticate, async (req, res) => {
  try {
    const { incidentId, livestockType, livestockCount, estimatedValue, date, description, species, hasPhotos } = req.body;
    const claim = await submitClaim({
      reportedBy: req.user.id,
      incidentId,
      villageId: req.user.role === 'VILLAGER' ? req.user.village : req.body.villageId,
      livestockType,
      livestockCount,
      estimatedValue,
      date: date || new Date().toISOString().split('T')[0],
      description,
      species,
      hasPhotos: hasPhotos || false,
    });
    res.status(201).json({ claim, message: `Claim ${claim.claimId} submitted. ${claim.villagerGuidance}` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/claims/extract — AI-assisted extraction from free text
router.post('/extract', authenticate, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ error: 'text field required' });
    const result = await extractFromText(text);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/claims/:id/status — update claim status (officials only)
router.patch('/:id/status', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  try {
    const { newStatus, amount, notes } = req.body;
    if (!newStatus) return res.status(400).json({ error: 'newStatus required' });
    const claim = updateClaimStatus({ claimId: req.params.id, newStatus, userId: req.user.id, amount, notes });
    res.json({ claim, message: `Claim status updated to ${newStatus}` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
