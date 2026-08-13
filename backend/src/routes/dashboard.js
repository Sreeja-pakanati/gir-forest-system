const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getDashboardSummary, getHotspots, getSpeciesStats, getTrends, getRecentSightings, getResponseTeamStatus } = require('../agents/dashboardAgent');
const { db } = require('../data/syntheticData');

const router = express.Router();

// GET /api/dashboard/summary
router.get('/summary', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  const summary = getDashboardSummary();
  res.json(summary);
});

// GET /api/dashboard/hotspots
router.get('/hotspots', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ hotspots: getHotspots(), note: '[SYNTHETIC DEMO DATA]' });
});

// GET /api/dashboard/species
router.get('/species', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ speciesStats: getSpeciesStats() });
});

// GET /api/dashboard/trends
router.get('/trends', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ trends: getTrends() });
});

// GET /api/dashboard/sightings-recent
router.get('/sightings-recent', authenticate, (req, res) => {
  const forPublic = req.user.role === 'VILLAGER';
  res.json({ sightings: getRecentSightings(10, forPublic) });
});

// GET /api/dashboard/teams
router.get('/teams', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), (req, res) => {
  res.json({ teams: getResponseTeamStatus() });
});

// GET /api/dashboard/villages
router.get('/villages', authenticate, (req, res) => {
  // Village list is available to all authenticated users, but exact sighting GPS only to officials
  res.json({ villages: db.villages });
});

// GET /api/dashboard/audit (admin only)
router.get('/audit', authenticate, authorize('ADMIN'), (req, res) => {
  const log = [...db.auditLog].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 100);
  res.json({ auditLog: log });
});

// GET /api/dashboard/full (complete dashboard for officials)
router.get('/full', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  try {
    const { analyzeAllVillages } = require('../agents/wildlifeMovementAgent');
    const [summary, hotspots, species, trends, riskAnalyses, teams] = await Promise.all([
      Promise.resolve(getDashboardSummary()),
      Promise.resolve(getHotspots()),
      Promise.resolve(getSpeciesStats()),
      Promise.resolve(getTrends()),
      analyzeAllVillages(),
      Promise.resolve(getResponseTeamStatus()),
    ]);
    res.json({ summary, hotspots, speciesStats: species, trends, riskAnalyses, teams, generatedAt: new Date().toISOString(), dataNote: '[SYNTHETIC DEMO DATA] — All data is simulated for demonstration.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
