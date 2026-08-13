/**
 * SYNTHETIC / DEMO DATA
 * All data below is simulated for demonstration purposes.
 * Labels: [DEMO DATA] / [SYNTHETIC]
 * Real-world data can replace this by connecting live GPS feeds,
 * camera-trap APIs, and official Forest Department databases.
 */

const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ─── Villages ────────────────────────────────────────────────────────────────
const villages = [
  { id: 'v1', name: 'Sasan Gir', lat: 21.1244, lng: 70.6077, range: 'Gir East', population: 1200, livestockCount: 340 },
  { id: 'v2', name: 'Babariya', lat: 21.0933, lng: 70.5621, range: 'Gir West', population: 780, livestockCount: 210 },
  { id: 'v3', name: 'Kankai', lat: 21.1580, lng: 70.6420, range: 'Gir East', population: 560, livestockCount: 180 },
  { id: 'v4', name: 'Mitiyala', lat: 21.0710, lng: 70.7210, range: 'Gir South', population: 430, livestockCount: 120 },
  { id: 'v5', name: 'Dhari', lat: 21.3200, lng: 71.0200, range: 'Buffer Zone', population: 3400, livestockCount: 890 },
  { id: 'v6', name: 'Visavadar', lat: 21.3500, lng: 70.7300, range: 'Buffer Zone', population: 2100, livestockCount: 560 },
  { id: 'v7', name: 'Talala', lat: 20.9800, lng: 70.4700, range: 'Gir South', population: 1800, livestockCount: 420 },
  { id: 'v8', name: 'Una', lat: 20.8200, lng: 71.0400, range: 'Coastal', population: 4200, livestockCount: 310 },
];

// ─── Wildlife Sightings (last 30 days) ───────────────────────────────────────
const wildlifeSightings = [
  { id: 'ws1', species: 'Asiatic Lion', lat: 21.1100, lng: 70.6200, timestamp: '2026-08-10T06:22:00Z', nearestVillageId: 'v1', distanceKm: 2.1, source: 'CAMERA_TRAP', verified: true, notes: 'Male lion, adult' },
  { id: 'ws2', species: 'Leopard', lat: 21.0800, lng: 70.5500, timestamp: '2026-08-10T21:45:00Z', nearestVillageId: 'v2', distanceKm: 1.3, source: 'VILLAGER_REPORT', verified: true, notes: 'Near cattle pen' },
  { id: 'ws3', species: 'Asiatic Lion', lat: 21.1500, lng: 70.6300, timestamp: '2026-08-09T18:30:00Z', nearestVillageId: 'v3', distanceKm: 3.4, source: 'FOREST_PATROL', verified: true, notes: 'Pride of 3' },
  { id: 'ws4', species: 'Asiatic Lion', lat: 21.1200, lng: 70.6100, timestamp: '2026-08-11T04:10:00Z', nearestVillageId: 'v1', distanceKm: 1.8, source: 'GPS_COLLAR', verified: true, notes: 'Collared female, movement toward village' },
  { id: 'ws5', species: 'Leopard', lat: 21.0650, lng: 70.7100, timestamp: '2026-08-10T23:15:00Z', nearestVillageId: 'v4', distanceKm: 2.7, source: 'CAMERA_TRAP', verified: false, notes: 'Low image quality' },
  { id: 'ws6', species: 'Asiatic Lion', lat: 21.3100, lng: 71.0100, timestamp: '2026-08-08T19:00:00Z', nearestVillageId: 'v5', distanceKm: 4.2, source: 'VILLAGER_REPORT', verified: true, notes: 'Two males near water source' },
  { id: 'ws7', species: 'Leopard', lat: 21.1600, lng: 70.6500, timestamp: '2026-08-11T01:30:00Z', nearestVillageId: 'v3', distanceKm: 0.9, source: 'CAMERA_TRAP', verified: true, notes: 'Very close to village boundary' },
  { id: 'ws8', species: 'Asiatic Lion', lat: 20.9700, lng: 70.4600, timestamp: '2026-08-07T20:45:00Z', nearestVillageId: 'v7', distanceKm: 3.1, source: 'FOREST_PATROL', verified: true, notes: 'Old male, limping' },
];

