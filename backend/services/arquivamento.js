const { uploadContratoAssinado } = require('./supabaseStorage');

// Etapa 7 — arquiva o PDF assinado no Supabase Storage (bucket privado), com controle de versão por timestamp.
async function arquivarPdf({ contratoId, buffer }) {
  return uploadContratoAssinado({ contratoId, buffer });
}

module.exports = { arquivarPdf };
