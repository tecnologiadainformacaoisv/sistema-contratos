// Integração com ferramenta de assinatura digital — ainda não definida (DocuSign, D4Sign, Gov.br...).
// Stub: registra a solicitação localmente até a ferramenta ser escolhida (ver CLAUDE.md, decisão pendente #2).

async function enviarParaAssinatura({ contratoId, signatarios }) {
  return {
    contratoId,
    signatarios,
    status: 'PENDENTE_INTEGRACAO',
    enviadoEm: new Date().toISOString(),
  };
}

module.exports = { enviarParaAssinatura };
