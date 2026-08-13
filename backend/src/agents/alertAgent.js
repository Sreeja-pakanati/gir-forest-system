/**
 * Agent 2: Village Alert & Early Warning Agent
 * Converts risk predictions into structured alerts for villagers.
 */

const { v4: uuidv4 } = require('uuid');
const { db, addAuditLog } = require('../data/syntheticData');
const graniteService = require('../utils/graniteService');

async function createAlert({ villageId, riskScore, riskLevel, species, source, factors, triggeredBy = 'SYSTEM' }) {
  const village = db.villages.find(v => v.id === villageId);
  if (!village) throw new Error('Village not found');

  // Remove existing active alert for same village/species
  db.alerts = db.alerts.map(a => {
    if (a.villageId === villageId && a.isActive) return { ...a, isActive: false };
    return a;
  });

  const message = await graniteService.generateAlertMessage({
    village: village.name,
    species,
    riskLevel,
    factors: factors || [],
    source,
  });

  const expiryHours = riskLevel === 'CRITICAL' ? 12 : riskLevel === 'HIGH' ? 8 : 6;
  const now = new Date();
  const alert = {
    id: uuidv4(),
    villageId,
    villageName: village.name,
    riskLevel,
    riskScore,
    species,
    source, // 'VERIFIED_SIGHTING' | 'AI_PREDICTION'
    message,
    safetyInstructions: getSafetyInstructions(riskLevel, species),
    isActive: true,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + expiryHours * 60 * 60 * 1000).toISOString(),
    createdBy: triggeredBy,
    disclaimer: source === 'AI_PREDICTION'
      ? '⚠️ This alert is based on AI risk prediction. It is NOT a confirmed sighting. Exercise standard precautions.'
      : '✅ This alert is based on a verified wildlife sighting report.',
  };

  db.alerts.push(alert);
  addAuditLog(triggeredBy, 'CREATE_ALERT', 'Alert', alert.id, `${riskLevel} alert for ${village.name}`);
  return alert;
}

function getSafetyInstructions(riskLevel, species) {
  const base = [
    '🚫 Do NOT approach, chase, photograph close-up, or confront the animal',
    '🚫 Do NOT attempt to trap or harm the animal',
    '📞 Call Forest Department Helpline: 1926 immediately if you see wildlife',
  ];
  const levelSpecific = {
    CRITICAL: [
      '🏠 Remain indoors if night-time or advised by officials',
      '🐄 Secure ALL livestock immediately in enclosed sheds',
      '💡 Use lights around livestock pens at night',
      '👥 Travel in groups only; avoid areas near forest boundaries',
    ],
    HIGH: [
      '🐄 Secure livestock in enclosed sheds before dusk',
      '💡 Use lights around your property at night',
      '👀 Be extra alert when near forest edges',
    ],
    MEDIUM: [
      '🐄 Ensure livestock are secured overnight',
      '👀 Be alert near forest boundaries, especially at dawn/dusk',
    ],
    LOW: [
      '🐄 Standard practice: secure livestock overnight',
      '👀 Report any wildlife sighting to forest officials',
    ],
  };
  return [...(levelSpecific[riskLevel] || levelSpecific.LOW), ...base];
}

function getActiveAlerts(villageId = null) {
  const now = new Date();
  return db.alerts.filter(a => {
    const notExpired = new Date(a.expiresAt) > now;
    const matchVillage = villageId ? a.villageId === villageId : true;
    return a.isActive && notExpired && matchVillage;
  });
}

function deactivateAlert(alertId, userId) {
  const idx = db.alerts.findIndex(a => a.id === alertId);
  if (idx === -1) throw new Error('Alert not found');
  db.alerts[idx] = { ...db.alerts[idx], isActive: false, deactivatedAt: new Date().toISOString() };
  addAuditLog(userId, 'DEACTIVATE_ALERT', 'Alert', alertId);
  return db.alerts[idx];
}

module.exports = { createAlert, getActiveAlerts, deactivateAlert, getSafetyInstructions };
