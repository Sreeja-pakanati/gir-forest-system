/**
 * Agent 5: Conflict Hotspot Dashboard Agent
 * Aggregates all data for the analytics dashboard.
 * Officials only — sensitive location data is not exposed to public.
 */

const { db } = require('../data/syntheticData');

function getDashboardSummary() {
  const activeAlerts = db.alerts.filter(a => a.isActive && new Date(a.expiresAt) > new Date());
  const openIncidents = db.incidents.filter(i => !['RESOLVED'].includes(i.status));
  const resolvedIncidents = db.incidents.filter(i => i.status === 'RESOLVED');
  const criticalIncidents = db.incidents.filter(i => i.riskLevel === 'CRITICAL' && i.status !== 'RESOLVED');

  const avgResolutionTime = resolvedIncidents.length
    ? (resolvedIncidents.filter(i => i.resolutionTime).reduce((s, i) => s + i.resolutionTime, 0) / resolvedIncidents.filter(i => i.resolutionTime).length).toFixed(1)
    : 'N/A';

  const totalLivestockLost = db.incidents.reduce((s, i) => s + (i.livestockLost || 0), 0);
  const pendingClaims = db.compensationClaims.filter(c => !['APPROVED', 'REJECTED', 'DISBURSED'].includes(c.status)).length;

  return {
    summary: {
      totalIncidents: db.incidents.length,
      openIncidents: openIncidents.length,
      criticalIncidents: criticalIncidents.length,
      activeAlerts: activeAlerts.length,
      resolvedIncidents: resolvedIncidents.length,
      avgResolutionTimeHours: parseFloat(avgResolutionTime),
      totalLivestockLost,
      pendingCompensationClaims: pendingClaims,
      deployedTeams: db.responseTeams.filter(t => t.status === 'DEPLOYED').length,
    },
    disclaimer: '[SYNTHETIC DEMO DATA] — All statistics are simulated for demonstration purposes.',
  };
}

function getHotspots() {
  const incidentsByVillage = {};
  db.incidents.forEach(inc => {
    if (!incidentsByVillage[inc.villageId]) {
      incidentsByVillage[inc.villageId] = { villageId: inc.villageId, villageName: inc.villageName, incidents: 0, livestock: 0, criticalCount: 0, species: {} };
    }
    incidentsByVillage[inc.villageId].incidents++;
    incidentsByVillage[inc.villageId].livestock += inc.livestockLost || 0;
    if (inc.riskLevel === 'CRITICAL') incidentsByVillage[inc.villageId].criticalCount++;
    incidentsByVillage[inc.villageId].species[inc.species] = (incidentsByVillage[inc.villageId].species[inc.species] || 0) + 1;
  });

  return Object.values(incidentsByVillage)
    .map(v => {
      const village = db.villages.find(vi => vi.id === v.villageId);
      return {
        ...v,
        lat: village?.lat,
        lng: village?.lng,
        range: village?.range,
        riskLevel: v.criticalCount > 2 ? 'CRITICAL' : v.incidents > 4 ? 'HIGH' : v.incidents > 1 ? 'MEDIUM' : 'LOW',
      };
    })
    .sort((a, b) => b.incidents - a.incidents);
}

function getSpeciesStats() {
  const stats = {};
  db.incidents.forEach(i => {
    if (!stats[i.species]) stats[i.species] = { species: i.species, total: 0, livestock: 0, resolved: 0, avgResponseTime: 0, times: [] };
    stats[i.species].total++;
    stats[i.species].livestock += i.livestockLost || 0;
    if (i.status === 'RESOLVED') {
      stats[i.species].resolved++;
      if (i.resolutionTime) stats[i.species].times.push(i.resolutionTime);
    }
  });
  Object.values(stats).forEach(s => {
    s.avgResponseTime = s.times.length ? parseFloat((s.times.reduce((a, b) => a + b, 0) / s.times.length).toFixed(1)) : 0;
    delete s.times;
  });
  return Object.values(stats);
}

function getTrends() {
  return db.stats.monthlyTrend;
}

function getRecentSightings(limit = 10, forPublic = false) {
  const sightings = [...db.wildlifeSightings]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);

  if (forPublic) {
    // Strip precise location for public-facing views
    return sightings.map(s => ({
      id: s.id,
      species: s.species,
      nearestVillage: db.villages.find(v => v.id === s.nearestVillageId)?.name,
      distanceKm: s.distanceKm,
      timestamp: s.timestamp,
      verified: s.verified,
      source: s.source,
      // lat/lng intentionally excluded
    }));
  }
  return sightings;
}

function getResponseTeamStatus() {
  return db.responseTeams.map(t => ({
    ...t,
    currentIncidentDetails: t.currentIncident
      ? db.incidents.find(i => i.id === t.currentIncident || i.incidentId === t.currentIncident)?.incidentId
      : null,
  }));
}

module.exports = { getDashboardSummary, getHotspots, getSpeciesStats, getTrends, getRecentSightings, getResponseTeamStatus };
