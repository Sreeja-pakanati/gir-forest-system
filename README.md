# 🌿 Gir Forest Human-Wildlife Conflict Mitigation System

## AI-Based System Powered by IBM Bob · IBM Granite LLM · IBM Cloud

> ⚠️ **DEMO MODE** — All data is **SYNTHETIC** and simulated for demonstration purposes. No real wildlife tracking data is included.

---

## Overview

This system uses **Agentic AI** to help predict, prevent, detect, coordinate, and respond to human-wildlife conflict around Gir Forest, Gujarat, India — home of the last wild Asiatic Lion population.

It combines **5 specialized AI Agents** powered by **IBM Granite LLM**, each handling a distinct part of the conflict lifecycle.

---

## 🤖 AI Agents

| Agent | Purpose | IBM Granite Role |
|-------|---------|-----------------|
| **Wildlife Movement Prediction Agent** | Analyzes sightings, calculates risk scores for each village | Generates natural-language risk explanation |
| **Village Alert & Early Warning Agent** | Issues structured alerts with safety instructions | Generates contextual alert messages |
| **Forest Response Coordination Agent** | Creates and prioritizes incidents, assigns teams | Generates response recommendations |
| **Livestock Loss Compensation Assistant** | Processes compensation claims, assists villagers | Extracts structured data from free text |
| **Conflict Hotspot Dashboard Agent** | Aggregates all data for analytics and trends | Powers the official dashboard |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     IBM Cloud Deployment                         │
│                                                                  │
│  ┌──────────────┐    ┌──────────────────────────────────────┐  │
│  │   Frontend   │    │              Backend API              │  │
│  │   React.js   │◄──►│           Node.js/Express             │  │
│  │  (IBM Code   │    │                                        │  │
│  │   Engine)    │    │  ┌──────────┐  ┌──────────────────┐  │  │
│  └──────────────┘    │  │ Agent 1  │  │    Agent 2        │  │  │
│                      │  │ Wildlife  │  │  Alert & Warning  │  │  │
│  ┌──────────────┐    │  │ Movement  │  └──────────────────┘  │  │
│  │ IBM Granite  │◄──►│  └──────────┘  ┌──────────────────┐  │  │
│  │    LLM       │    │  ┌──────────┐  │    Agent 4        │  │  │
│  │ (watsonx.ai) │    │  │ Agent 3  │  │  Compensation     │  │  │
│  └──────────────┘    │  │ Response │  │  Assistant        │  │  │
│                      │  │ Coord.   │  └──────────────────┘  │  │
│  ┌──────────────┐    │  └──────────┘  ┌──────────────────┐  │  │
│  │  IBM Cloud   │    │                │    Agent 5        │  │  │
│  │   Object     │    │                │  Dashboard/       │  │  │
│  │  Storage     │    │                │  Hotspot          │  │  │
│  └──────────────┘    │                └──────────────────┘  │  │
│                      └──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure

