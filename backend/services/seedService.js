const { buildSeedData } = require('../prisma/seedData');

async function resetDemoData(prisma) {
  await prisma.logAprovacao.deleteMany();
  await prisma.aditivo.deleteMany();
  await prisma.contrato.deleteMany();
  await prisma.documento.deleteMany();
  await prisma.prestador.deleteMany();

  for (const prestadorData of buildSeedData()) {
    const { documentos, contratos, ...dadosPrestador } = prestadorData;

    await prisma.prestador.create({
      data: {
        ...dadosPrestador,
        documentos: {
          create: documentos.map((doc) => ({
            caminho: `storage/demo/${doc.nomeArquivo}`,
            ...doc,
          })),
        },
        contratos: {
          create: contratos.map(({ logsAprovacao, aditivos, ...dadosContrato }) => ({
            ...dadosContrato,
            logsAprovacao: { create: logsAprovacao || [] },
            aditivos: { create: aditivos || [] },
          })),
        },
      },
    });
  }
}

module.exports = { resetDemoData };