// ─── Historical Incidents (past 6 months) ────────────────────────────────────
const incidents = [
  { id: 'inc1', incidentId: 'GIR-2026-0041', type: 'LIVESTOCK_ATTACK', species: 'Asiatic Lion', villageId: 'v1', villageName: 'Sasan Gir', date: '2026-08-10', time: '06:30', riskScore: 88, riskLevel: 'CRITICAL', status: 'RESOLVED', reportedBy: 'uid3', verifiedBy: 'uid2', teamAssigned: 'Team Alpha', resolutionTime: 2.5, description: 'Lion entered village and attacked 2 goats near eastern boundary', livestockLost: 2, humanInjury: false, wildlifeHarm: false, lat: 21.1100, lng: 70.6200, createdAt: '2026-08-10T06:35:00Z', updatedAt: '2026-08-10T09:05:00Z' },
  { id: 'inc2', incidentId: 'GIR-2026-0040', type: 'SIGHTING', species: 'Leopard', villageId: 'v2', villageName: 'Babariya', date: '2026-08-10', time: '21:50', riskScore: 72, riskLevel: 'HIGH', status: 'RESOLVED', reportedBy: 'uid3', verifiedBy: 'uid2', teamAssigned: 'Team Beta', resolutionTime: 1.8, description: 'Leopard spotted near cattle pen, no attack', livestockLost: 0, humanInjury: false, wildlifeHarm: false, lat: 21.0800, lng: 70.5500, createdAt: '2026-08-10T21:55:00Z', updatedAt: '2026-08-10T23:44:00Z' },
  { id: 'inc3', incidentId: 'GIR-2026-0039', type: 'HUMAN_ENCOUNTER', species: 'Asiatic Lion', villageId: 'v5', villageName: 'Dhari', date: '2026-08-08', time: '19:10', riskScore: 65, riskLevel: 'HIGH', status: 'RESOLVED', reportedBy: 'uid4', verifiedBy: 'uid2', teamAssigned: 'Team Alpha', resolutionTime: 3.1, description: 'Lion approached villager returning from fields. No injury.', livestockLost: 0, humanInjury: false, wildlifeHarm: false, lat: 21.3100, lng: 71.0100, createdAt: '2026-08-08T19:15:00Z', updatedAt: '2026-08-08T22:21:00Z' },
  { id: 'inc4', incidentId: 'GIR-2026-0038', type: 'LIVESTOCK_ATTACK', species: 'Leopard', villageId: 'v3', villageName: 'Kankai', date: '2026-08-11', time: '01:45', riskScore: 91, riskLevel: 'CRITICAL', status: 'RESPONDING', reportedBy: 'uid5', verifiedBy: 'uid2', teamAssigned: 'Team Gamma', resolutionTime: null, description: 'Leopard very close to village. Active response underway.', livestockLost: 1, humanInjury: false, wildlifeHarm: false, lat: 21.1600, lng: 70.6500, createdAt: '2026-08-11T01:50:00Z', updatedAt: '2026-08-11T02:30:00Z' },
  { id: 'inc5', incidentId: 'GIR-2026-0037', type: 'SIGHTING', species: 'Asiatic Lion', villageId: 'v4', villageName: 'Mitiyala', date: '2026-08-07', time: '05:20', riskScore: 45, riskLevel: 'MEDIUM', status: 'RESOLVED', reportedBy: 'uid6', verifiedBy: 'uid2', teamAssigned: 'Team Beta', resolutionTime: 1.2, description: 'Lion sighted at forest edge, moved back into forest', livestockLost: 0, humanInjury: false, wildlifeHarm: false, lat: 21.0650, lng: 70.7100, createdAt: '2026-08-07T05:25:00Z', updatedAt: '2026-08-07T06:37:00Z' },
  { id: 'inc6', incidentId: 'GIR-2026-0036', type: 'LIVESTOCK_ATTACK', species: 'Asiatic Lion', villageId: 'v1', villageName: 'Sasan Gir', date: '2026-07-28', time: '20:00', riskScore: 82, riskLevel: 'CRITICAL', status: 'RESOLVED', reportedBy: 'uid3', verifiedBy: 'uid2', teamAssigned: 'Team Alpha', resolutionTime: 2.0, description: '3 sheep killed near village boundary', livestockLost: 3, humanInjury: false, wildlifeHarm: false, lat: 21.1150, lng: 70.6050, createdAt: '2026-07-28T20:05:00Z', updatedAt: '2026-07-28T22:05:00Z' },
  { id: 'inc7', incidentId: 'GIR-2026-0035', type: 'LIVESTOCK_ATTACK', species: 'Leopard', villageId: 'v2', villageName: 'Babariya', date: '2026-07-20', time: '22:30', riskScore: 78, riskLevel: 'CRITICAL', status: 'RESOLVED', reportedBy: 'uid4', verifiedBy: 'uid2', teamAssigned: 'Team Beta', resolutionTime: 1.5, description: 'Leopard attacked buffalo calf', livestockLost: 1, humanInjury: false, wildlifeHarm: false, lat: 21.0900, lng: 70.5600, createdAt: '2026-07-20T22:35:00Z', updatedAt: '2026-07-21T00:05:00Z' },
  { id: 'inc8', incidentId: 'GIR-2026-0034', type: 'SIGHTING', species: 'Asiatic Lion', villageId: 'v7', villageName: 'Talala', date: '2026-08-07', time: '20:50', riskScore: 55, riskLevel: 'HIGH', status: 'RESOLVED', reportedBy: 'uid7', verifiedBy: 'uid2', teamAssigned: 'Team Gamma', resolutionTime: 2.2, description: 'Older lion sighted near village, showed unusual behavior', livestockLost: 0, humanInjury: false, wildlifeHarm: false, lat: 20.9700, lng: 70.4600, createdAt: '2026-08-07T20:55:00Z', updatedAt: '2026-08-07T23:11:00Z' },
];

