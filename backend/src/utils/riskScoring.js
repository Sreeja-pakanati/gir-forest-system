/**
 * Wildlife Risk Scoring Engine
 * Transparent, explainable risk scoring (0-100).
 * 
 * IMPORTANT: This is a probabilistic estimate, NOT a guaranteed prediction.
 * Animal movement is inherently unpredictable. Scores represent risk levels
 * based on historical patterns and environmental factors.
 */

const RISK_LEVELS = {
  LOW: { min: 0, max: 25, label: 'LOW', color: '#22c55e' },
  MEDIUM: { min: 26, max: 50, label: 'MEDIUM', color: '#f59e0b' },
  HIGH: { min: 51, max: 75, label: 'HIGH', color: '#f97316' },
  CRITICAL: { min: 76, max: 100, label: 'CRITICAL', color: '#ef4444' },
};

function getRiskLevel(score) {
  if (score <= 25) return RISK_LEVELS.LOW;
  if (score <= 50) return RISK_LEVELS.MEDIUM;
  if (score <= 75) return RISK_LEVELS.HIGH;
  return RISK_LEVELS.CRITICAL;
}

/**
 * Calculate risk score for a village based on available data.
 * Returns { score, level, factors, explanation }
 */
function calculateRiskScore(params) {
  const {
    recentSightingsNearby = [],   // sightings within 5km in last 48h
    distanceToNearestSightingKm = 10,
    historicalIncidentCount = 0,   // incidents in past 3 months
    timeOfDay,                     // 'DAY' | 'DUSK' | 'NIGHT' | 'DAWN'
    season,                        // 'MONSOON' | 'SUMMER' | 'WINTER'
    livestockDensity = 'LOW',      // 'LOW' | 'MEDIUM' | 'HIGH'
    villageProximityToForestKm = 5,
    species = 'Asiatic Lion',
  } = params;

  let score = 0;
  const factors = [];

  // Factor 1: Recent sightings nearby (max 35 pts)
  const sightingCount = recentSightingsNearby.length;
  if (sightingCount >= 3) {
    score += 35;
    factors.push({ factor: 'Multiple recent sightings nearby', weight: 35, description: `${sightingCount} sightings within 5km in last 48 hours` });
  } else if (sightingCount === 2) {
    score += 25;
    factors.push({ factor: 'Recent sightings in area', weight: 25, description: '2 sightings within 5km in last 48 hours' });
  } else if (sightingCount === 1) {
    score += 15;
    factors.push({ factor: 'Single recent sighting nearby', weight: 15, description: '1 sighting within 5km in last 48 hours' });
  }

  // Factor 2: Distance to nearest sighting (max 20 pts)
  if (distanceToNearestSightingKm <= 1) {
    score += 20;
    factors.push({ factor: 'Wildlife extremely close', weight: 20, description: `Nearest sighting ${distanceToNearestSightingKm.toFixed(1)}km away` });
  } else if (distanceToNearestSightingKm <= 2) {
    score += 15;
    factors.push({ factor: 'Wildlife very close', weight: 15, description: `Nearest sighting ${distanceToNearestSightingKm.toFixed(1)}km away` });
  } else if (distanceToNearestSightingKm <= 4) {
    score += 8;
    factors.push({ factor: 'Wildlife in nearby area', weight: 8, description: `Nearest sighting ${distanceToNearestSightingKm.toFixed(1)}km away` });
  }

  // Factor 3: Historical conflict frequency (max 15 pts)
  if (historicalIncidentCount >= 5) {
    score += 15;
    factors.push({ factor: 'High-frequency conflict location', weight: 15, description: `${historicalIncidentCount} incidents in past 3 months` });
  } else if (historicalIncidentCount >= 2) {
    score += 8;
    factors.push({ factor: 'Moderate conflict history', weight: 8, description: `${historicalIncidentCount} incidents in past 3 months` });
  } else if (historicalIncidentCount === 1) {
    score += 4;
    factors.push({ factor: 'Previous conflict recorded', weight: 4, description: '1 incident in past 3 months' });
  }

  // Factor 4: Time of day (max 15 pts)
  const timeWeights = { DAWN: 12, DUSK: 15, NIGHT: 15, DAY: 3 };
  const timeWeight = timeWeights[timeOfDay] || 5;
  if (timeWeight > 0) {
    score += timeWeight;
    factors.push({ factor: `High-risk time period (${timeOfDay})`, weight: timeWeight, description: 'Lions and leopards are most active at dawn, dusk, and night' });
  }

  // Factor 5: Livestock density (max 10 pts)
  const livestockWeights = { HIGH: 10, MEDIUM: 6, LOW: 2 };
  const lw = livestockWeights[livestockDensity] || 2;
  score += lw;
  factors.push({ factor: `${livestockDensity} livestock density`, weight: lw, description: 'Higher livestock presence attracts predators' });

  // Factor 6: Season (max 5 pts)
  if (season === 'MONSOON') {
    score += 5;
    factors.push({ factor: 'Monsoon season', weight: 5, description: 'Flooding drives wildlife closer to settlements' });
  } else if (season === 'SUMMER') {
    score += 3;
    factors.push({ factor: 'Summer (dry season)', weight: 3, description: 'Reduced water sources increase wildlife movement' });
  }

  score = Math.min(100, Math.max(0, Math.round(score)));
  const riskLevel = getRiskLevel(score);

  return {
    score,
    level: riskLevel.label,
    color: riskLevel.color,
    factors,
    disclaimer: '⚠️ This is an AI-generated risk estimate based on historical patterns. It is NOT a guaranteed prediction. Animal movement is inherently unpredictable.',
    dataSource: '[SYNTHETIC DEMO DATA] — Real GPS, camera-trap, and patrol data would improve accuracy.',
    calculatedAt: new Date().toISOString(),
  };
}

function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 8) return 'DAWN';
  if (hour >= 17 && hour < 20) return 'DUSK';
  if (hour >= 20 || hour < 5) return 'NIGHT';
  return 'DAY';
}

module.exports = { calculateRiskScore, getRiskLevel, getTimeOfDay, RISK_LEVELS };
