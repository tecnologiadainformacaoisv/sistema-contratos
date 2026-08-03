const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const BUCKET_DOCUMENTOS = 'documentos-prestadores';
const BUCKET_CONTRATOS = 'contratos-assinados';

// Client criado sob demanda (não no carregamento do módulo): se SUPABASE_URL/
// SUPABASE_SERVICE_ROLE_KEY faltarem, só as rotas de upload falham — o processo
// inteiro não cai no boot (server.js carrega este módulo de forma incondicional).
let supabase = null;
function getClient() {
  if (!supabase) {
    supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false } }
    );
  }
  return supabase;
}

// Etapa 1 — documentos do prestador (substitui backend/storage/uploads/{uuid}.ext)
async function uploadDocumentoPrestador({ buffer, mimetype, ext }) {
  const key = `${crypto.randomUUID()}${ext}`;
  const { error } = await getClient().storage
    .from(BUCKET_DOCUMENTOS)
    .upload(key, buffer, { contentType: mimetype, upsert: false });
  if (error) throw error;
  return `${BUCKET_DOCUMENTOS}/${key}`;
}

// Etapa 7 — contrato assinado (substitui backend/storage/contratos/contrato-{id}-{ts}.pdf)
async function uploadContratoAssinado({ contratoId, buffer }) {
  const key = `contrato-${contratoId}-${Date.now()}.pdf`;
  const { error } = await getClient().storage
    .from(BUCKET_CONTRATOS)
    .upload(key, buffer, { contentType: 'application/pdf', upsert: false });
  if (error) throw error;
  return `${BUCKET_CONTRATOS}/${key}`;
}

module.exports = { getClient, uploadDocumentoPrestador, uploadContratoAssinado, BUCKET_DOCUMENTOS, BUCKET_CONTRATOS };
