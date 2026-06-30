const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const UPLOAD_DIR = path.join(__dirname, '..', 'storage', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED_MIMES = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const uuid = crypto.randomUUID();
    const ext = ALLOWED_MIMES[file.mimetype] || '.bin';
    cb(null, `${uuid}${ext}`);
  },
});

// defParamCharset: busboy decodifica campos de texto multipart como latin1 por padrão,
// o que corrompe acentos (ã, ç, í) — forçamos utf8 para dados em português.
const upload = multer({
  storage,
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
