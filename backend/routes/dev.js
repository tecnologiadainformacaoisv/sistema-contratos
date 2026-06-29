const express = require('express');
const prisma = require('../prismaClient');
const { resetDemoData } = require('../services/seedService');

const router = express.Router();

// Reseta o ambiente de demonstração: limpa tudo e recarrega o dataset fictício
// cobrindo todas as etapas do fluxo (usado pelo botão "Resetar tutorial" no frontend).
router.post('/reset-demo', async (req, res) => {
  try {
    await resetDemoData(prisma);
    res.json({ ok: true });
  } catch (err) {
    console.error('[dev/reset-demo]', err);
    res.status(500).json({ error: 'Falha ao resetar ambiente de demonstração' });
  }
});

module.exports = router;
