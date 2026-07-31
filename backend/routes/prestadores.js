const express = require('express');
const prisma = require('../prismaClient');
const upload = require('../middleware/upload');
const { uploadDocumentoPrestador } = require('../services/supabaseStorage');
const { STATUS_PRESTADOR } = require('../constants');

const router = express.Router();

// Etapa 1 — cadastro do prestador + documentos obrigatórios anexados.
router.post('/', upload.any(), async (req, res) => {
  try {
    const dados = req.body;
    const documentosData = await Promise.all((req.files || []).map(async (file) => ({
      tipo: file.fieldname,
      nomeArquivo: file.originalname,
      caminho: await uploadDocumentoPrestador({
        buffer: file.buffer,
        mimetype: file.mimetype,
        ext: upload.ALLOWED_MIMES[file.mimetype] || '.bin',
      }),
      status: 'INCOMPLETO',
    })));

    const prestador = await prisma.prestador.create({
      data: {
        razaoSocial: dados.razaoSocial,
        cnpj: dados.cnpj,
        inscricaoEstadual: dados.inscricaoEstadual || null,
        representanteNome: dados.representanteNome,
        representanteCpf: dados.representanteCpf,
        representanteCargo: dados.representanteCargo,
        municipio: dados.municipio,
        unidadeFavorecida: dados.unidadeFavorecida,
        setor: dados.setor || null,
        objetoContrato: dados.objetoContrato,
        valorMensal: parseFloat(String(dados.valorMensal || '0').replace(/\./g, '').replace(',', '.')) || 0,
        unidadeMedida: dados.unidadeMedida || null,
        vigenciaInicial: new Date(dados.vigenciaInicial),
        banco: dados.banco,
        agencia: dados.agencia,
        conta: dados.conta,
        pix: dados.pix || null,
        status: STATUS_PRESTADOR.CADASTRO_PENDENTE,
        documentos: {
          create: documentosData,
        },
      },
      include: { documentos: true },
    });

    res.status(201).json(prestador);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const prestadores = await prisma.prestador.findMany({
      include: { documentos: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(prestadores);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    const prestador = await prisma.prestador.findUnique({
      where: { id },
      include: { documentos: true, contratos: true },
    });
    if (!prestador) return res.status(404).json({ error: 'Prestador não encontrado' });
    res.json(prestador);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
