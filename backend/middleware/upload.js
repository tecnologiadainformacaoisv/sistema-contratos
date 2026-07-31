const multer = require('multer');

const ALLOWED_MIMES = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

// defParamCharset: busboy decodifica campos de texto multipart como latin1 por padrão,
// o que corrompe acentos (ã, ç, í) — forçamos utf8 para dados em português.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  defParamCharset: 'utf8',
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIMES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo de arquivo não permitido: ${file.mimetype}`), false);
    }
  },
});

module.exports = upload;
module.exports.ALLOWED_MIMES = ALLOWED_MIMES;
