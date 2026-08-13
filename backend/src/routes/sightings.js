const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db, addAuditLog } = require('../data/syntheticData');
const { authenticate, authorize } = require('../middleware/auth');
const { analyzeVillageRisk, analyzeAllVillages } = require('../agents/wildlifeMovementAgent');
const { createAlert } = require('../agents/alertAgent');

const router = express.Router();

// GET /api/sightings — list all sightings (officials see full data, villagers see filtered)
router.get('/', authenticate, async (req, res) => {
  try {
    const isOfficial = ['FOREST_OFFICIAL', 'ADMIN'].includes(req.user.role);
    let sightings = [...db.wildlifeSightings].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    if (!isOfficial) {
      // Villagers: no precise GPS coordinates
      sightings = sightings.map(({ lat, lng, ...rest }) => ({ ...rest, locationNote: 'General area — exact location withheld for safety' }));
    }
    res.json({ sightings, count: sightings.length, dataNote: '[SYNTHETIC DEMO DATA]' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/sightings — report a new sighting
router.post('/', authenticate, async (req, res) => {
  try {
    const { species, lat, lng, nearestVillageId, notes, source = 'VILLAGER_REPORT' } = req.body;
    if (!species || !nearestVillageId) return res.status(400).json({ error: 'species and nearestVillageId required' });

    const village = db.villages.find(v => v.id === nearestVillageId);
    if (!village) return res.status(400).json({ error: 'Village not found' });

    const sighting = {
      id: uuidv4(),
      species,
      lat: parseFloat(lat) || village.lat,
      lng: parseFloat(lng) || village.lng,
      timestamp: new Date().toISOString(),
      nearestVillageId,
      distanceKm: 2.0,
      source,
      verified: req.user.role === 'FOREST_OFFICIAL',
      notes,
      reportedBy: req.user.id,
    };

    db.wildlifeSightings.unshift(sighting);
    addAuditLog(req.user.id, 'REPORT_SIGHTING', 'Sighting', sighting.id, `${species} near ${village.name}`);

    // Automatically trigger risk analysis and alert
    const risk = await analyzeVillageRisk(nearestVillageId, req.user.id);
    if (risk.riskScore >= 51) {
      const alert = await createAlert({
        villageId: nearestVillageId,
        riskScore: risk.riskScore,
        riskLevel: risk.riskLevel,
        species,
        source: sighting.verified ? 'VERIFIED_SIGHTING' : 'AI_PREDICTION',
        factors: risk.factors,
        triggeredBy: req.user.id,
      });
      return res.status(201).json({ sighting, riskAnalysis: risk, alertCreated: alert, message: 'Sighting reported and risk analysis triggered' });
    }

    res.status(201).json({ sighting, riskAnalysis: risk, message: 'Sighting reported' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/sightings/risk/:villageId — get risk analysis for a specific village
router.get('/risk/:villageId', authenticate, async (req, res) => {
  try {
    const risk = await analyzeVillageRisk(req.params.villageId, req.user.id);
    res.json({ riskAnalysis: risk });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
});

// GET /api/sightings/risk-all — analyze all villages (officials only)
router.get('/risk-all', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  try {
    const results = await analyzeAllVillages();
    res.json({ riskAnalyses: results, analyzedAt: new Date().toISOString(), dataNote: '[SYNTHETIC DEMO DATA]' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/sightings/:id/verify — verify a sighting (officials only)
router.patch('/:id/verify', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  const idx = db.wildlifeSightings.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Sighting not found' });
  db.wildlifeSightings[idx].verified = true;
  db.wildlifeSightings[idx].verifiedBy = req.user.id;
  db.wildlifeSightings[idx].verifiedAt = new Date().toISOString();
  addAuditLog(req.user.id, 'VERIFY_SIGHTING', 'Sighting', req.params.id);
  res.json({ sighting: db.wildlifeSightings[idx] });
});

module.exports = router;