```
gir-forest-system/
├── backend/
│   ├── config.js                      # Configuration
│   ├── package.json
│   └── src/
│       ├── server.js                  # Express server entry point
│       ├── agents/
│       │   ├── wildlifeMovementAgent.js    # Agent 1
│       │   ├── alertAgent.js              # Agent 2
│       │   ├── responseCoordinationAgent.js # Agent 3
│       │   ├── compensationAgent.js       # Agent 4
│       │   └── dashboardAgent.js          # Agent 5
│       ├── routes/
│       │   ├── auth.js
│       │   ├── sightings.js
│       │   ├── incidents.js
│       │   ├── alerts.js
│       │   ├── claims.js
│       │   ├── dashboard.js
│       │   └── demo.js                    # End-to-end demo workflow
│       ├── middleware/
│       │   └── auth.js                    # JWT authentication
│       ├── data/
│       │   └── syntheticData.js           # [SYNTHETIC] Demo dataset
│       └── utils/
│           ├── riskScoring.js             # Explainable risk engine
│           └── graniteService.js          # IBM Granite integration
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── context/AuthContext.jsx        # JWT auth context
        ├── utils/
        │   ├── api.js
        │   └── constants.js
        ├── pages/
        │   ├── LoginPage.jsx
        │   ├── VillagerApp.jsx            # Villager interface
        │   ├── OfficialApp.jsx            # Forest official interface
        │   └── AdminApp.jsx
        └── components/
            ├── villager/
            │   ├── VillagerHome.jsx
            │   ├── VillagerAlerts.jsx
            │   ├── ReportSighting.jsx
            │   ├── ReportLoss.jsx
            │   ├── MyClaims.jsx
            │   └── SafetyGuide.jsx
            └── official/
                ├── OfficialDashboard.jsx
                ├── IncidentManagement.jsx
                ├── SightingsPanel.jsx
                ├── AlertsManagement.jsx
                ├── ClaimsReview.jsx
                ├── HotspotMap.jsx
                └── DemoWorkflow.jsx
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### 1. Start the Backend

```bash
cd gir-forest-system/backend
npm install
npm run dev
# Server starts at http://localhost:5000
```

### 2. Start the Frontend

```bash
cd gir-forest-system/frontend
npm install
npm run dev
# Frontend starts at http://localhost:3000
```

### 3. Open the Application

Navigate to **http://localhost:3000**

---

## 🔑 Demo Login Credentials

All accounts use password: **`demo1234`**

| Username | Role | Access |
|----------|------|--------|
| `admin` | Administrator | Full system access |
| `ranger_mehta` | Forest Official | Dashboard, incidents, risk analysis |
| `ranger_joshi` | Forest Official | Dashboard, incidents, risk analysis |
| `ramesh_v1` | Villager (Sasan Gir) | Report sightings, alerts, claims |
| `dhiraj_v2` | Villager (Babariya) | Report sightings, alerts, claims |
| `suresh_v3` | Villager (Kankai) | Report sightings, alerts, claims |

---

## 🔧 IBM Granite Configuration

The system defaults to **demo/mock mode** when no IBM API key is configured. To enable real IBM Granite LLM:

1. Create an account on [IBM Cloud](https://cloud.ibm.com)
2. Create a **watsonx.ai** project
3. Generate an API key
4. Update `gir-forest-system/backend/config.js`:

```js
IBM_API_KEY: 'your-real-api-key',
IBM_PROJECT_ID: 'your-project-id',
IBM_GRANITE_URL: 'https://us-south.ml.cloud.ibm.com',
```

When a real API key is provided, the system will call `ibm/granite-13b-instruct-v2` for:
- Risk score explanations
- Alert message generation  
- Compensation claim extraction
- Incident summarization
- Response recommendations

---

## ☁️ IBM Cloud Deployment

### Recommended Services

| Component | IBM Cloud Service |
|-----------|------------------|
| Backend API | IBM Code Engine (container) |
| Frontend | IBM Code Engine (static site) / Cloud Object Storage |
| AI/LLM | IBM watsonx.ai (Granite 13B) |
| Authentication | IBM App ID |
| Database (production) | IBM Cloudant / Db2 |
| File Storage | IBM Cloud Object Storage |
| Monitoring | IBM Log Analysis / Activity Tracker |

### Deploy Backend to IBM Code Engine

```bash
# Build and push container image
docker build -t gir-forest-backend ./backend
docker tag gir-forest-backend us.icr.io/<namespace>/gir-forest-backend:latest
docker push us.icr.io/<namespace>/gir-forest-backend:latest

# Deploy to Code Engine
ibmcloud ce application create \
  --name gir-forest-backend \
  --image us.icr.io/<namespace>/gir-forest-backend:latest \
  --port 5000 \
  --env IBM_API_KEY=<your-key> \
  --env JWT_SECRET=<your-secret>
