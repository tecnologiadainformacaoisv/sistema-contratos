const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } }
);

const BUCKET_DOCUMENTOS = 'documentos-prestadores';
const BUCKET_CONTRATOS = 'contratos-assinados';

// Etapa 1 — documentos do prestador (substitui backend/storage/uploads/{uuid}.ext)
async function uploadDocumentoPrestador({ buffer, mimetype, ext }) {
  const key = `${crypto.randomUUID()}${ext}`;
  const { error } = await supabase.storage
    .from(BUCKET_DOCUMENTOS)
    .upload(key, buffer, { contentType: mimetype, upsert: false });
  if (error) throw error;
  return `${BUCKET_DOCUMENTOS}/${key}`;
}

// Etapa 7 — contrato assinado (substitui backend/storage/contratos/contrato-{id}-{ts}.pdf)
async function uploadContratoAssinado({ contratoId, buffer }) {
  const key = `contrato-${contratoId}-${Date.now()}.pdf`;
  const { error } = await supabase.storage
    .from(BUCKET_CONTRATOS)
    .upload(key, buffer, { contentType: 'application/pdf', upsert: false });
  if (error) throw error;
  return `${BUCKET_CONTRATOS}/${key}`;
}

module.exports = { supabase, uploadDocumentoPrestador, uploadContratoAssinado, BUCKET_DOCUMENTOS, BUCKET_CONTRATOS };
