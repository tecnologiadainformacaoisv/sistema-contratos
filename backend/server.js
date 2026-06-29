require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const prestadoresRouter = require('./routes/prestadores');
const documentosRouter = require('./routes/documentos');
const contratosRouter = require('./routes/contratos');
const alertasRouter = require('./routes/alertas');
const modelosRouter = require('./routes/modelos');
const devRouter = require('./routes/dev');

const app = express();

const ALLOWED_ORIGINS = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim());

// Aceita também qualquer subdomínio de túnel configurado no vite.config.js
const TUNNEL_PATTERNS = ['.ngrok-free.dev', '.ngrok-free.app', '.trycloudflare.com', '.loca.lt'];

app.use(helmet());
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // same-origin ou ferramentas sem header Origin
    const allowed =
      ALLOWED_ORIGINS.includes(origin) ||
      TUNNEL_PATTERNS.some(p => origin.endsWith(p));
    cb(allowed ? null : new Error('Origin não permitida pelo CORS'), allowed);
  },
  credentials: true,
}));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/prestadores', prestadoresRouter);
app.use('/api/documentos', documentosRouter);
app.use('/api/contratos', contratosRouter);
app.use('/api/alertas', alertasRouter);
app.use('/api/modelos', modelosRouter);

if (process.env.NODE_ENV !== 'production') {
  app.use('/api/dev', devRouter);
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