// ─── Compensation Claims ──────────────────────────────────────────────────────
const compensationClaims = [
  { id: 'cc1', claimId: 'GW-2026-00125', incidentId: 'inc1', villageId: 'v1', villageName: 'Sasan Gir', reportedBy: 'uid3', reporterName: 'Ramesh Bhai', livestockType: 'Goat', livestockCount: 2, estimatedValue: 8000, date: '2026-08-10', species: 'Asiatic Lion', description: 'Two goats killed by lion near eastern boundary at dawn', hasPhotos: true, status: 'APPROVED', officialReview: 'uid2', amount: 7500, notes: 'Claim verified. Compensation approved per standard rates.', createdAt: '2026-08-10T08:00:00Z', updatedAt: '2026-08-10T15:30:00Z' },
  { id: 'cc2', claimId: 'GW-2026-00124', incidentId: 'inc7', villageId: 'v2', villageName: 'Babariya', reportedBy: 'uid4', reporterName: 'Dhiraj Patel', livestockType: 'Buffalo Calf', livestockCount: 1, estimatedValue: 25000, date: '2026-07-20', species: 'Leopard', description: 'Buffalo calf dragged away by leopard at night', hasPhotos: true, status: 'APPROVED', officialReview: 'uid2', amount: 22000, notes: 'Field verification done. Approved.', createdAt: '2026-07-21T07:00:00Z', updatedAt: '2026-07-23T11:00:00Z' },
  { id: 'cc3', claimId: 'GW-2026-00126', incidentId: 'inc6', villageId: 'v1', villageName: 'Sasan Gir', reportedBy: 'uid3', reporterName: 'Ramesh Bhai', livestockType: 'Sheep', livestockCount: 3, estimatedValue: 9000, date: '2026-07-28', species: 'Asiatic Lion', description: '3 sheep killed near village boundary', hasPhotos: true, status: 'DOCUMENT_VERIFICATION', officialReview: null, amount: null, notes: 'Awaiting official field verification.', createdAt: '2026-07-29T07:30:00Z', updatedAt: '2026-07-29T07:30:00Z' },
  { id: 'cc4', claimId: 'GW-2026-00127', incidentId: 'inc4', villageId: 'v3', villageName: 'Kankai', reportedBy: 'uid5', reporterName: 'Suresh Kumar', livestockType: 'Goat', livestockCount: 1, estimatedValue: 4000, date: '2026-08-11', species: 'Leopard', description: 'Goat taken by leopard during night', hasPhotos: false, status: 'SUBMITTED', officialReview: null, amount: null, notes: 'New claim. Photo documentation pending.', createdAt: '2026-08-11T05:00:00Z', updatedAt: '2026-08-11T05:00:00Z' },
];

