/**
 * IBM Granite LLM Integration Service
 * Connects to IBM Granite via IBM Cloud watsonx.ai API.
 * Falls back to template-based responses when API key is not configured (demo mode).
 */

const axios = require('axios');
const { IBM_API_KEY, IBM_GRANITE_URL, IBM_PROJECT_ID } = require('../../config');

const DEMO_MODE = !IBM_API_KEY || IBM_API_KEY === 'demo-mode';

// IBM Granite model on watsonx.ai
const GRANITE_MODEL = 'ibm/granite-13b-instruct-v2';

async function getIBMAccessToken() {
  const res = await axios.post(
    'https://iam.cloud.ibm.com/identity/token',
    new URLSearchParams({ grant_type: 'urn:ibm:params:oauth:grant-type:apikey', apikey: IBM_API_KEY }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  return res.data.access_token;
}

async function callGranite(prompt, maxTokens = 300) {
  if (DEMO_MODE) return null;
  try {
    const token = await getIBMAccessToken();
    const res = await axios.post(
      `${IBM_GRANITE_URL}/ml/v1/text/generation?version=2023-05-29`,
      {
        model_id: GRANITE_MODEL,
        input: prompt,
        parameters: { max_new_tokens: maxTokens, temperature: 0.3, top_p: 0.9 },
        project_id: IBM_PROJECT_ID,
      },
      { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
    );
    return res.data.results?.[0]?.generated_text?.trim() || null;
  } catch (err) {
    console.warn('[Granite] API call failed, using mock response:', err.message);
    return null;
  }
}

// ─── Risk Explanation ─────────────────────────────────────────────────────────
async function generateRiskExplanation({ village, species, score, level, factors, sightingCount }) {
  const prompt = `You are a wildlife conflict risk assessment assistant for Gir Forest, India. 
Analyze the following risk data and provide a clear, brief explanation (3-4 sentences) for forest officials.

Village: ${village}
Species: ${species}
Risk Score: ${score}/100
Risk Level: ${level}
Recent Sightings (48h): ${sightingCount}
Key Risk Factors: ${factors.map(f => f.factor).join(', ')}

Explain the risk level, mention the main contributing factors, and advise on precautions. 
Keep it factual and avoid sensationalizing. Note this is an AI estimate, not a guaranteed prediction.`;

  const result = await callGranite(prompt, 200);
  if (result) return result;

  // Mock response (demo mode)
  return generateMockRiskExplanation({ village, species, score, level, factors, sightingCount });
}

function generateMockRiskExplanation({ village, species, score, level, factors }) {
  const topFactors = factors.slice(0, 3).map(f => f.factor.toLowerCase()).join(', ');
  const templates = {
    CRITICAL: `⚠️ [IBM Granite AI - Demo Mode] ${village} is currently at CRITICAL risk (${score}/100) for ${species} conflict. Key contributing factors include ${topFactors}. Immediate precautionary measures are strongly recommended — keep all livestock secured and ensure villagers remain informed. This is an AI-generated estimate; forest officials should verify on-ground conditions.`,
    HIGH: `[IBM Granite AI - Demo Mode] ${village} shows HIGH risk (${score}/100) for potential ${species} activity. The risk is elevated due to ${topFactors}. Villagers are advised to keep livestock secured and be alert, especially during dawn and dusk. This prediction should be confirmed by ground patrol teams.`,
    MEDIUM: `[IBM Granite AI - Demo Mode] ${village} has a MEDIUM risk level (${score}/100) for wildlife activity. Contributing factors include ${topFactors}. Standard precautions are advised. Forest patrol teams should be on regular watch. This is a probabilistic estimate based on historical data.`,
    LOW: `[IBM Granite AI - Demo Mode] ${village} currently shows LOW risk (${score}/100) for wildlife conflict. Conditions appear relatively stable, though ${topFactors || 'standard monitoring'} should be maintained. Regular vigilance and standard safety practices remain important.`,
  };
  return templates[level] || templates.MEDIUM;
}

// ─── Alert Message Generation ─────────────────────────────────────────────────
async function generateAlertMessage({ village, species, riskLevel, factors, source }) {
  const prompt = `You are a wildlife safety alert system for Gir Forest villages.
Generate a clear, calm safety alert for villagers (NOT forest officials).

Village: ${village}
Species: ${species}
Risk Level: ${riskLevel}
Source: ${source}
Top Factors: ${factors.slice(0, 2).map(f => f.factor).join(', ')}

Write a brief alert (2-3 sentences) that:
- Informs about the risk without causing panic
- Provides 2-3 specific safety actions villagers should take
- Does NOT reveal exact wildlife location
- Reminds to contact forest officials if sighting occurs
Keep language simple and accessible.`;

  const result = await callGranite(prompt, 150);
  if (result) return result;

  return generateMockAlertMessage({ village, species, riskLevel, source });
}

function generateMockAlertMessage({ village, species, riskLevel, source }) {
  const sourceLabel = source === 'VERIFIED_SIGHTING' ? 'A verified sighting has been reported' : 'AI monitoring has detected elevated activity';
  const actions = {
    CRITICAL: ['Keep all livestock in secured enclosures immediately', 'Remain indoors after dark', 'Do NOT approach or follow the animal', 'Contact forest officials: 1926'],
    HIGH: ['Secure livestock before dusk', 'Avoid travelling alone at dawn/dusk', 'Report any sighting to forest officials: 1926'],
    MEDIUM: ['Keep livestock secured at night', 'Be alert when near forest boundaries', 'Report unusual wildlife activity to forest officials'],
    LOW: ['Maintain standard precautions', 'Ensure livestock are secured overnight'],
  };
  const acts = (actions[riskLevel] || actions.LOW).map(a => `• ${a}`).join('\n');
  return `[IBM Granite AI - Demo Mode] ${sourceLabel} near ${village} involving ${species}. Risk Level: ${riskLevel}.\n\nRecommended Actions:\n${acts}\n\nEmergency: Forest Department Helpline 1926`;
}

// ─── Compensation Claim Extraction ───────────────────────────────────────────
async function extractClaimInfo(rawText) {
  const prompt = `Extract structured information from this livestock loss report for Gir Forest compensation system.

Report: "${rawText}"

Extract and return JSON with these fields (use null if not found):
- reporterName, village, date, livestockType, livestockCount, estimatedValue, description, hasEvidence

Return only valid JSON.`;

  const result = await callGranite(prompt, 200);
  if (result) {
    try {
      const jsonMatch = result.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {}
  }
  return { extracted: false, note: 'Manual entry required' };
}

// ─── Incident Summarization ───────────────────────────────────────────────────
async function summarizeIncident(incident) {
  const prompt = `Summarize this wildlife conflict incident for a forest official briefing (2-3 sentences, factual):

Incident ID: ${incident.incidentId}
Type: ${incident.type}
Species: ${incident.species}
Location: ${incident.villageName}
Date: ${incident.date} ${incident.time}
Description: ${incident.description}
Status: ${incident.status}
Livestock Lost: ${incident.livestockLost}
Human Injury: ${incident.humanInjury ? 'Yes' : 'No'}`;

  const result = await callGranite(prompt, 150);
  if (result) return result;
  return `[Demo] ${incident.type.replace('_', ' ')} involving ${incident.species} at ${incident.villageName} on ${incident.date}. ${incident.description} Status: ${incident.status}. ${incident.livestockLost ? `${incident.livestockLost} livestock lost.` : 'No livestock lost.'} ${incident.humanInjury ? 'Human injury reported.' : 'No human injuries.'}`;
}

// ─── Decision Support ─────────────────────────────────────────────────────────
async function generateResponseRecommendation({ incident, availableTeams, riskScore }) {
  const teams = availableTeams.map(t => `${t.name} (${t.range}, ${t.members} members, ${t.status})`).join(', ');
  const prompt = `You are assisting a Gir Forest official with incident response prioritization.

Incident: ${incident.type} - ${incident.species} at ${incident.villageName}
Risk Score: ${riskScore}/100 (${incident.riskLevel})
Human Injury: ${incident.humanInjury ? 'YES' : 'No'}
Livestock Lost: ${incident.livestockLost}

Available Teams: ${teams}

Recommend: (1) Priority level, (2) Best team to assign, (3) Immediate action for officials.
Keep response brief and practical. Remember: final decision rests with authorized forest officials.`;

  const result = await callGranite(prompt, 200);
  if (result) return result;
  return `[Demo AI Recommendation] Priority: ${riskScore >= 76 ? 'IMMEDIATE' : 'NORMAL'}. Suggested assignment based on geographic range proximity. Recommended action: Verify incident on-ground before deploying team. Ensure villagers have been alerted. Final assignment decision rests with authorized forest officials.`;
}

module.exports = {
  generateRiskExplanation,
  generateAlertMessage,
  extractClaimInfo,
  summarizeIncident,
  generateResponseRecommendation,
  DEMO_MODE,
};
