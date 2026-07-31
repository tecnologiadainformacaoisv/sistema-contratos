-- CreateTable
CREATE TABLE "Prestador" (
    "id" SERIAL NOT NULL,
    "razaoSocial" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "inscricaoEstadual" TEXT,
    "representanteNome" TEXT NOT NULL,
    "representanteCpf" TEXT NOT NULL,
    "representanteCargo" TEXT NOT NULL,
    "municipio" TEXT NOT NULL,
    "unidadeFavorecida" TEXT NOT NULL,
    "setor" TEXT,
    "objetoContrato" TEXT NOT NULL,
    "valorMensal" DOUBLE PRECISION NOT NULL,
    "unidadeMedida" TEXT,
    "vigenciaInicial" TIMESTAMP(3) NOT NULL,
    "banco" TEXT NOT NULL,
    "agencia" TEXT NOT NULL,
    "conta" TEXT NOT NULL,
    "pix" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CADASTRO_PENDENTE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Prestador_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Documento" (
    "id" SERIAL NOT NULL,
    "prestadorId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "caminho" TEXT NOT NULL,
    "validade" TIMESTAMP(3),
    "status" TEXT NOT NULL DEFAULT 'INCOMPLETO',
    "observacao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Documento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contrato" (
    "id" SERIAL NOT NULL,
    "prestadorId" INTEGER NOT NULL,
    "modeloUsado" TEXT NOT NULL,
    "textoMinuta" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'MINUTA_GERADA',
    "aprovadoPor" TEXT,
    "aprovadoEm" TIMESTAMP(3),
    "pdfCaminho" TEXT,
    "assinadoEm" TIMESTAMP(3),
    "metodoAssinatura" TEXT,
    "vigenciaInicio" TIMESTAMP(3) NOT NULL,
    "vigenciaFim" TIMESTAMP(3) NOT NULL,
    "valorMensal" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contrato_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Aditivo" (
    "id" SERIAL NOT NULL,
    "contratoId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "textoDocumento" TEXT NOT NULL,
    "novaVigenciaFim" TIMESTAMP(3),
    "novoValor" DOUBLE PRECISION,
    "assinadoEm" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Aditivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LogAprovacao" (
    "id" SERIAL NOT NULL,
    "contratoId" INTEGER NOT NULL,
    "acao" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "observacao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LogAprovacao_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Prestador_cnpj_key" ON "Prestador"("cnpj");

-- AddForeignKey
ALTER TABLE "Documento" ADD CONSTRAINT "Documento_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Contrato" ADD CONSTRAINT "Contrato_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Aditivo" ADD CONSTRAINT "Aditivo_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "Contrato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LogAprovacao" ADD CONSTRAINT "LogAprovacao_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "Contrato"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
