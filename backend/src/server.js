/**
 * Gir Forest Human-Wildlife Conflict Mitigation System
 * Backend Server — IBM Bob + IBM Granite + IBM Cloud
 * 
 * [DEMO MODE] — Using synthetic data for demonstration
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { PORT, NODE_ENV } = require('../config');

const authRoutes = require('./routes/auth');
const sightingsRoutes = require('./routes/sightings');
const incidentsRoutes = require('./routes/incidents');
const alertsRoutes = require('./routes/alerts');
const claimsRoutes = require('./routes/claims');
const dashboardRoutes = require('./routes/dashboard');
const demoRoutes = require('./routes/demo');

const app = express();

// ─── Security & Middleware ────────────────────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:5173'], credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(morgan(NODE_ENV === 'development' ? 'dev' : 'combined'));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500, message: 'Too many requests' });
app.use('/api/', limiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/sightings', sightingsRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/alerts', alertsRoutes);
app.use('/api/claims', claimsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/demo', demoRoutes);

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    system: 'Gir Forest HWC Mitigation System',
    version: '1.0.0',
    mode: 'DEMO / SYNTHETIC DATA',
    timestamp: new Date().toISOString(),
    agents: [
      'Wildlife Movement Prediction Agent',
      'Village Alert & Early Warning Agent',
      'Forest Response Coordination Agent',
      'Livestock Loss Compensation Assistant',
      'Conflict Hotspot Dashboard Agent',
    ],
    ibmTech: ['IBM Bob', 'IBM Granite LLM', 'IBM Cloud (watsonx.ai)'],
    disclaimer: 'All data is synthetic. For demonstration purposes only.',
  });
});

app.get('/', (req, res) => res.redirect('/api/health'));

// ─── Error Handler ────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: NODE_ENV === 'development' ? err.message : 'Something went wrong' });
});

app.use((req, res) => res.status(404).json({ error: 'Route not found' }));

app.listen(PORT, () => {
  console.log(`\n🌿 Gir Forest HWC Mitigation System`);
  console.log(`   Server running on http://localhost:${PORT}`);
  console.log(`   Mode: ${NODE_ENV} | Data: SYNTHETIC DEMO`);
  console.log(`   IBM Granite: Demo/Mock mode active`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
