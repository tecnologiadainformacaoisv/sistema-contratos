const Anthropic = require('@anthropic-ai/sdk');

const MODEL = 'claude-sonnet-4-6';
const MOCK_MODE = !process.env.ANTHROPIC_API_KEY;

if (MOCK_MODE) {
  console.warn(
    '[claude] ANTHROPIC_API_KEY não configurada — usando respostas simuladas para fins de demonstração do fluxo.'
  );
}

const client = MOCK_MODE ? null : new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Etapa 3 — gera a minuta contratual a partir do modelo institucional + dados do prestador.
async function gerarMinutaContrato({ prestador, modeloContrato }) {
  if (MOCK_MODE) {
    return (
      `[MINUTA SIMULADA — configure ANTHROPIC_API_KEY para geração real]\n\n` +
      `CONTRATO DE PRESTAÇÃO DE SERVIÇOS Nº DEMO-${prestador.id}\n\n` +
      `CONTRATANTE: Instituto São Vicente (ISV)\n` +
      `CONTRATADA: ${prestador.razaoSocial}, CNPJ ${prestador.cnpj}\n` +
      `REPRESENTANTE LEGAL: ${prestador.representanteNome} (${prestador.representanteCargo})\n` +
      `MUNICÍPIO/UNIDADE: ${prestador.municipio} — ${prestador.unidadeFavorecida}\n` +
      `OBJETO: ${prestador.objetoContrato}\n` +
      `VALOR MENSAL: R$ ${prestador.valorMensal}\n\n` +
      `Modelo institucional utilizado (cláusulas fixas mantidas):\n${modeloContrato}`
    );
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system:
      'Você é um sistema jurídico-administrativo que gera minutas de contratos institucionais. ' +
      'Use exclusivamente o modelo fornecido. Mantenha cláusulas fixas intactas. ' +
      'Preencha apenas as cláusulas variáveis com os dados fornecidos. ' +
      'Responda apenas com o texto do contrato, sem explicações adicionais.',
    messages: [
      {
        role: 'user',
        content: `Dados do prestador:\n${JSON.stringify(prestador, null, 2)}\n\nModelo de contrato:\n${modeloContrato}`,
      },
    ],
  });

  return response.content.map((block) => block.text).join('\n');
}

// Etapa 2 — valida integridade/validade/conformidade dos documentos anexados.
async function analisarDocumentos({ documentos }) {
  if (MOCK_MODE) {
    const documentos_verificados = documentos.map((doc) => ({
      nome: doc.nome,
      status: doc.validade && new Date(doc.validade) < new Date() ? 'vencido' : 'ok',
    }));
    const pendencias = documentos_verificados
      .filter((d) => d.status !== 'ok')
      .map((d) => `${d.nome}: ${d.status}`);
    return { valido: pendencias.length === 0, pendencias, documentos_verificados };
  }

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 2048,
    system:
      'Você é um validador de documentos administrativos. Analise os documentos fornecidos e retorne ' +
      'APENAS um JSON com: { valido: boolean, pendencias: string[], documentos_verificados: ' +
      '{ nome: string, status: "ok"|"vencido"|"ausente"|"incompleto" }[] }',
    messages: [
      {
        role: 'user',
        content: JSON.stringify(documentos, null, 2),
      },
    ],
  });

  const texto = response.content.map((block) => block.text).join('\n');
  return JSON.parse(texto);
}

module.exports = { gerarMinutaContrato, analisarDocumentos };