```

---

## 🔐 Security & Safety Features

| Feature | Implementation |
|---------|---------------|
| JWT Authentication | 24-hour tokens, role-based |
| Role-based Access | VILLAGER / FOREST_OFFICIAL / ADMIN |
| GPS Privacy | Exact wildlife coordinates hidden from public views |
| AI Transparency | All predictions clearly labeled with confidence disclaimers |
| Audit Trail | All user actions logged with timestamp and user ID |
| Human Oversight | Critical decisions require official verification |
| Safety Messaging | All interfaces include clear "do not approach wildlife" guidance |

---

## 📊 Risk Scoring System

The risk score (0–100) is **fully explainable** with weighted factors:

| Factor | Max Points | Description |
|--------|-----------|-------------|
| Recent sightings nearby | 35 pts | Sightings within 5km / 48h |
| Distance to nearest sighting | 20 pts | Proximity of confirmed wildlife |
| Historical conflict frequency | 15 pts | Past 3 months incident count |
| Time of day | 15 pts | Dawn/Dusk/Night = higher risk |
| Livestock density | 10 pts | Attracts predators |
| Season | 5 pts | Monsoon = higher movement |

**Score bands:**
- `0–25` → LOW 🟢
- `26–50` → MEDIUM 🟡  
- `51–75` → HIGH 🟠
- `76–100` → CRITICAL 🔴

> ⚠️ These are probabilistic estimates based on historical patterns, NOT guaranteed predictions. Wildlife movement is inherently unpredictable.

---

## 🔄 Agentic Workflow

```
Wildlife Sighting Reported (Villager/Camera-Trap/GPS)
    ↓
Wildlife Movement Prediction Agent
    ├── Analyzes sightings + historical data
    ├── Calculates risk score (0-100)
    └── IBM Granite: Generates risk explanation
    ↓
Village Alert Agent (if risk >= 51)
    ├── Classifies alert level
    ├── IBM Granite: Generates safety message
    └── Notifies affected villages
    ↓
Forest Response Coordination Agent
    ├── Creates incident record
    ├── IBM Granite: Generates response recommendation
    └── Queues for official verification
    ↓
Forest Official (Human in the Loop)
    ├── Verifies incident
    ├── Assigns response team
    └── Updates incident status
    ↓
Incident Resolution
    ↓
Compensation Assistant (if livestock loss)
    ├── Creates structured claim
    ├── IBM Granite: Assists with claim extraction
    └── Routes to official for approval
    ↓
Dashboard Agent
    └── Updates hotspots, statistics, trends
```

---

## 📊 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Auth | Current user |
| GET | `/api/sightings` | Auth | List sightings |
| POST | `/api/sightings` | Auth | Report sighting |
| GET | `/api/sightings/risk/:villageId` | Auth | Village risk |
| GET | `/api/sightings/risk-all` | Official | All villages risk |
| GET | `/api/incidents` | Auth | List incidents |
| POST | `/api/incidents` | Auth | Create incident |
| PATCH | `/api/incidents/:id/status` | Official | Update status |
| GET | `/api/alerts` | Auth | Active alerts |
| POST | `/api/alerts` | Official | Create alert |
| GET | `/api/claims` | Auth | List claims |
| POST | `/api/claims` | Auth | Submit claim |
| PATCH | `/api/claims/:id/status` | Official | Process claim |
| GET | `/api/dashboard/full` | Official | Full dashboard |
| POST | `/api/demo/run-workflow` | Official | Run demo |
| GET | `/api/demo/credentials` | Public | Demo accounts |

---

## ⚠️ Important Disclaimers

1. **Synthetic Data**: All incidents, sightings, and statistics are simulated demo data
2. **AI Limitations**: Risk predictions are probabilistic estimates, not guaranteed forecasts  
3. **Human Oversight**: Critical decisions require verification by trained forest officials
4. **Wildlife Safety**: System messaging always discourages approaching or harming wildlife
5. **Privacy**: Exact wildlife GPS coordinates are withheld from public-facing views
6. **Legal**: Actual deployment would require Gujarat Forest Department authorization

---

## 📞 Forest Department Emergency

**Wildlife Helpline: 1926**  
Gujarat Forest Department — Gir Division

---

*Built for demonstration using IBM Bob · IBM Granite LLM · IBM Cloud*  
*All data is synthetic. No real animals or people are tracked.*
