const STATUS_PRESTADOR = {
  CADASTRO_PENDENTE: 'CADASTRO_PENDENTE',
  EM_ANALISE: 'EM_ANALISE',
  DOCUMENTACAO_OK: 'DOCUMENTACAO_OK',
  DOCUMENTACAO_PENDENTE: 'DOCUMENTACAO_PENDENTE',
};

const STATUS_CONTRATO = {
  MINUTA_GERADA: 'MINUTA_GERADA',
  AGUARDANDO_APROVACAO: 'AGUARDANDO_APROVACAO',
  APROVADO: 'APROVADO',
  AGUARDANDO_ASSINATURA: 'AGUARDANDO_ASSINATURA',
  ATIVO: 'ATIVO',
  VENCIDO: 'VENCIDO',
  ENCERRADO: 'ENCERRADO',
  SUBSTITUIDO: 'SUBSTITUIDO',
};

const STATUS_DOCUMENTO = {
  OK: 'OK',
  VENCIDO: 'VENCIDO',
  AUSENTE: 'AUSENTE',
  INCOMPLETO: 'INCOMPLETO',
};

const TIPO_ADITIVO = {
  RENOVACAO: 'RENOVACAO',
  ENCERRAMENTO: 'ENCERRAMENTO',
  SUBSTITUICAO: 'SUBSTITUICAO',
};

const ALERTA_DIAS = [30, 15, 7];

const UNIDADES_MEDIDA = [
  'un',    // unidade
  'kg',    // quilograma
  'g',     // grama
  'l',     // litro
  'ml',    // mililitro
  'pct',   // pacote
  'cx',    // caixa
  'fardo',
  'm²',    // metro quadrado
  'm',     // metro linear
  'h',     // hora
  'mês',   // serviços mensais
  'serv',  // serviço avulso
];

const SETORES = {
  ADMINISTRATIVO: 'Administrativo',
  RH: 'Recursos Humanos',
  COMPRAS: 'Compras',
  FINANCEIRO: 'Financeiro',
};

// Etapas 7 e 8 — gestor(es) responsável(is) por setor, para onde os avisos de vencimento são roteados.
const GESTORES_POR_SETOR = {
  ADMINISTRATIVO: ['Juliano', 'Gean'],
  RH: ['Brena'],
  COMPRAS: ['Brenda'],
  FINANCEIRO: ['Tati'],
};

module.exports = {
  STATUS_PRESTADOR,
  STATUS_CONTRATO,
  STATUS_DOCUMENTO,
  TIPO_ADITIVO,
  ALERTA_DIAS,
  UNIDADES_MEDIDA,
  SETORES,
  GESTORES_POR_SETOR,
};
