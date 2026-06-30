const PDFDocument = require('pdfkit');

function gerarPdfContrato({ contrato, prestador }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 72, size: 'A4' });
    const chunks = [];

    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const numero = String(contrato.id).padStart(3, '0');

    // Cabeçalho
    doc
      .font('Helvetica-Bold')
      .fontSize(13)
      .text(`CONTRATO Nº ${numero}/2026`, { align: 'center' })
      .moveDown(0.3)
      .font('Helvetica')
      .fontSize(10)
      .text('Instituto São Vicente — Gestão Administrativa', { align: 'center' })
      .moveDown(1.5);

    // Corpo — usa o texto gerado pela Claude (já é o modelo real preenchido)
    if (contrato.textoMinuta) {
      doc.font('Helvetica').fontSize(10.5).text(contrato.textoMinuta, { align: 'justify', lineGap: 2 });
    } else {
      // Fallback estruturado quando a minuta não estiver disponível
      doc.font('Helvetica-Bold').fontSize(11).text('Cláusula 1ª — Das Partes').moveDown(0.3);
      doc.font('Helvetica').fontSize(10.5)
        .text(`Contratante: Associação de Proteção e Assistência à Mat e Infância — ISV, CNPJ 07.609.365/0001-67.`)
        .moveDown(0.3)
        .text(`Contratada: ${prestador?.razaoSocial || '—'}, CNPJ ${prestador?.cnpj || '—'}.`)
        .moveDown(1);

      doc.font('Helvetica-Bold').fontSize(11).text('Cláusula 2ª — Do Objeto').moveDown(0.3);
      doc.font('Helvetica').fontSize(10.5)
        .text(`${prestador?.objetoContrato || '—'} para ${prestador?.unidadeFavorecida || '—'}.`)
        .moveDown(1);

      doc.font('Helvetica-Bold').fontSize(11).text('Cláusula 3ª — Do Valor').moveDown(0.3);
      const mensal = contrato.valorMensal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00';
      const anual = (contrato.valorMensal * 12)?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) || '0,00';
      const unidade = prestador?.unidadeMedida ? ` / ${prestador.unidadeMedida}` : '';
      doc.font('Helvetica').fontSize(10.5)
        .text(`Valor mensal: R$ ${mensal}${unidade}  |  Valor anual: R$ ${anual}`)
        .moveDown(1);

      doc.font('Helvetica-Bold').fontSize(11).text('Cláusula 4ª — Da Vigência').moveDown(0.3);
      const inicio = contrato.vigenciaInicio ? new Date(contrato.vigenciaInicio).toLocaleDateString('pt-BR') : '—';
      const fim = contrato.vigenciaFim ? new Date(contrato.vigenciaFim).toLocaleDateString('pt-BR') : '—';
      doc.font('Helvetica').fontSize(10.5).text(`De ${inicio} a ${fim}.`).moveDown(2);
    }

    // Área de assinaturas
    doc.moveDown(3);
    const y = doc.y;
    const pageWidth = doc.page.width - 144;
    const col = pageWidth / 3;

    ['Gestora Contratual — ISV', prestador?.representanteNome || 'Representante do Prestador', 'Testemunha'].forEach((nome, i) => {
      const x = 72 + i * (col + 12);
      doc.moveTo(x, y).lineTo(x + col, y).stroke();
      doc.font('Helvetica').fontSize(9).text(nome, x, y + 4, { width: col, align: 'center' });
    });

    doc.end();
  });
}

module.exports = { gerarPdfContrato };
