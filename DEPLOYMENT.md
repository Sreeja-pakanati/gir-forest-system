# IBM Cloud Deployment Guide
# Gir Forest HWC Mitigation System

# ─── 1. IBM Code Engine — Backend ────────────────────────────────
# Build Docker image
FROM node:18-alpine
WORKDIR /app
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/ .
EXPOSE 5000
CMD ["node", "src/server.js"]

# ─── 2. Environment Variables for IBM Cloud ───────────────────────
# Set these as secrets in IBM Code Engine / IBM Secrets Manager

IBM_API_KEY=<watsonx.ai API key>
IBM_PROJECT_ID=<watsonx.ai project ID>
IBM_GRANITE_URL=https://us-south.ml.cloud.ibm.com
JWT_SECRET=<generate strong secret>
NODE_ENV=production

# ─── 3. IBM Code Engine CLI Commands ──────────────────────────────
ibmcloud login
ibmcloud target -r us-south -g Default
ibmcloud ce project create --name gir-forest-hwc

# Create backend application
ibmcloud ce application create \
  --name gir-forest-api \
  --image us.icr.io/YOUR_NAMESPACE/gir-forest-backend:latest \
  --port 5000 \
  --cpu 0.5 --memory 1G \
  --min-scale 1 --max-scale 5

# ─── 4. IBM watsonx.ai Setup ──────────────────────────────────────
# 1. Go to https://cloud.ibm.com/catalog/services/watson-machine-learning
# 2. Create a Watson Machine Learning service
# 3. Create a watsonx.ai project
# 4. Generate API key from IBM Cloud IAM
# 5. Model: ibm/granite-13b-instruct-v2

# ─── 5. IBM App ID (Optional — Production Auth) ───────────────────
# Replace JWT with IBM App ID for production:
# 1. Create IBM App ID service
# 2. Configure sign-in with App ID SDK
# 3. Integrate with existing auth middleware

# ─── 6. IBM Cloudant (Optional — Replace in-memory DB) ────────────
# For production, replace syntheticData.js in-memory store with IBM Cloudant:
# 1. Create IBM Cloudant service
# 2. npm install @ibm-cloud/cloudant
# 3. Replace db.* operations with Cloudant API calls

# ─── 7. Frontend Deployment (IBM Cloud Object Storage + CDN) ──────
cd gir-forest-system/frontend
npm run build
# Upload dist/ to IBM Cloud Object Storage bucket with static hosting
