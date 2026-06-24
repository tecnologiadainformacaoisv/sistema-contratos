const express = require('express');
const prisma = require('../prismaClient');
const { gerarMinutaContrato } = require('../services/claude');
const { carregarModelo } = require('../services/modelos');
const { gerarPdfContrato } = require('../services/pdf');
const { enviarParaAssinatura } = require('../services/assinatura');
const { STATUS_CONTRATO, TIPO_ADITIVO } = require('../constants');

const router = express.Router();

// Etapa 3 — geração automática da minuta a partir do modelo institucional.
router.post('/gerar', async (req, res) => {
  try {
    const { prestadorId, modeloContrato, vigenciaInicio, vigenciaFim, valorMensal } = req.body;

    const prestador = await prisma.prestador.findUnique({ where: { id: Number(prestadorId) } });
    if (!prestador) return res.status(404).json({ error: 'Prestador não encontrado' });

    const textoModelo = carregarModelo(modeloContrato);
    const textoMinuta = await gerarMinutaContrato({ prestador, modeloContrato: textoModelo });

    const contrato = await prisma.contrato.create({
      data: {
        prestadorId: prestador.id,
        modeloUsado: modeloContrato,
        textoMinuta,
        status: STATUS_CONTRATO.AGUARDANDO_APROVACAO,
        vigenciaInicio: new Date(vigenciaInicio),
        vigenciaFim: new Date(vigenciaFim),
        valorMensal: parseFloat(valorMensal),
      },
    });

    res.status(201).json(contrato);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const contratos = await prisma.contrato.findMany({
      include: { prestador: true, aditivos: true, logsAprovacao: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(contratos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const contrato = await prisma.contrato.findUnique({
      where: { id },
      include: { prestador: true, aditivos: true, logsAprovacao: true },
    });
    if (!contrato) return res.status(404).json({ error: 'Contrato não encontrado' });
    res.json(contrato);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Etapa 4 — aprovação (ou edição) pelo gestor, com registro em histórico para auditoria.
router.post('/:id/aprovar', async (req, res) => {
  try {
    const { usuario, textoMinutaEditado, observacao } = req.body;
    const contratoId = Number(req.params.id);

    const contrato = await prisma.contrato.update({
      where: { id: contratoId },
      data: {
        status: STATUS_CONTRATO.APROVADO,
        aprovadoPor: usuario,
        aprovadoEm: new Date(),
        ...(textoMinutaEditado ? { textoMinuta: textoMinutaEditado } : {}),
      },
    });

    await prisma.logAprovacao.create({
      data: {
        contratoId,
        acao: textoMinutaEditado ? 'APROVADO_COM_EDICAO' : 'APROVADO',
        usuario,
        observacao: observacao || null,
      },
    });

    res.json(contrato);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Etapa 5 — geração do PDF a partir da minuta aprovada, entregue como download.
router.get('/:id/pdf', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const contrato = await prisma.contrato.findUnique({
      where: { id },
      include: { prestador: true },
    });
    if (!contrato) return res.status(404).json({ error: 'Contrato não encontrado' });

    const pdfBuffer = await gerarPdfContrato({ contrato, prestador: contrato.prestador });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="contrato-${String(id).padStart(3, '0')}-2026.pdf"`);
    res.send(pdfBuffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Etapa 6 — envio para assinatura digital (integração ainda não definida, ver CLAUDE.md).
router.post('/:id/assinatura', async (req, res) => {
  try {
    const contratoId = Number(req.params.id);
    const { signatarios } = req.body;

    const resultado = await enviarParaAssinatura({ contratoId, signatarios });

    await prisma.contrato.update({
      where: { id: contratoId },
      data: { status: STATUS_CONTRATO.AGUARDANDO_ASSINATURA },
    });

    res.json(resultado);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Etapa 7 — arquivamento após coleta de todas as assinaturas; contrato passa a ATIVO.
router.post('/:id/arquivar', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const contrato = await prisma.contrato.update({
      where: { id },
      data: { status: STATUS_CONTRATO.ATIVO, assinadoEm: new Date() },
    });

    await prisma.logAprovacao.create({
      data: {
        contratoId: id,
        acao: 'ARQUIVADO',
        usuario: req.body.usuario || 'Sistema',
        observacao: 'Assinaturas coletadas. Contrato arquivado e ativo.',
      },
    });

    res.json(contrato);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Etapa 9 — renovação, encerramento ou substituição via termo aditivo/distrato.
router.post('/:id/aditivo', async (req, res) => {
  try {
    const contratoId = Number(req.params.id);
    const { tipo, novaVigenciaFim, novoValor, textoDocumento } = req.body;

    if (!Object.values(TIPO_ADITIVO).includes(tipo)) {
      return res.status(400).json({ error: `Tipo de aditivo inválido: ${tipo}` });
    }

    const aditivo = await prisma.aditivo.create({
      data: {
        contratoId,
        tipo,
        textoDocumento,
        novaVigenciaFim: novaVigenciaFim ? new Date(novaVigenciaFim) : null,
        novoValor: novoValor ? parseFloat(novoValor) : null,
      },
    });

    const statusContrato =
      tipo === TIPO_ADITIVO.RENOVACAO
        ? STATUS_CONTRATO.ATIVO
        : tipo === TIPO_ADITIVO.ENCERRAMENTO
          ? STATUS_CONTRATO.ENCERRADO
          : STATUS_CONTRATO.SUBSTITUIDO;

    await prisma.contrato.update({
      where: { id: contratoId },
      data: {
        status: statusContrato,
        ...(novaVigenciaFim ? { vigenciaFim: new Date(novaVigenciaFim) } : {}),
        ...(novoValor ? { valorMensal: parseFloat(novoValor) } : {}),
      },
    });

    res.status(201).json(aditivo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
