// server/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    store: 'THE DESATO',
    mode: 'databaseless-client-firestore',
    timestamp: new Date().toISOString()
  });
});

// Store Information API
app.get('/api/info', (req, res) => {
  res.json({
    name: 'THE DESATO',
    tagline: 'INDULGE IN SWEET ECSTASY',
    city: 'Chennai',
    instagram: 'https://ig.me/m/the_desato',
    shippingAreas: ['Within Chennai', 'Out of Chennai', 'Rest of India']
  });
});

// Serve production Vite React client build
if (process.env.NODE_ENV === 'production' || process.env.SERVE_STATIC === 'true') {
  const clientDistPath = path.join(__dirname, '..', 'client', 'dist');
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 THE DESATO Express Server listening on port ${PORT}`));
