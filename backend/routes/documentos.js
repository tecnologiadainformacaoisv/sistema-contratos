const express = require('express');
const prisma = require('../prismaClient');
const { analisarDocumentos } = require('../services/claude');
const { STATUS_PRESTADOR } = require('../constants');

const router = express.Router();

// Etapa 2 — análise documental automática via Claude API.
router.post('/analisar/:prestadorId', async (req, res) => {
  try {
    const prestadorId = Number(req.params.prestadorId);
    const prestador = await prisma.prestador.findUnique({
      where: { id: prestadorId },
      include: { documentos: true },
    });
    if (!prestador) return res.status(404).json({ error: 'Prestador não encontrado' });

    await prisma.prestador.update({
      where: { id: prestadorId },
      data: { status: STATUS_PRESTADOR.EM_ANALISE },
    });

    const resultado = await analisarDocumentos({
      documentos: prestador.documentos.map((doc) => ({
        nome: doc.nomeArquivo,
        tipo: doc.tipo,
        validade: doc.validade,
      })),
    });

    for (const verificado of resultado.documentos_verificados || []) {
      const doc = prestador.documentos.find((d) => d.nomeArquivo === verificado.nome);
      if (doc) {
        await prisma.documento.update({
          where: { id: doc.id },
          data: { status: verificado.status.toUpperCase() },
        });
      }
    }

    const novoStatus = resultado.valido
      ? STATUS_PRESTADOR.DOCUMENTACAO_OK
      : STATUS_PRESTADOR.DOCUMENTACAO_PENDENTE;

    await prisma.prestador.update({
      where: { id: prestadorId },
      data: { status: novoStatus },
    });

    res.json(resultado);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Retorno para correção — reseta prestador para CADASTRO_PENDENTE e limpa status dos documentos.
router.post('/corrigir/:prestadorId', async (req, res) => {
  try {
    const prestadorId = Number(req.params.prestadorId);

    await prisma.documento.updateMany({
      where: { prestadorId },
      data: { status: 'INCOMPLETO' },
    });

    await prisma.prestador.update({
      where: { id: prestadorId },
      data: { status: STATUS_PRESTADOR.CADASTRO_PENDENTE },
    });

    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
