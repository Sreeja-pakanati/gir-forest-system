/**
 * End-to-End Demo Workflow Route
 * Demonstrates the complete agentic workflow:
 * Sighting → Risk Analysis → Alert → Incident → Team Assignment → Claim → Dashboard
 */

const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { analyzeVillageRisk } = require('../agents/wildlifeMovementAgent');
const { createAlert } = require('../agents/alertAgent');
const { createIncident, updateIncidentStatus } = require('../agents/responseCoordinationAgent');
const { submitClaim } = require('../agents/compensationAgent');
const { getDashboardSummary } = require('../agents/dashboardAgent');
const { db, addAuditLog } = require('../data/syntheticData');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

/**
 * POST /api/demo/run-workflow
 * Runs the complete end-to-end demonstration scenario
 */
router.post('/run-workflow', authenticate, authorize('FOREST_OFFICIAL', 'ADMIN'), async (req, res) => {
  const steps = [];
  const demoVillageId = req.body.villageId || 'v1';
  const demoSpecies = req.body.species || 'Asiatic Lion';

  try {
    // Step 1: Synthetic wildlife sighting reported
    steps.push({ step: 1, name: 'Wildlife Sighting Reported', status: 'RUNNING' });
    const sighting = {
      id: uuidv4(),
      species: demoSpecies,
      lat: 21.1120,
      lng: 70.6180,
      timestamp: new Date().toISOString(),
      nearestVillageId: demoVillageId,
      distanceKm: 1.6,
      source: 'DEMO_SCENARIO',
      verified: false,
      notes: '[DEMO] Synthetic sighting for end-to-end workflow demonstration',
      reportedBy: req.user.id,
    };
    db.wildlifeSightings.unshift(sighting);
    addAuditLog(req.user.id, 'DEMO_SIGHTING', 'Sighting', sighting.id);
    steps[0].status = 'DONE';
    steps[0].data = { sightingId: sighting.id, species: sighting.species, distance: `${sighting.distanceKm}km` };

    // Step 2: Wildlife Movement Prediction Agent analyzes risk
    steps.push({ step: 2, name: 'Wildlife Movement Prediction Agent — Risk Analysis', status: 'RUNNING' });
    const riskAnalysis = await analyzeVillageRisk(demoVillageId, req.user.id);
    steps[1].status = 'DONE';
    steps[1].data = { riskScore: riskAnalysis.riskScore, riskLevel: riskAnalysis.riskLevel, topFactor: riskAnalysis.factors[0]?.factor, explanation: riskAnalysis.graniteExplanation };

    // Step 3: Village Alert Agent creates alert
    steps.push({ step: 3, name: 'Village Alert & Early Warning Agent — Alert Generated', status: 'RUNNING' });
    const alert = await createAlert({
      villageId: demoVillageId,
      riskScore: riskAnalysis.riskScore,
      riskLevel: riskAnalysis.riskLevel,
      species: demoSpecies,
      source: 'VERIFIED_SIGHTING',
      factors: riskAnalysis.factors,
      triggeredBy: req.user.id,
    });
    steps[2].status = 'DONE';
    steps[2].data = { alertId: alert.id, riskLevel: alert.riskLevel, message: alert.message.substring(0, 150) + '...' };

    // Step 4: Response Coordination Agent creates incident
    steps.push({ step: 4, name: 'Forest Response Coordination Agent — Incident Created', status: 'RUNNING' });
    const incident = await createIncident({
      type: 'LIVESTOCK_ATTACK',
      species: demoSpecies,
      villageId: demoVillageId,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      description: `[DEMO SCENARIO] ${demoSpecies} detected near village boundary. Response team required.`,
      reportedBy: req.user.id,
      riskScore: riskAnalysis.riskScore,
      riskLevel: riskAnalysis.riskLevel,
      livestockLost: 1,
    });
    steps[3].status = 'DONE';
    steps[3].data = { incidentId: incident.incidentId, status: incident.status, aiRecommendation: incident.aiRecommendation?.substring(0, 120) + '...' };

    // Step 5: Forest official verifies incident
    steps.push({ step: 5, name: 'Forest Official — Incident Verified', status: 'RUNNING' });
    await updateIncidentStatus({ incidentId: incident.id, newStatus: 'VERIFYING', userId: req.user.id, note: '[DEMO] Official verification' });
    steps[4].status = 'DONE';
    steps[4].data = { status: 'VERIFYING', verifiedBy: req.user.name };

    // Step 6: Assign available team
    steps.push({ step: 6, name: 'Forest Official — Response Team Assigned', status: 'RUNNING' });
    const availableTeam = db.responseTeams.find(t => t.status === 'AVAILABLE');
    if (availableTeam) {
      await updateIncidentStatus({ incidentId: incident.id, newStatus: 'TEAM_ASSIGNED', userId: req.user.id, note: `[DEMO] Team ${availableTeam.name} assigned`, teamId: availableTeam.id });
      steps[5].status = 'DONE';
      steps[5].data = { teamAssigned: availableTeam.name, teamRange: availableTeam.range };
    } else {
      steps[5].status = 'DONE';
      steps[5].data = { note: 'No available team (all deployed). Escalated.' };
    }

    // Step 7: Team responds
    steps.push({ step: 7, name: 'Response Team — Active Response', status: 'RUNNING' });
    await updateIncidentStatus({ incidentId: incident.id, newStatus: 'RESPONDING', userId: req.user.id, note: '[DEMO] Team on-site, response active' });
    steps[6].status = 'DONE';
    steps[6].data = { status: 'RESPONDING' };

    // Step 8: Incident resolved
    steps.push({ step: 8, name: 'Incident Resolved', status: 'RUNNING' });
    await updateIncidentStatus({ incidentId: incident.id, newStatus: 'RESOLVED', userId: req.user.id, note: '[DEMO] Wildlife guided back into forest. No human injury. Villagers safe.' });
    steps[7].status = 'DONE';
    steps[7].data = { status: 'RESOLVED', message: 'Wildlife guided back. Villagers safe. No harm to animal.' };

    // Step 9: Compensation claim submitted
    steps.push({ step: 9, name: 'Compensation Assistant — Claim Submitted', status: 'RUNNING' });
    const claim = await submitClaim({
      reportedBy: req.user.id,
      incidentId: incident.id,
      villageId: demoVillageId,
      livestockType: 'Goat',
      livestockCount: 1,
      estimatedValue: 4000,
      date: new Date().toISOString().split('T')[0],
      description: `[DEMO] 1 goat lost to ${demoSpecies} during incident ${incident.incidentId}`,
      species: demoSpecies,
      hasPhotos: true,
    });
    steps[8].status = 'DONE';
    steps[8].data = { claimId: claim.claimId, status: claim.status, guidance: claim.villagerGuidance };

    // Step 10: Dashboard updated
    steps.push({ step: 10, name: 'Conflict Hotspot Dashboard — Updated', status: 'RUNNING' });
    const dashSummary = getDashboardSummary();
    steps[9].status = 'DONE';
    steps[9].data = { totalIncidents: dashSummary.summary.totalIncidents, openIncidents: dashSummary.summary.openIncidents, activeAlerts: dashSummary.summary.activeAlerts };

    res.json({
      success: true,
      message: '✅ End-to-end demo workflow completed successfully',
      workflowId: uuidv4(),
      completedAt: new Date().toISOString(),
      steps,
      summary: {
        sightingReported: sighting.id,
        riskScore: riskAnalysis.riskScore,
        riskLevel: riskAnalysis.riskLevel,
        alertCreated: alert.id,
        incidentId: incident.incidentId,
        claimId: claim.claimId,
        finalStatus: 'RESOLVED',
      },
      note: '[DEMO DATA] This workflow used synthetic data for demonstration. All agents (Wildlife Movement, Alert, Response Coordination, Compensation, Dashboard) participated in the automated agentic workflow.',
    });

  } catch (err) {
    const failedStep = steps.find(s => s.status === 'RUNNING');
    if (failedStep) failedStep.status = 'FAILED';
    res.status(500).json({ error: err.message, steps, partialSuccess: steps.filter(s => s.status === 'DONE').length });
  }
});

// GET /api/demo/credentials — list demo login credentials
router.get('/credentials', (req, res) => {
  res.json({
    note: '[DEMO CREDENTIALS] Use these to log in. Password for all accounts: demo1234',
    accounts: [
      { username: 'admin', role: 'ADMIN', description: 'Full system access, user management' },
      { username: 'ranger_mehta', role: 'FOREST_OFFICIAL', description: 'Forest official - Gir East range' },
      { username: 'ranger_joshi', role: 'FOREST_OFFICIAL', description: 'Forest official - Gir West range' },
      { username: 'ramesh_v1', role: 'VILLAGER', description: 'Villager - Sasan Gir' },
      { username: 'dhiraj_v2', role: 'VILLAGER', description: 'Villager - Babariya' },
      { username: 'suresh_v3', role: 'VILLAGER', description: 'Villager - Kankai' },
    ],
    password: 'demo1234',
  });
});

module.exports = router;
