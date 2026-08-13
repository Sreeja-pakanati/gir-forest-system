/**
 * Agent 1: Wildlife Movement Prediction Agent
 * Analyzes sightings and environmental data to predict wildlife movement risk.
 * Uses IBM Granite LLM for natural-language explanation (with mock fallback).
 */

const { db } = require('../data/syntheticData');
const { calculateRiskScore, getTimeOfDay } = require('../utils/riskScoring');
const graniteService = require('../utils/graniteService');

function getSightingsNearVillage(villageId, radiusKm = 5, hoursBack = 48) {
  const village = db.villages.find(v => v.id === villageId);
  if (!village) return [];
  const cutoff = new Date(Date.now() - hoursBack * 60 * 60 * 1000);
  return db.wildlifeSightings.filter(s => {
    const d = haversineKm(village.lat, village.lng, s.lat, s.lng);
    return d <= radiusKm && new Date(s.timestamp) >= cutoff;
  });
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getRecentIncidentCount(villageId, daysBack = 90) {
  const cutoff = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);
  return db.incidents.filter(i => i.villageId === villageId && new Date(i.createdAt) >= cutoff).length;
}

function getNearest(sightings, village) {
  if (!sightings.length) return 10;
  return Math.min(...sightings.map(s => haversineKm(village.lat, village.lng, s.lat, s.lng)));
}

async function analyzeVillageRisk(villageId, requestedBy = null) {
  const village = db.villages.find(v => v.id === villageId);
  if (!village) throw new Error('Village not found');

  const nearbySightings = getSightingsNearVillage(villageId);
  const historicalCount = getRecentIncidentCount(villageId);
  const nearestKm = getNearest(nearbySightings, village);
  const timeOfDay = getTimeOfDay();
  const livestock = village.livestockCount > 300 ? 'HIGH' : village.livestockCount > 150 ? 'MEDIUM' : 'LOW';
  const season = db.weatherData.season;

  const dominantSpecies = nearbySightings.length > 0
    ? nearbySightings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0].species
    : 'Asiatic Lion';

  const riskResult = calculateRiskScore({
    recentSightingsNearby: nearbySightings,
    distanceToNearestSightingKm: nearestKm,
    historicalIncidentCount: historicalCount,
    timeOfDay,
    season,
    livestockDensity: livestock,
    villageProximityToForestKm: village.id === 'v1' ? 1.5 : 3,
    species: dominantSpecies,
  });

  const explanation = await graniteService.generateRiskExplanation({
    village: village.name,
    species: dominantSpecies,
    score: riskResult.score,
    level: riskResult.level,
    factors: riskResult.factors,
    sightingCount: nearbySightings.length,
  });

  return {
    agentId: 'WILDLIFE_MOVEMENT_AGENT',
    villageId,
    villageName: village.name,
    range: village.range,
    species: dominantSpecies,
    riskScore: riskResult.score,
    riskLevel: riskResult.level,
    riskColor: riskResult.color,
    factors: riskResult.factors,
    recentSightingsCount: nearbySightings.length,
    nearestSightingKm: parseFloat(nearestKm.toFixed(2)),
    historicalIncidents: historicalCount,
    timeOfDay,
    season,
    livestockDensity: livestock,
    graniteExplanation: explanation,
    disclaimer: riskResult.disclaimer,
    dataSource: riskResult.dataSource,
    analyzedAt: riskResult.calculatedAt,
    analyzedBy: requestedBy || 'SYSTEM',
    note: 'SYNTHETIC DATA — For demonstration only',
  };
}

async function analyzeAllVillages() {
  const results = [];
  for (const village of db.villages) {
    const r = await analyzeVillageRisk(village.id);
    results.push(r);
  }
  return results.sort((a, b) => b.riskScore - a.riskScore);
}

module.exports = { analyzeVillageRisk, analyzeAllVillages, getSightingsNearVillage, haversineKm };
