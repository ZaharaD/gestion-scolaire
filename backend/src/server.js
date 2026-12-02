require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const etablissementRoutes = require('./routes/etablissements');
const userRoutes = require('./routes/users');
const classeRoutes = require('./routes/classes');
const eleveRoutes = require('./routes/eleves');
const inscriptionRoutes = require('./routes/inscriptions');
const anneeScolaireRoutes = require('./routes/anneesScolaires');
const financeRoutes = require('./routes/finances');
const personnelRoutes = require('./routes/personnel');
const cantineRoutes = require('./routes/cantine');
const depenseRoutes = require('./routes/depenses');
const pedagogieRoutes = require('./routes/pedagogie');
const rapportRoutes = require('./routes/rapports');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/etablissements', etablissementRoutes);
app.use('/api/users', userRoutes);
app.use('/api/classes', classeRoutes);
app.use('/api/eleves', eleveRoutes);
app.use('/api/annees-scolaires', anneeScolaireRoutes);
app.use('/api/inscriptions', inscriptionRoutes);
app.use('/api/finances', financeRoutes);
app.use('/api/personnel', personnelRoutes);
app.use('/api/cantine', cantineRoutes);
app.use('/api/depenses', depenseRoutes);
app.use('/api/pedagogie', pedagogieRoutes);
app.use('/api/rapports', rapportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SCHOOL MANAGER API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Erreur serveur interne',
      status: err.status || 500
    }
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 Environment: ${process.env.NODE_ENV || 'development'}`);
});
