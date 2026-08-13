/**
 * Agent 4: Livestock Loss Compensation Assistant Agent
 * Assists villagers with claim submission and officials with review.
 * IMPORTANT: AI does NOT approve or reject claims — authorized officials only.
 */

const { v4: uuidv4 } = require('uuid');
const { db, addAuditLog } = require('../data/syntheticData');
const graniteService = require('../utils/graniteService');

const CLAIM_STATUSES = ['SUBMITTED', 'DOCUMENT_VERIFICATION', 'FIELD_VERIFICATION', 'APPROVED', 'REJECTED', 'DISBURSED'];

function generateClaimId() {
  const year = new Date().getFullYear();
  const next = db.compensationClaims.length + 128;
  return `GW-${year}-${String(next).padStart(5, '0')}`;
}

async function submitClaim({ reportedBy, incidentId, villageId, livestockType, livestockCount, estimatedValue, date, description, species, hasPhotos = false }) {
  const user = db.users.find(u => u.id === reportedBy);
  const village = db.villages.find(v => v.id === villageId);
  if (!user || !village) throw new Error('User or village not found');

  const requiredFields = { livestockType, livestockCount, date, description, species };
  const missing = Object.entries(requiredFields).filter(([, v]) => !v).map(([k]) => k);

  const claim = {
    id: uuidv4(),
    claimId: generateClaimId(),
    incidentId: incidentId || null,
    villageId,
    villageName: village.name,
    reportedBy,
    reporterName: user.name,
    livestockType,
    livestockCount: parseInt(livestockCount) || 0,
    estimatedValue: parseInt(estimatedValue) || 0,
    date,
    species,
    description,
    hasPhotos,
    status: missing.length === 0 ? 'SUBMITTED' : 'INCOMPLETE',
    missingFields: missing,
    officialReview: null,
    amount: null,
    notes: '',
    timeline: [{ status: 'SUBMITTED', timestamp: new Date().toISOString(), by: reportedBy, note: 'Claim submitted by villager' }],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    aiNote: '⚠️ AI assistance provided for data extraction only. Claim approval/rejection requires authorized forest official review.',
  };

  if (missing.length > 0) {
    claim.villagerGuidance = `Your claim is missing: ${missing.join(', ')}. Please provide these details to proceed.`;
  } else {
    claim.villagerGuidance = `✅ Claim ${claim.claimId} submitted successfully. Status: DOCUMENT VERIFICATION. You will be contacted by forest officials. Keep all evidence (photos, witnesses) available.`;
  }

  db.compensationClaims.unshift(claim);
  addAuditLog(reportedBy, 'SUBMIT_CLAIM', 'Claim', claim.id);
  return claim;
}

function updateClaimStatus({ claimId, newStatus, userId, amount = null, notes = '' }) {
  const claim = db.compensationClaims.find(c => c.id === claimId || c.claimId === claimId);
  if (!claim) throw new Error('Claim not found');

  const user = db.users.find(u => u.id === userId);
  if (!user || !['FOREST_OFFICIAL', 'ADMIN'].includes(user.role)) {
    throw new Error('Only authorized officials can update claim status. AI cannot approve/reject claims.');
  }
  if (!CLAIM_STATUSES.includes(newStatus)) throw new Error('Invalid claim status');

  claim.status = newStatus;
  claim.officialReview = userId;
  if (amount !== null) claim.amount = amount;
  if (notes) claim.notes = notes;
  claim.updatedAt = new Date().toISOString();
  claim.timeline.push({ status: newStatus, timestamp: new Date().toISOString(), by: userId, note: notes });

  addAuditLog(userId, `CLAIM_${newStatus}`, 'Claim', claim.id, notes);
  return claim;
}

function getClaims({ status, villageId, reportedBy, limit = 50 } = {}) {
  let list = [...db.compensationClaims];
  if (status) list = list.filter(c => c.status === status);
  if (villageId) list = list.filter(c => c.villageId === villageId);
  if (reportedBy) list = list.filter(c => c.reportedBy === reportedBy);
  return list.slice(0, limit);
}

async function extractFromText(rawText) {
  const extracted = await graniteService.extractClaimInfo(rawText);
  return {
    extracted,
    note: '[IBM Granite AI - Demo Mode] Extracted structured information. Please verify all fields before submitting.',
    disclaimer: 'AI extraction may contain errors. Verify all data before submission.',
  };
}

module.exports = { submitClaim, updateClaimStatus, getClaims, extractFromText, CLAIM_STATUSES };
