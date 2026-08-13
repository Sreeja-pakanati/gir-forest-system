const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { createIncident, updateIncidentStatus, getIncidents, escalateCritical } = require('../agents/responseCoordinationAgent');
const { db } = require('../data/syntheticData');

const router = express.Router();

// GET /api/incidents
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, species, riskLevel, villageId } = req.query;
    let filters = {};
    if (status) filters.status = status;
    if (species) filters.species = species;
    if (riskLevel) filters.riskLevel = riskLevel;
    // Villagers see only their village incidents
    if (req.user.role === 'VILLAGER') filters.villageId = req.user.village;
    else if (villageId) filters.villageId = villageId;

    const incidents = getIncidents(filters);
    res.json({ incidents, count: incidents.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/incidents/escalated — critical unverified incidents
router.get('/escalated', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  const escalated = escalateCritical();
  res.json({ escalated, count: escalated.length });
});

// GET /api/incidents/:id
router.get('/:id', authenticate, async (req, res) => {
  const incident = db.incidents.find(i => i.id === req.params.id || i.incidentId === req.params.id);
  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  if (req.user.role === 'VILLAGER' && incident.villageId !== req.user.village) {
    return res.status(403).json({ error: 'Access denied' });
  }
  res.json({ incident });
});

// POST /api/incidents — create a new incident
router.post('/', authenticate, async (req, res) => {
  try {
    const { type, species, villageId, date, time, description, riskScore, riskLevel, lat, lng, livestockLost } = req.body;
    if (!type || !species || !villageId || !description) {
      return res.status(400).json({ error: 'type, species, villageId, description are required' });
    }
    const incident = await createIncident({
      type,
      species,
      villageId: req.user.role === 'VILLAGER' ? req.user.village : villageId,
      date: date || new Date().toISOString().split('T')[0],
      time: time || new Date().toTimeString().slice(0, 5),
      description,
      reportedBy: req.user.id,
      riskScore,
      riskLevel,
      lat, lng,
      livestockLost: parseInt(livestockLost) || 0,
    });
    res.status(201).json({ incident, message: 'Incident created' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/incidents/:id/status — update incident status (officials only)
router.patch('/:id/status', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  try {
    const { newStatus, note, teamId } = req.body;
    if (!newStatus) return res.status(400).json({ error: 'newStatus required' });
    const incident = await updateIncidentStatus({
      incidentId: req.params.id,
      newStatus,
      userId: req.user.id,
      note,
      teamId,
    });
    res.json({ incident, message: `Status updated to ${newStatus}` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/incidents/teams/status
router.get('/teams/status', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ teams: db.responseTeams });
});

module.exports = router;
