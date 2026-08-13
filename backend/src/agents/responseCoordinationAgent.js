/**
 * Agent 3: Forest Department Response Coordination Agent
 * Helps forest officials coordinate and prioritize incident responses.
 */

const { v4: uuidv4 } = require('uuid');
const { db, addAuditLog } = require('../data/syntheticData');
const graniteService = require('../utils/graniteService');

const STATUS_FLOW = ['REPORTED', 'VERIFYING', 'TEAM_ASSIGNED', 'RESPONDING', 'RESOLVED'];

function generateIncidentId() {
  const year = new Date().getFullYear();
  const next = db.incidents.length + 42;
  return `GIR-${year}-${String(next).padStart(4, '0')}`;
}

async function createIncident({ type, species, villageId, date, time, description, reportedBy, riskScore, riskLevel, lat, lng, livestockLost = 0 }) {
  const village = db.villages.find(v => v.id === villageId);
  if (!village) throw new Error('Village not found');

  const incident = {
    id: uuidv4(),
    incidentId: generateIncidentId(),
    type,
    species,
    villageId,
    villageName: village.name,
    date,
    time,
    riskScore: riskScore || 50,
    riskLevel: riskLevel || 'MEDIUM',
    status: 'REPORTED',
    reportedBy,
    verifiedBy: null,
    teamAssigned: null,
    resolutionTime: null,
    description,
    livestockLost,
    humanInjury: false,
    wildlifeHarm: false,
    lat: lat || village.lat,
    lng: lng || village.lng,
    timeline: [{ status: 'REPORTED', timestamp: new Date().toISOString(), by: reportedBy, note: 'Incident reported' }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const availableTeams = db.responseTeams.filter(t => t.status === 'AVAILABLE');
  const recommendation = await graniteService.generateResponseRecommendation({
    incident,
    availableTeams,
    riskScore: incident.riskScore,
  });
  incident.aiRecommendation = recommendation;
  incident.note = 'AI recommendation is advisory only. Final assignment is made by authorized forest officials.';

  db.incidents.unshift(incident);
  addAuditLog(reportedBy, 'CREATE_INCIDENT', 'Incident', incident.id, `${type} - ${species} at ${village.name}`);
  return incident;
}

async function updateIncidentStatus({ incidentId, newStatus, userId, note = '', teamId = null }) {
  const incident = db.incidents.find(i => i.id === incidentId || i.incidentId === incidentId);
  if (!incident) throw new Error('Incident not found');

  const currentIdx = STATUS_FLOW.indexOf(incident.status);
  const newIdx = STATUS_FLOW.indexOf(newStatus);
  if (newIdx === -1) throw new Error('Invalid status');

  const user = db.users.find(u => u.id === userId);
  if (!user) throw new Error('User not found');
  if (!['FOREST_OFFICIAL', 'ADMIN'].includes(user.role)) {
    throw new Error('Only forest officials can update incident status');
  }

  const prev = incident.status;
  incident.status = newStatus;
  incident.updatedAt = new Date().toISOString();

  if (newStatus === 'VERIFYING') incident.verifiedBy = userId;
  if (newStatus === 'TEAM_ASSIGNED' && teamId) {
    const team = db.responseTeams.find(t => t.id === teamId);
    if (team) {
      incident.teamAssigned = team.name;
      team.status = 'DEPLOYED';
      team.currentIncident = incidentId;
    }
  }
  if (newStatus === 'RESOLVED') {
    const created = new Date(incident.createdAt);
    incident.resolutionTime = parseFloat(((Date.now() - created) / 3600000).toFixed(1));
    if (incident.teamAssigned) {
      const team = db.responseTeams.find(t => t.name === incident.teamAssigned);
      if (team) { team.status = 'AVAILABLE'; team.currentIncident = null; }
    }
  }

  incident.timeline.push({ status: newStatus, timestamp: new Date().toISOString(), by: userId, note });
  addAuditLog(userId, `STATUS_${prev}_TO_${newStatus}`, 'Incident', incident.id, note);
  return incident;
}

function getIncidents({ status, species, villageId, riskLevel, limit = 50 } = {}) {
  let list = [...db.incidents];
  if (status) list = list.filter(i => i.status === status);
  if (species) list = list.filter(i => i.species === species);
  if (villageId) list = list.filter(i => i.villageId === villageId);
  if (riskLevel) list = list.filter(i => i.riskLevel === riskLevel);
  return list.slice(0, limit);
}

function escalateCritical() {
  return db.incidents.filter(i => i.riskScore >= 76 && ['REPORTED', 'VERIFYING'].includes(i.status));
}

module.exports = { createIncident, updateIncidentStatus, getIncidents, escalateCritical, STATUS_FLOW };