// ─── Alerts ───────────────────────────────────────────────────────────────────
const alerts = [
  { id: 'al1', villageId: 'v1', villageName: 'Sasan Gir', riskLevel: 'CRITICAL', riskScore: 91, species: 'Asiatic Lion', source: 'VERIFIED_SIGHTING', message: 'Lion movement detected near Sasan Gir. Keep livestock secured.', isActive: true, createdAt: '2026-08-11T04:15:00Z', expiresAt: '2026-08-11T16:15:00Z' },
  { id: 'al2', villageId: 'v3', villageName: 'Kankai', riskLevel: 'CRITICAL', riskScore: 91, species: 'Leopard', source: 'VERIFIED_SIGHTING', message: 'Active leopard incident near Kankai. Response team deployed.', isActive: true, createdAt: '2026-08-11T01:55:00Z', expiresAt: '2026-08-11T13:55:00Z' },
  { id: 'al3', villageId: 'v2', villageName: 'Babariya', riskLevel: 'HIGH', riskScore: 72, species: 'Leopard', source: 'AI_PREDICTION', message: 'Elevated leopard activity predicted in Babariya area.', isActive: true, createdAt: '2026-08-11T06:00:00Z', expiresAt: '2026-08-11T18:00:00Z' },
  { id: 'al4', villageId: 'v4', villageName: 'Mitiyala', riskLevel: 'MEDIUM', riskScore: 45, species: 'Leopard', source: 'AI_PREDICTION', message: 'Moderate wildlife activity predicted near Mitiyala.', isActive: false, createdAt: '2026-08-10T10:00:00Z', expiresAt: '2026-08-10T22:00:00Z' },
];

// ─── Users ────────────────────────────────────────────────────────────────────
function createUsers() {
  const passwordHash = bcrypt.hashSync('demo1234', 10);
  return [
    { id: 'uid1', username: 'admin', email: 'admin@girforest.gov.in', passwordHash, role: 'ADMIN', name: 'System Administrator', village: null, phone: '+91-9900000001', createdAt: '2026-01-01T00:00:00Z' },
    { id: 'uid2', username: 'ranger_mehta', email: 'mehta@girforest.gov.in', passwordHash, role: 'FOREST_OFFICIAL', name: 'RFO Mehta', village: null, phone: '+91-9900000002', badge: 'GFD-045', range: 'Gir East', createdAt: '2026-01-01T00:00:00Z' },
    { id: 'uid3', username: 'ramesh_v1', email: 'ramesh@sasan.in', passwordHash, role: 'VILLAGER', name: 'Ramesh Bhai', village: 'v1', villageName: 'Sasan Gir', phone: '+91-9800000003', createdAt: '2026-02-01T00:00:00Z' },
    { id: 'uid4', username: 'dhiraj_v2', email: 'dhiraj@babariya.in', passwordHash, role: 'VILLAGER', name: 'Dhiraj Patel', village: 'v2', villageName: 'Babariya', phone: '+91-9800000004', createdAt: '2026-02-01T00:00:00Z' },
    { id: 'uid5', username: 'suresh_v3', email: 'suresh@kankai.in', passwordHash, role: 'VILLAGER', name: 'Suresh Kumar', village: 'v3', villageName: 'Kankai', phone: '+91-9800000005', createdAt: '2026-02-01T00:00:00Z' },
    { id: 'uid6', username: 'priya_v4', email: 'priya@mitiyala.in', passwordHash, role: 'VILLAGER', name: 'Priya Devi', village: 'v4', villageName: 'Mitiyala', phone: '+91-9800000006', createdAt: '2026-02-01T00:00:00Z' },
    { id: 'uid7', username: 'kiran_v7', email: 'kiran@talala.in', passwordHash, role: 'VILLAGER', name: 'Kiran Bhai', village: 'v7', villageName: 'Talala', phone: '+91-9800000007', createdAt: '2026-02-01T00:00:00Z' },
    { id: 'uid8', username: 'ranger_joshi', email: 'joshi@girforest.gov.in', passwordHash, role: 'FOREST_OFFICIAL', name: 'RFO Joshi', village: null, phone: '+91-9900000008', badge: 'GFD-067', range: 'Gir West', createdAt: '2026-01-01T00:00:00Z' },
  ];
}

