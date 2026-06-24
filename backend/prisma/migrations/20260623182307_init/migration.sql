-- CreateTable
CREATE TABLE "Prestador" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "razaoSocial" TEXT NOT NULL,
    "cnpj" TEXT NOT NULL,
    "inscricaoEstadual" TEXT,
    "representanteNome" TEXT NOT NULL,
    "representanteCpf" TEXT NOT NULL,
    "representanteCargo" TEXT NOT NULL,
    "municipio" TEXT NOT NULL,
    "unidadeFavorecida" TEXT NOT NULL,
    "objetoContrato" TEXT NOT NULL,
    "valorMensal" REAL NOT NULL,
    "vigenciaInicial" DATETIME NOT NULL,
    "banco" TEXT NOT NULL,
    "agencia" TEXT NOT NULL,
    "conta" TEXT NOT NULL,
    "pix" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CADASTRO_PENDENTE',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Documento" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prestadorId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "caminho" TEXT NOT NULL,
    "validade" DATETIME,
    "status" TEXT NOT NULL DEFAULT 'INCOMPLETO',
    "observacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Documento_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Contrato" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "prestadorId" INTEGER NOT NULL,
    "modeloUsado" TEXT NOT NULL,
    "textoMinuta" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'MINUTA_GERADA',
    "aprovadoPor" TEXT,
    "aprovadoEm" DATETIME,
    "pdfCaminho" TEXT,
    "assinadoEm" DATETIME,
    "vigenciaInicio" DATETIME NOT NULL,
    "vigenciaFim" DATETIME NOT NULL,
    "valorMensal" REAL NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Contrato_prestadorId_fkey" FOREIGN KEY ("prestadorId") REFERENCES "Prestador" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Aditivo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "contratoId" INTEGER NOT NULL,
    "tipo" TEXT NOT NULL,
    "textoDocumento" TEXT NOT NULL,
    "novaVigenciaFim" DATETIME,
    "novoValor" REAL,
    "assinadoEm" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Aditivo_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "Contrato" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "LogAprovacao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "contratoId" INTEGER NOT NULL,
    "acao" TEXT NOT NULL,
    "usuario" TEXT NOT NULL,
    "observacao" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LogAprovacao_contratoId_fkey" FOREIGN KEY ("contratoId") REFERENCES "Contrato" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Prestador_cnpj_key" ON "Prestador"("cnpj");
