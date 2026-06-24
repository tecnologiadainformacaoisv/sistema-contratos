const express = require('express');
const prisma = require('../prismaClient');
const { ALERTA_DIAS, STATUS_CONTRATO } = require('../constants');

const router = express.Router();

function diasRestantes(data) {
  const ms = new Date(data).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0);
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

// Etapa 8 — monitoramento de vigência com alertas em 30, 15 e 7 dias antes do vencimento.
router.get('/', async (req, res) => {
  try {
    const contratos = await prisma.contrato.findMany({
      where: { status: { in: [STATUS_CONTRATO.ATIVO, STATUS_CONTRATO.AGUARDANDO_ASSINATURA, STATUS_CONTRATO.APROVADO] } },
      include: { prestador: true },
    });

    // Janela contínua: mostra todos a partir de 30 dias (e já vencidos),
    // não apenas nos dias exatos 30/15/7 — assim nenhum alerta é perdido
    // se o monitoramento não rodar no dia exato.
    const alertas = contratos
      .map((contrato) => ({ contrato, dias: diasRestantes(contrato.vigenciaFim) }))
      .filter(({ dias }) => dias <= Math.max(...ALERTA_DIAS))
      .map(({ contrato, dias }) => ({
        contratoId: contrato.id,
        prestador: contrato.prestador.razaoSocial,
        municipio: contrato.prestador.municipio,
        objeto: contrato.prestador.objetoContrato,
        valorMensal: contrato.valorMensal,
        vigenciaFim: contrato.vigenciaFim,
        diasRestantes: dias,
        nivel: dias <= 0 ? 'VENCIDO' : dias <= 7 ? 'CRITICO' : dias <= 15 ? 'ATENCAO' : 'INFO',
      }));

    res.json(alertas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
