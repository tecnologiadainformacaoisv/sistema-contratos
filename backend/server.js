require('dotenv').config();
const express = require('express');
const cors = require('cors');

const prestadoresRouter = require('./routes/prestadores');
const documentosRouter = require('./routes/documentos');
const contratosRouter = require('./routes/contratos');
const alertasRouter = require('./routes/alertas');
const modelosRouter = require('./routes/modelos');
const devRouter = require('./routes/dev');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/prestadores', prestadoresRouter);
app.use('/api/documentos', documentosRouter);
app.use('/api/contratos', contratosRouter);
app.use('/api/alertas', alertasRouter);
app.use('/api/modelos', modelosRouter);
app.use('/api/dev', devRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));
