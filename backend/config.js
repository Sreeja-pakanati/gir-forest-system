module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'gir-forest-demo-secret-key-2026',
  NODE_ENV: process.env.NODE_ENV || 'development',
  IBM_API_KEY: process.env.IBM_API_KEY || 'demo-mode',
  IBM_GRANITE_URL: process.env.IBM_GRANITE_URL || 'https://us-south.ml.cloud.ibm.com',
  IBM_PROJECT_ID: process.env.IBM_PROJECT_ID || 'demo-project',
  ALERT_HIGH_THRESHOLD: parseInt(process.env.ALERT_HIGH_THRESHOLD || '51'),
  ALERT_CRITICAL_THRESHOLD: parseInt(process.env.ALERT_CRITICAL_THRESHOLD || '76'),
};