// ─── Response Teams ───────────────────────────────────────────────────────────
const responseTeams = [
  { id: 'team1', name: 'Team Alpha', range: 'Gir East', members: 4, status: 'AVAILABLE', currentIncident: null, contact: '+91-9900001001' },
  { id: 'team2', name: 'Team Beta', range: 'Gir West', members: 3, status: 'AVAILABLE', currentIncident: null, contact: '+91-9900001002' },
  { id: 'team3', name: 'Team Gamma', range: 'Gir South', members: 4, status: 'DEPLOYED', currentIncident: 'inc4', contact: '+91-9900001003' },
  { id: 'team4', name: 'Team Delta', range: 'Buffer Zone', members: 3, status: 'AVAILABLE', currentIncident: null, contact: '+91-9900001004' },
];

// ─── Weather Conditions (current) ────────────────────────────────────────────
const weatherData = {
  timestamp: '2026-08-11T06:00:00Z',
  temperature: 28,
  humidity: 74,
  rainfall: 0,
  windSpeed: 12,
  season: 'MONSOON',
  moonPhase: 'WANING_GIBBOUS',
  visibility: 'GOOD',
  notes: '[SYNTHETIC DATA] Monsoon season increases wildlife movement near villages due to flooded water sources'
};

// ─── Statistics ───────────────────────────────────────────────────────────────
const stats = {
  totalIncidents2026: 41,
  resolvedIncidents: 38,
  openIncidents: 3,
  avgResponseTimeHours: 2.1,
  totalLivestockLost: 28,
  compensationClaimsTotal: 18,
  compensationClaimsApproved: 14,
  compensationAmountPaid: 312000,
  humanInjuries: 0,
  wildlifeHarm: 0,
  speciesBreakdown: { 'Asiatic Lion': 24, 'Leopard': 17 },
  monthlyTrend: [
    { month: 'Mar 2026', incidents: 3 },
    { month: 'Apr 2026', incidents: 5 },
    { month: 'May 2026', incidents: 4 },
    { month: 'Jun 2026', incidents: 7 },
    { month: 'Jul 2026', incidents: 9 },
    { month: 'Aug 2026', incidents: 8 },
  ],
  hotspotVillages: [
    { villageId: 'v1', villageName: 'Sasan Gir', incidentCount: 14, riskLevel: 'CRITICAL' },
    { villageId: 'v2', villageName: 'Babariya', incidentCount: 9, riskLevel: 'HIGH' },
    { villageId: 'v3', villageName: 'Kankai', incidentCount: 7, riskLevel: 'HIGH' },
    { villageId: 'v4', villageName: 'Mitiyala', incidentCount: 4, riskLevel: 'MEDIUM' },
    { villageId: 'v7', villageName: 'Talala', incidentCount: 4, riskLevel: 'MEDIUM' },
  ]
};

// In-memory store (simulates a database)
let db = {
  users: createUsers(),
  villages,
  wildlifeSightings,
  incidents,
  compensationClaims,
  alerts,
  responseTeams,
  weatherData,
  stats,
  auditLog: [],
};

function addAuditLog(userId, action, entityType, entityId, details = '') {
  db.auditLog.push({
    id: uuidv4(),
    userId,
    action,
    entityType,
    entityId,
    details,
    timestamp: new Date().toISOString()
  });
}

module.exports = { db, addAuditLog };
